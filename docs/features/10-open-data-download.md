# 10. Open data downloads

Branch: `feature/open-data-download`

## What it does
- Above the **All incidents** table: "Open data, all 243 incidents:" with **Download CSV** and **Download JSON** buttons.
- JSON: the file the site already loads, `public/data/incidents_2026.json`.
- CSV: `data/incidents_2026.csv`. It was not part of the site before, so the build now copies it unchanged to `dist/data/incidents_2026.csv`.
- Both download the whole dataset (not just the filtered rows), with file names `incidents_2026.csv` and `incidents_2026.json`.
- No new dependency: the copy uses the build tool's own file access (`this.fs`).

## Files changed
- `vite.config.ts`: small build plugin that copies the CSV into `dist/data/`.
- `src/lib/data.ts`: `DOWNLOADS` list; the data-folder URL helper is now exported as `dataUrl`.
- `src/components/IncidentTable.tsx`: the two buttons.
- `src/index.css`: `.downloads` styles.
- `README.md`: notes that the build publishes the CSV.
- `tests/downloads.test.ts` (new).

## Test results
- `npm test`: 12/12 pass (2 new: the buttons offer both files and the CSV and JSON have the same number of incidents; the build config copies the CSV).
- `npm run build`: passes; `dist/data/incidents_2026.csv` is byte-for-byte the same as `data/incidents_2026.csv`.
- Browser check (`vite preview`, Chrome): both buttons downloaded files (`incidents_2026.csv`, about 87 kB, starting with the header row; `incidents_2026.json`, about 175 kB). No page errors.

## Limits
- **Download CSV** does not work under `npm run dev` (the copy happens at build time); use `npm run build` then `npm run preview`. **Download JSON** works in both.
- Downloads are the full dataset, not the current filter.
- The CSV and JSON are kept in step by hand (see README). Known differences such as `aliases` on some rows stay as they are.
