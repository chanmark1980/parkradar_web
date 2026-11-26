#!/usr/bin/env node
/**
 * 精明格價網 — Anti-Block Daily Consumer Council Open Data Sync Script
 * Run once daily (e.g. 11:00 HKT) via GitHub Actions / Cloudflare Cron / Server Cron.
 * Never hammers data.gov.hk from end-user browsers: avoids CORS failures & IP/WAF rate-limits.
 *
 * Official Open Data Endpoints (DATA.GOV.HK / Consumer Council):
 * - JSON: https://online-price-watch.consumer.org.hk/opw/opendata/pricewatch.json
 * - CSV (TC): https://online-price-watch.consumer.org.hk/opw/opendata/pricewatch_zh-Hant.csv
 * - CSV (SC): https://online-price-watch.consumer.org.hk/opw/opendata/pricewatch_zh-Hans.csv
 * - CSV (EN): https://online-price-watch.consumer.org.hk/opw/opendata/pricewatch_en.csv
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const SOURCE_URL = 'https://online-price-watch.consumer.org.hk/opw/opendata/pricewatch.json';
const OUTPUT_PATH = path.resolve('data/pricewatch-snapshot.json');
const ETAG_PATH = path.resolve('data/.etag');

async function fetchWithBackoff(url, headers = {}, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'SmartPriceWatchHK-DailySync/1.0 (+https://smartpricewatch.hk/about-faq.html)',
          'Accept': 'application/json',
          ...headers
        },
        signal: controller.signal
      });
      clearTimeout(timer);

      if (res.status === 304) return { notModified: true };
      if (res.ok) return { notModified: false, res };
      if (res.status === 429 || res.status >= 500) {
        const waitMs = Math.pow(2, attempt) * 1500 + Math.floor(Math.random() * 600);
        console.warn(`[Attempt ${attempt}] HTTP ${res.status}, retrying in ${waitMs}ms...`);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      throw new Error(`Unexpected HTTP status ${res.status}`);
    } catch (err) {
      if (attempt === retries) throw err;
      const waitMs = Math.pow(2, attempt) * 1500;
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
}

async function run() {
  let prevEtag = '';
  try { prevEtag = (await fs.readFile(ETAG_PATH, 'utf8')).trim(); } catch {}

  const headers = prevEtag ? { 'If-Modified-Since': prevEtag, 'If-None-Match': prevEtag } : {};
  const result = await fetchWithBackoff(SOURCE_URL, headers);

  if (result.notModified) {
    console.log('Consumer Council open data unchanged (HTTP 304). Skipping write.');
    return;
  }

  const raw = await result.res.json();
  const payload = {
    source: 'Consumer Council Online Price Watch (DATA.GOV.HK)',
    syncedAt: new Date().toISOString(),
    itemCount: Array.isArray(raw) ? raw.length : (raw.items?.length || 0),
    items: raw
  };

  // Atomic write so CDN/users never see partial JSON
  const tmpPath = `${OUTPUT_PATH}.tmp`;
  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(tmpPath, JSON.stringify(payload), 'utf8');
  await fs.rename(tmpPath, OUTPUT_PATH);

  const newEtag = result.res.headers.get('etag') || result.res.headers.get('last-modified');
  if (newEtag) await fs.writeFile(ETAG_PATH, newEtag, 'utf8');

  console.log(`Synced ${payload.itemCount} items cleanly to ${OUTPUT_PATH}`);
}

run().catch((err) => {
  console.error('Sync failed safely (existing CDN snapshot remains live):', err.message);
  process.exit(1);
});
