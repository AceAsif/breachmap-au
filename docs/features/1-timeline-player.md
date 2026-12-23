# 1. Timeline player

Branch: `feature/timeline-player`

## What it does
A bar under the filters with a **Play 2026** button and a month slider.

- **Play** starts at January (or carries on from the month already picked) and moves one month every 1.2 seconds until December, then stops.
- The slider jumps to any month. Far left is "All of 2026".
- It drives the existing Month filter, so the map, side panel, charts, table and the Month drop-down all follow it. The other filters still apply.

## Files changed
- `src/components/TimelinePlayer.tsx` (new): button, slider and timer.
- `src/lib/data.ts`: `nextMonth()` helper.
- `src/App.tsx`: shows the player under the filters.
- `src/index.css`: `.player` styles.
- `tests/timeline.test.ts` (new).

## Test results
- `npm test`: 11/11 pass (1 new test: steps Jan to Dec, then stops).
- `npm run build`: passes.
- Browser check (`vite preview`, Chrome): Play moved Jan, Feb, Mar in 2.8 s; the count read "1 of 243 incidents" for March (matches the data) and the Month drop-down showed 2026-03. Slider back to 0 showed all 243. No page errors.

## Limits
- Shows one month at a time, not a running total.
- Fixed to the 12 months of 2026.
- Playing a month clears any pin or incident you had selected, as the Month filter always did.
