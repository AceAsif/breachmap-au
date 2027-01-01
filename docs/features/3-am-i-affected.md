# 3. Am I affected?

Branch: `feature/am-i-affected`

## What it does
A new page at `#/check` (menu link **Am I affected?**).

- A searchable list of every organisation in the 2026 data, with a tick box each. Search also matches short names (e.g. "nab").
- The right side lists every incident for the ticked organisations, newest first: date, Confirmed/Claimed, summary, people affected and the source link.
- The list is saved in the browser's `localStorage` (key `bm-my-orgs`) only. Nothing is sent anywhere. **Clear my list** empties it.
- If storage is blocked (private mode), the page still works for that visit.
- **Save my list to a file** downloads `breachmap-my-list.json` (the names only). **Load a saved list** reads such a file in the browser and adds its names to the list, so a list can move to another browser or device. Anything that is not a list of names is ignored.

## Files changed
- `src/components/AffectedCheck.tsx` (new).
- `src/lib/data.ts`: `incidentsFor()` and `parsePicked()` (reads the saved list safely).
- `src/App.tsx`: small hash router (`useHash`), menu link, shows the page at `#/check`.
- `src/index.css`: `.check`, `.orglist`, `.hit` styles.
- `tests/affected-check.test.ts` (new).

## Test results
- `npm test`: 12/12 pass (2 new: picked organisations return only their incidents, newest first; a broken or tampered saved list reads as empty).
- `npm run build`: passes.
- Browser check (`vite preview`, Chrome): 243 organisations listed; "nab" finds National Australia Bank; ticking it and Woolworths showed "2 incidents at 2 of your organisations"; the list survived a reload; **Clear my list** emptied it and the saved value. No page errors.

## Limits
- Only organisations already in the data can be ticked. A missing name does not mean the company was never breached; the page says so.
- Matching is by exact organisation name. If a row is renamed later, a saved tick for the old name stops matching.
- The saved list is per browser and per device.
