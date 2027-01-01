# 4. Weekly digest (RSS)

Branch: `feature/rss-digest`

## What it does
`npm run build` now also writes `dist/feed.xml`, an RSS 2.0 feed published at
`https://aceasif.github.io/breachmap-au/feed.xml`.

- One item per week (weeks start on Monday), newest 12 weeks.
- Each item is titled "Week of 7 Dec 2026: 35 new incidents" and lists every incident reported that week: organisation, status, attack type, date and summary.
- The page head has `<link rel="alternate" type="application/rss+xml">`, so feed readers find it from the site address, and the footer has a **Weekly digest (RSS)** link.
- One more feed per sector at `feeds/<sector>.xml` (e.g. `feeds/healthcare.xml`, `feeds/travel-hospitality.xml`), same layout, only that sector. The footer lists them under **By sector**.
- Built from `public/data/incidents_2026.json`, so it updates on every deploy with no extra job.

## Files changed
- `src/lib/rss.ts` (new): `weekOf()` and `buildFeed()`.
- `vite.config.ts`: small build plugin that emits `feed.xml`.
- `tsconfig.json`: `allowImportingTsExtensions` and `resolveJsonModule` so the config and tests can share `rss.ts`.
- `index.html`: RSS `<link rel="alternate">`.
- `src/App.tsx`: footer link.
- `tests/rss.test.ts` (new).

## Test results
- `npm test`: 13/13 pass (3 new: weeks start Monday; at most 12 items, newest first, right count; data text is escaped).
- `npm run build`: passes and writes `dist/feed.xml` (about 22 kB, 12 items). Python's XML parser reads it.
- Browser check (`vite preview`): footer link `/breachmap-au/feed.xml` returns 200 `text/xml`.

## Limits
- Grouped by the date an incident was **reported**. When an older incident is added later, it lands in an older week, and feed readers that already saw that week will not show it again.
- The feed is not available under `npm run dev`; use `npm run build` then `npm run preview`.
- The site address is fixed in `src/lib/rss.ts` (`SITE`). Change it there if the site moves.
