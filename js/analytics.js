/**
 * 精明格價網 — Production-Ready GTM, GA4 & Custom Event Trigger Layer
 * Replace GTM_ID / GA4_ID with your real Container / Measurement IDs to auto-load GTM & GA4.
 */
(function (global) {
  const ANALYTICS_CONFIG = {
    GTM_ID: 'GTM-XXXXXXX',     // Replace with real GTM ID (e.g. GTM-ABC1234)
    GA4_ID: 'G-XXXXXXXXXX',    // Replace with real GA4 ID (e.g. G-1A2B3C4D5E)
    DEBUG_MODE: true
  };

  global.dataLayer = global.dataLayer || [];
  const eventHistory = [];

  function gtag() {
    global.dataLayer.push(arguments);
  }
  global.gtag = global.gtag || gtag;

  // Auto-inject GTM & GA4 scripts when real IDs are configured (skips placeholder IDs)
  function bootstrapTags() {
    if (ANALYTICS_CONFIG.GTM_ID && !ANALYTICS_CONFIG.GTM_ID.includes('XXXX')) {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(ANALYTICS_CONFIG.GTM_ID);
      document.head.appendChild(s);
    }
    if (ANALYTICS_CONFIG.GA4_ID && !ANALYTICS_CONFIG.GA4_ID.includes('XXXX')) {
      const g = document.createElement('script');
      g.async = true;
      g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ANALYTICS_CONFIG.GA4_ID);
      document.head.appendChild(g);
      gtag('js', new Date());
      gtag('config', ANALYTICS_CONFIG.GA4_ID, { anonymize_ip: true });
    }
  }

  function trackEvent(eventName, params = {}) {
    const payload = {
      event: eventName,
      timestamp: new Date().toISOString(),
      page_type: document.body ? (document.body.dataset.page || 'live') : 'live',
      language: document.documentElement.lang || 'zh-Hant-HK',
      theme: document.documentElement.getAttribute('data-theme') || 'light',
      ...params
    };

    global.dataLayer.push(payload);
    if (ANALYTICS_CONFIG.GA4_ID && !ANALYTICS_CONFIG.GA4_ID.includes('XXXX')) {
      gtag('event', eventName, params);
    }

    eventHistory.unshift(payload);
    if (eventHistory.length > 30) eventHistory.pop();

    const logEl = document.getElementById('gtm-event-log');
    if (logEl) renderInspector(logEl);
    return payload;
  }

  function renderInspector(container) {
    container.innerHTML = eventHistory
      .map((ev) => {
        const { event, timestamp, ...rest } = ev;
        const t = timestamp.split('T')[1].slice(0, 8);
        return `<div style="padding:6px 10px;border-radius:10px;background:var(--bg-surface);border:1px solid var(--border-subtle);">
          <strong style="color:var(--accent-rose);">[${t}] ${event}</strong>
          <span style="color:var(--text-muted);margin-left:8px;">${JSON.stringify(rest)}</span>
        </div>`;
      })
      .join('');
  }

  bootstrapTags();

  global.SPWAnalytics = {
    config: ANALYTICS_CONFIG,
    track: trackEvent,
    getHistory: () => eventHistory.slice(),
    renderInspector
  };
})(window);
