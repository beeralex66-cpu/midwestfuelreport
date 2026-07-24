# Cedar Energy

**Market Intelligence. Better Fuel Decisions.**

Independent market intelligence and procurement advisory for Midwest buyers of diesel, gasoline, propane, and refined petroleum products.

Static site (no build step), deployed as a Cloudflare Worker with static assets. Every push to `main` redeploys automatically.

## Pages

| File | Nav label | Purpose |
|---|---|---|
| `index.html` | Home | Hero, latest commentary, futures snapshot, regional basis, buying calendar, articles, industries, why Cedar, contact band |
| `market-intelligence.html` | Market Intelligence | Ticker, futures charts, weekly EIA Midwest retail charts, basis tiles |
| `daily-report.html` | Daily Fuel Report | Archive of daily market commentary + weekly outlook |
| `services.html` | Services | Market intelligence and procurement advisory offerings |
| `industries.html` | Industries | The nine client segments served |
| `about.html` | About | Firm description, values, coverage |
| `insights.html` + `post.html` | Insights | Research note index and article renderer |
| `contact.html` | Contact | Consultation inquiry form (mailto-based) |
| `blog.html` | — | Redirect to `insights.html` for legacy links |

## Updating content

**Daily market commentary** — edit `data/briefs.json`, newest first. Shown on the home page (latest only) and `daily-report.html` (full list).

```json
[{"date": "July 24, 2026", "title": "Headline", "body": "Commentary paragraph."}]
```

**Weekly outlook** — edit `data/outlook.json`: `{"week": "July 20, 2026", "title": "...", "summary": "..."}`.

**Insights articles** — save markdown as `posts/YYYY-MM-DD-slug.md` (lowercase, numbers, hyphens only), then add an entry to the top of `posts/index.json`:

```json
{"slug": "YYYY-MM-DD-slug", "title": "...", "date": "YYYY-MM-DD", "category": "Diesel", "excerpt": "One or two sentences."}
```

## Market data

- **Futures** — TradingView free embeds. NYMEX continuous contracts (`CL1!`, `HO1!`) are **not** licensed for free embedding; the working symbols are `TVC:USOIL`, `CAPITALCOM:GASOLINE`, `CAPITALCOM:HEATINGOIL`, `CAPITALCOM:NATURALGAS`.
- **Retail prices and basis** — U.S. EIA v2 API, PADD 2 (Midwest) weekly series. Key and series IDs live in `assets/js/config.js`. The key is public by necessity (client-side fetch); it is free and rate-limited, and can be regenerated at eia.gov.
- Propane is surveyed only during the October–March heating season, so its chart and basis tile show the last in-season week during summer. This is expected.

## Architecture

- `assets/css/style.css` — the whole design system (tokens, layout, components). No framework.
- `assets/js/cedar.js` — nav toggle, footer year, scroll reveals. Loaded on every page.
- `assets/js/config.js` — EIA key and series configuration.
- `assets/js/markets.js` — briefs, outlook, EIA charts, basis tiles. Each block no-ops if its target element is absent.
- `assets/js/insights.js` — article list and article renderer.

Scroll reveals are opt-in: `.reveal` elements are visible by default and only take the hidden start state after JavaScript confirms `IntersectionObserver` support, with a 2.5s safety net. Content can never be trapped invisible.

## Deploy

`wrangler.jsonc` claims the Worker name `midwestfuelreport`; Cloudflare Workers Builds runs `npx wrangler deploy` on each push. Live at https://midwestfuelreport.beeralex66.workers.dev.

To attach a custom domain: Cloudflare dashboard → Workers & Pages → the Worker → Settings → Domains & Routes → Add custom domain.
