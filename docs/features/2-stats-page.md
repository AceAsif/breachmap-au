# 2. Stats page

Branch: `feature/stats-page`

## What it does
A new page at `#/stats` (menu link **Stats**) with whole-year totals:

- **Confirmed or only claimed**: bars for Confirmed, Claimed and Attempted, with percentages.
- **By sector** and **By state**: bars for every value, biggest first.
- **Incidents per month**: a table with each month's total and its Confirmed / Claimed / Attempted split.

It counts all incidents and ignores the map filters. "Back to the map" returns to the main page.

## Files changed
- `src/components/StatsPage.tsx` (new).
- `src/lib/data.ts`: `monthTable()` counts incidents per month and status.
- `src/components/Charts.tsx`: month chart now uses `monthTable()` (same numbers as before).
- `src/App.tsx`: small hash router (`useHash`), **Stats** menu link, shows the page at `#/stats`.
- `src/index.css`: `.stats` styles.
- `tests/stats.test.ts` (new).

## Test results
- `npm test`: 12/12 pass (2 new: month rows add up to all incidents and to each status; counting on a small sample).
- `npm run build`: passes.
- Browser check (`vite preview`, Chrome): page shows 3 cards and 12 month rows (Jan 4, Dec 46, matching the data); "Back to the map" works. No page errors.

## Limits
- Does not follow the map filters; it always shows the whole year.
- Percentages are rounded, so 1 Attempted incident shows as 0%.
- The page lives at a hash (`#/stats`), so it shares the main page's title and preview.
