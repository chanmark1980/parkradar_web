# ParkRadar HK — Production Multi-Page Static Website (v2)

## Folder Structure
- `/zh-hk/`, `/zh-cn/`, `/en/` — Pre-rendered trilingual static pages (`index.html`, `ev-charging.html`, `embed.html`, `privacy.html`, plus `/zh-hk/districts/*.html`) with canonical & `hreflang` tags.
- `/api/cloudflare-worker-proxy.js` — Edge caching proxy (60s TTL + CORS) for `https://api.data.gov.hk/v1/carpark-info-vacancy` to prevent client-side Call Data / CORS errors.
- `/sitemap.xml`, `/robots.txt`, `/llms.txt` — Ready for Google Search Console & AI search indexing (GEO).

## Deployment Checklist
1. Deploy `api/cloudflare-worker-proxy.js` to Cloudflare Workers (free tier handles 100k req/day).
2. Set `PROXY_ENDPOINT`, `GTM_CONTAINER_ID`, `GA4_MEASUREMENT_ID`, and `ADSENSE_CLIENT_ID` in `window.PARKRADAR_CONFIG` and uncomment the 3 production tags in `<head>`.
3. Deploy the root directory to Cloudflare Pages, Vercel, or Netlify.
4. Test GTM/GA4 custom events anytime by pressing `Alt+D` or appending `?debug=1` to any URL.
