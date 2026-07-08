# Midwest Fuel Report

**midwestfuelreport.com** — daily Midwest gasoline, diesel & propane price report by **Beer Energy Procurement Advisory**.

A fully static site (no build step) designed for free hosting on **Cloudflare Pages**.

## Structure

| Path | What it is |
|---|---|
| `index.html` | **Markets** — live NYMEX futures (TradingView), weekly EIA Midwest retail charts, daily briefs |
| `blog.html` / `post.html` | **Blog** — post list and article renderer (markdown, client-side) |
| `services.html` | **Procurement Services** — placeholder ("Pending Development") |
| `about.html` | **About Us** — placeholder ("Pending Development") |
| `posts/` | Blog content: one `.md` file per post + `index.json` metadata |
| `data/briefs.json` | Daily market briefs shown on the Markets page |
| `assets/js/config.js` | EIA API key + chart series configuration |

## How to publish a blog post

1. Write the post as markdown and save it as `posts/YYYY-MM-DD-your-slug.md`
   (lowercase letters, numbers, and hyphens only in the filename).
2. Add an entry to the **top** of `posts/index.json`:
   ```json
   {
     "slug": "YYYY-MM-DD-your-slug",
     "title": "Post title",
     "date": "YYYY-MM-DD",
     "category": "Diesel",
     "excerpt": "One or two sentences shown on the blog list page."
   }
   ```
3. Commit and push — Cloudflare Pages redeploys automatically.

## How to update the daily brief

Edit `data/briefs.json` (newest entry first, max 5 shown). Each entry:
`{"date": "July 8, 2026", "title": "…", "body": "…"}`.
This file is the hook point for future AI automation — a scheduled job can regenerate it and push.

## Activate the EIA retail charts

1. Get a free API key: https://www.eia.gov/opendata/register.php
2. Paste it into `EIA_API_KEY` in `assets/js/config.js` and push.

The diesel/gasoline/propane charts read official weekly **PADD 2 (Midwest)** retail prices from the EIA v2 API. Until a key is added, the cards show a setup note.

## Deploy (Cloudflare Pages)

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
2. Pick this repo. Framework preset: **None**. Build command: *(empty)*. Output directory: `/`.
3. After the first deploy, go to the project's **Custom domains** tab and add `midwestfuelreport.com`.

## Replace the placeholder logo

`assets/img/logo.svg` is a recreation. To use the original logo image, save it as
`assets/img/logo.png` and swap the `src` in the header of each HTML page (4 files).
