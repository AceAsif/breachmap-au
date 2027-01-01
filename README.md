# BreachMap AU

A static website that maps cyber incidents reported against Australian organisations in 2026. Filter by state, sector, sub-sector, attack type, month, status or name; click a pin, bar or row to read the incident and open its source. Three map styles: **Cyber** (default), **Terrain** and **Classic**.

Built with React, Vite, TypeScript and d3-geo. No server: the site reads JSON files at load time.

## Run it

Needs Node 20.19+ (22 recommended).

```sh
npm install
npm run dev        # http://localhost:5173/breachmap-au/
npm run build      # type-check and build to dist/
npm run preview    # serve the built site
npm test           # run the tests (Node 22.18+)
```

## Project layout

| Path | What it is |
|------|------------|
| `public/data/incidents_2026.json` | The incident data the site shows |
| `public/data/au-states.geojson` | State boundaries from [Natural Earth](https://www.naturalearthdata.com/) 1:50m admin-1 (public domain) |
| `data/incidents_2026.csv` | The same data as CSV, for spreadsheets. Not read by the site, but the build copies it to `dist/data/` for the **Download CSV** button |
| `data/candidates.json` | Stories found by the news collector, waiting for review (not read by the site) |
| `docs/design/mockup.html` | The design reference; open it in a browser |
| `src/lib/data.ts` | Loading, filtering and formatting |
| `src/components/` | `Map`, `StyleSwitch`, `Filters`, `DetailPanel`, `Charts`, `IncidentTable` |
| `src/themes/` | `cyber.css`, `terrain.css`, `classic.css` |
| `scripts/collect_news.py` | Weekly RSS collector |

## Years

Each year has its own files: `public/data/incidents_<year>.json` and `data/incidents_<year>.csv`.
The site shows the newest year; `?year=2026` opens an older one, and links under the headline switch years.
Share links open the incident's own year. To start a new year: add both files (copy the 2027 ones),
add the year to `YEARS` in `src/lib/data.ts`, and add its JSON import and year in `vite.config.ts`.

## Add an incident

Add new incidents to the file of the year they were reported in.

1. Open the year's file, e.g. `public/data/incidents_2027.json`, and add an object to `incidents` (the example below is a 2026 one; 2027 ids start at `AU27-001`):

   ```json
   {
     "id": "AU26-167",
     "date_reported": "2026-12-14",
     "month": "2026-12",
     "organisation": "Example Pty Ltd",
     "aliases": ["EPL"],
     "sector": "Retail",
     "sub_sector": "Online stores",
     "attack_type": "Ransomware",
     "status": "Confirmed",
     "state": "NSW",
     "place": "Sydney",
     "location_basis": "reported",
     "lat": -33.87,
     "lon": 151.21,
     "affected_count": null,
     "affected_text": "Not stated",
     "threat_actor": "",
     "summary": "One or two sentences on what happened.",
     "source_url": "https://...",
     "entry_method": "Stolen logins",
     "claimed_date": "2026-12-10"
   }
   ```

   - `aliases` is optional: short or common names search should also find, such as `["NAB"]` for National Australia Bank. In the CSV, separate them with `; `.
   - `id` must be unique. `month` is the first 7 characters of `date_reported`.
   - `status` is `Confirmed`, `Claimed` or `Attempted`.
   - `state` is `NSW`, `VIC`, `QLD`, `WA`, `SA`, `TAS`, `ACT`, `NT`, `National` or `Unknown`.
   - `location_basis` is `reported` (place named in the news), `hq` (head office), `national` or `unknown`.
   - If there is no place, set `lat` and `lon` to `null`. The incident then goes in the "Nationwide or no place found" box instead of on the map.
   - `source_url` must be an `http(s)` link. Every incident needs one.
   - Use the existing `sector` and `attack_type` names where you can; a new name adds a new filter option.
   - `entry_method` is optional: how the attackers got in. Use one of `Stolen logins`, `Vendor breach`, `Misconfiguration`, `Software flaw`, `Phishing` or `Insider`, and only when a source says so; otherwise leave the key out (empty in the CSV). It feeds the **How they got in** filter, which lists only values in use. `attack_type` (e.g. Ransomware) stays the separate **Attack type** filter.
   - `threat_actor` is optional: the group behind it, only when a source names one. Add ` (claimed)` when only the group says it did it, e.g. `"Qilin (claimed)"`. Use the spelling already in the data so the Hacker groups page (`#/groups`) counts it with the others; names are grouped ignoring case and the ` (claimed)` note.
   - `claimed_date`, `confirmed_date` and `notified_date` are optional (`YYYY-MM-DD`): when attackers claimed it, when the organisation confirmed it, and when it told customers. Add one **only** when a source states that date; otherwise leave the key out (in the CSV, leave the column empty). The incident panel shows them as a timeline with the reported date.
   - `sub_sector` is required: a finer group inside the sector, from the table below. Base it on the organisation and summary. If none fits, or you are unsure, use `General`. Use `Other` as the sector only when no sector fits. The Sub-sector filter lists only the sub-sectors used in the chosen sector.

   | Sector | Sub-sectors |
   |--------|-------------|
   | Automotive | Dealers, Importers |
   | Construction | Commercial & civil, Home builders, Trades & fit-out |
   | Education | Colleges & TAFE, Departments, Education services, Schools, Universities |
   | Energy & utilities | Electricity, Gas, Water |
   | Finance | Banking, Insurance, Investing & trading, Lending, Payments & FX |
   | Food & agriculture | Farming, Food processing |
   | Government | Courts & justice, Federal, Local councils, State & territory |
   | Healthcare | Aged care, Clinics & GPs, Health insurance, Hospitals, Pharmacy |
   | Manufacturing | Consumer goods, Food & drink, Industrial & electrical |
   | Media | Arts & film, Broadcasting, Publishing |
   | Mining | Gold, Uranium |
   | Not-for-profit | Charities, Community care, Member bodies |
   | Other | General (all) |
   | Professional services | Accounting, Consulting, Design & creative, Science & engineering |
   | Real estate | Agencies, Property management, Retirement living |
   | Retail | Fashion & beauty, Home & hardware, Online stores, Specialty stores, Supermarkets & liquor |
   | Technology | Hardware, Hosting & cloud, IT services, Software & SaaS |
   | Telecommunications | Radio networks |
   | Transport & logistics | Aviation, Postal & freight, Road transport |
   | Travel & hospitality | Attractions, Clubs & pubs, Hotels & resorts, Travel agents |

2. Add the same row to the year's CSV (e.g. `data/incidents_2027.csv`) so the two stay in step.
3. Run `npm test` and `npm run build` to check, then commit.

Checklist before you commit a new incident:

- [ ] The right year's files: the year of `date_reported`, not the year it happened.
- [ ] `id` is the next free number for that year (`AU27-001`, `AU27-002`, ...).
- [ ] Not already on the site: search the organisation's name and aliases on the map. If it is a follow-up, update the old incident instead (add a date, a count or a better summary).
- [ ] `source_url` opens and says what the summary says. Prefer the organisation's own notice, then ABC, iTnews or Cyber Daily.
- [ ] Only facts a source states: no guessed `threat_actor`, `entry_method`, dates or counts.
- [ ] JSON and CSV rows match.
- [ ] `npm test` passes (it also checks ids, dates, the glossary, and duplicates within 30 days) and `npm run build` works.

### From the news collector

Every 3 hours the `Collect news candidates` workflow runs `scripts/collect_news.py`. It reads RSS from ABC News, iTnews and Cyber Daily, keeps stories that look like Australian cyber incidents and are not already in the data, and opens a pull request that changes only `data/candidates.json`. Each story has an `already_on_site` list: the site incidents whose organisation name or alias it mentions. A story with an empty list is a likely new incident; one with matches is usually a follow-up, which may still be worth using to update that incident. Matching is by whole name only, so a story that shortens a name (e.g. "Qld" for "Queensland") is not matched; adding that short name to the incident's `aliases` fixes it. Each story also has `suggested_sector` and `suggested_sub_sector`, a rough guess from its words (`General` when nothing matched); check them against the table above before you use them. `suggested_entry_method` is a similar guess for `entry_method`; set it only if the story says how the attackers got in. `threat_actor_hints` lists groups already in the data that the story names; set `threat_actor` only if the story says that group did it. `status_hints` lists the timeline dates (`claimed_date`, `confirmed_date`, `notified_date`) the story's words point to; open the story and add a date only if it states one. Review the stories and copy real incidents into the data by hand as above, always with a `sub_sector`. The script never edits `incidents_2026.json`.

Run it locally with `python scripts/collect_news.py` (Python 3.10+, no packages needed). `python scripts/collect_news.py --self-test` runs offline checks.

For the workflow to open pull requests, turn on **Settings > Actions > General > Allow GitHub Actions to create and approve pull requests**.

## Change the default map style

Edit `DEFAULT_LOOK` in `src/components/StyleSwitch.tsx` (`'cyber'`, `'terrain'` or `'classic'`), and the matching `data-look` attribute on `<html>` in `index.html` so the first paint matches. A visitor's own choice is saved in `localStorage` (`bm-look`) and wins over the default.

Colours, fonts and effects for each style live in `src/themes/`. The pulse and scan sweep only run when the visitor has not asked for reduced motion.

## Deploy to GitHub Pages

1. Create a GitHub repository named `breachmap-au` and push `main`. (The Vite `base` in `vite.config.ts` is `/breachmap-au/`; change it if the repository has another name.)
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it at `https://<your-user>.github.io/breachmap-au/`. You can also run it by hand from the Actions tab.

## Data notes

- `date_reported` is when the incident was disclosed or first reported, not always when it happened.
- "Claimed" means only the attackers say it happened; "Attempted" means the attack failed.
- `affected_count` is the best single figure found, blank when none was published.
