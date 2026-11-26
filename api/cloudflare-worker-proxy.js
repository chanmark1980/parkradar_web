/**
 * ParkRadar HK — Unified 5-Source Edge Proxy (Cloudflare Workers)
 * Routes:
 *   /dpo       -> api.data.gov.hk/v1/carpark-info-vacancy (DPO + TD + EKEO)
 *   /td-basic  -> resource.data.one.gov.hk/td/carpark/basic_info_all.json
 *   /td-vac    -> resource.data.one.gov.hk/td/carpark/vacancy_all.json
 *   /hkstp-vac -> opendata.hkstp.org/carpark/v1/vacancy
 *   /hkstp-ev  -> opendata.hkstp.org/carpark/v1/ev-vacancy
 *   /gpa       -> www.gpa.gov.hk/doc/psi/ds/psi-t-cp_{TC|SC|ENG}.json
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    let target = '';

    if (path.endsWith('/dpo')) {
      const u = new URL('https://api.data.gov.hk/v1/carpark-info-vacancy');
      ['data', 'vehicleTypes', 'lang', 'carparkIds', 'extent'].forEach((k) => {
        if (url.searchParams.has(k)) u.searchParams.set(k, url.searchParams.get(k));
      });
      target = u.toString();
    } else if (path.endsWith('/td-basic')) {
      target = 'https://resource.data.one.gov.hk/td/carpark/basic_info_all.json';
    } else if (path.endsWith('/td-vac')) {
      target = 'https://resource.data.one.gov.hk/td/carpark/vacancy_all.json';
    } else if (path.endsWith('/hkstp-vac')) {
      target = 'https://opendata.hkstp.org/carpark/v1/vacancy';
    } else if (path.endsWith('/hkstp-ev')) {
      target = 'https://opendata.hkstp.org/carpark/v1/ev-vacancy';
    } else if (path.endsWith('/gpa')) {
      const l = url.searchParams.get('lang') || 'zh-HK';
      const suffix = l === 'en' ? 'ENG' : l === 'zh-CN' ? 'SC' : 'TC';
      target = `https://www.gpa.gov.hk/doc/psi/ds/psi-t-cp_${suffix}.json`;
    } else {
      return new Response(JSON.stringify({ error: 'Unknown route' }), { status: 404 });
    }

    const cacheKey = new Request(target, { method: 'GET' });
    const cache = caches.default;
    let response = await cache.match(cacheKey);
    if (!response) {
      const upstream = await fetch(target, { headers: { 'Accept': 'application/json' } });
      const body = await upstream.text();
      response = new Response(body, {
        status: upstream.status,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'public, max-age=60, s-maxage=60'
        }
      });
      if (upstream.ok) ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return response;
  }
};
