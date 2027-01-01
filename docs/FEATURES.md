# Features: BreachMap AU

Updated 2 Jan 2027. One list of what is built, what is waiting for review, and what is left.
Sources: merged and open pull requests on GitHub (since 1 Dec 2026), the January 2027 feature plan,
the build tracker and the audits. Plan item numbers refer to the January 2027 feature plan.

## Built and merged (25 since 1 Dec 2026)

| PR | Feature | Plan item | Merged |
|---|---|---|---|
| #1 | Let search match short company names (aliases) | - | 2026-12-13 |
| #3 | Merge checked incident corrections and 77 new incidents | - | 2026-12-14 |
| #5 | Mark news candidates about organisations already on the site | - | 2026-12-14 |
| #6 | Fix biggest-breach stat to parse "up to X million" counts | - | 2026-12-14 |
| #7 | Add sub-sector field and filter | - | 2026-12-16 |
| #8 | Add incidents from Assured tracker comparison | - | 2026-12-22 |
| #22 | Fix news collector gaps, nationwide pins and add data checks | - | 2026-12-23 |
| #9 | Timeline player: play the map month by month | - | 2026-12-23 |
| #10 | Stats page: incidents by month, sector, state and status | - | 2026-12-23 |
| #11 | Am I affected? page with a list saved in the browser | - | 2026-12-23 |
| #12 | Weekly digest: RSS feed built at build time | - | 2026-12-23 |
| #13 | Incident status timeline (claimed, confirmed, customers told) | - | 2026-12-23 |
| #14 | Hacker group pages: incidents grouped by threat actor | - | 2026-12-23 |
| #15 | Attack type filter: how the attackers got in | - | 2026-12-23 |
| #16 | What to do now: advice by leaked data type | - | 2026-12-23 |
| #17 | Share links: a URL per incident with social preview tags | - | 2026-12-23 |
| #18 | Open data: CSV and JSON download buttons | - | 2026-12-23 |
| #19 | Testing guide for the 10 new features | - | 2026-12-23 |
| #20 | Add AMP Bank breach (Simpology) | - | 2026-12-23 |
| #21 | Add 11 December retail and government breaches | - | 2026-12-23 |
| #23 | Use LF line endings in the repo and on disk | - | 2026-12-24 |
| #24 | Add 2027 and a year switcher; keep 2026 on its own year | 1 | 2027-01-01 |
| #25 | Add a plain-English glossary page | 10 | 2027-01-01 |
| #26 | Search every year in Am I affected | audit 1 | 2027-01-01 |
| #27 | Open on the newest year that has incidents | audit 2 | 2027-01-01 |

Plan items that turned out to be built already, or covered by another feature:

- 19 (Year in review 2026): covered by #24 (?year=2026, then Stats)

## Built, PR open (7)

Built and tested, waiting for review. Nothing here is merged.

| PR | Feature | Plan item | Opened |
|---|---|---|---|
| #4 | News candidates for review | - | 2026-12-14 |
| #28 | Keep one list of years for the site and the build | audit 6 | 2027-01-01 |
| #29 | Add a data check for duplicate incidents | 22 | 2027-01-01 |
| #30 | Add a 2027 checklist for adding incidents | 21 | 2027-01-01 |
| #31 | Add a Report a correction link and guide | 39 | 2027-01-01 |
| #32 | Show other incidents by the same group on the incident panel | 45 | 2027-01-01 |
| #33 | Add a Data leaked filter | 29 | 2027-01-01 |

## Remaining planned (42)

| Item | Feature | What it does | Size | Risk or note |
|---|---|---|---|---|
| 2 | Weekly collector PR | GitHub Actions runs the news collector weekly and opens a candidates PR | M | New Actions schedule (free) |
| 3 | Organisation page | All incidents for one organisation over time | S | - |
| 4 | Multiple sources | Each incident can list 2+ source links | M | Schema change |
| 5 | Source badge | "1 source" / "3 sources" shown on each incident | S | Needs 4 |
| 6 | OAIC comparison | Our counts vs the OAIC breach report numbers per half-year | M | Hand-entered OAIC figures |
| 7 | Map clusters | Pins in Sydney and Melbourne group into numbered circles | S | - |
| 8 | Postcode search | Type a postcode to see incidents in that state | S | Postcode-to-state table |
| 9 | Am I affected: backup | Export and import the saved list as a file | S | - |
| 11 | Corrections via GitHub issue | A "Report a mistake" link opens a prefilled issue template | S | Public issues. No backend |
| 12 | Days-since counter | "Days since the last confirmed breach in Health" per sector | S | - |
| 13 | Claim-to-confirm time | Stat: the average days from a hacker claim to the company confirming it | S | Uses the status timeline |
| 14 | Per-sector RSS | One RSS feed per sector | S | - |
| 15 | Monthly PDF report | A print-styled monthly summary page | M | - |
| 16 | Embed widget | An iframe of the map for other sites | S | - |
| 17 | Accessibility pass | Keyboard map navigation, screen-reader table, contrast | M | - |
| 18 | Data changelog | A page listing data changes per release | S | - |
| 20 | Schema version in JSON | Adds `schema_version` and documents it for people who reuse the data | S | - |
| 23 | Per-person map | States shaded by incidents per 100,000 people | S | Population figures |
| 24 | State pages | One page per state | S | - |
| 25 | Sector pages | One page per sector | S | - |
| 26 | Year vs year | Two years side by side | M | - |
| 27 | Time to report | Days from incident to public report (new field) | M | Schema change |
| 28 | Notification deadline | OAIC 30-day assessment info per incident | S | Legal wording: keep it general |
| 30 | Regulator action link | A link to OAIC or ACMA action (new field) | S | Schema change |
| 31 | Class actions | A class action link field | S | Schema change |
| 32 | Archive links | web.archive.org copies of the sources | S | Data field only |
| 33 | Keyboard shortcuts | Keys for filters and the timeline | S | - |
| 34 | Phone bottom sheet | Incident details slide up on phones | S | - |
| 35 | Print one incident | A clean print view | S | - |
| 36 | Colour-blind map | A colour-blind-friendly style | S | - |
| 37 | Lighthouse CI | Performance and accessibility scores in CI | S | - |
| 38 | JSON schema | The data file checked against a schema in CI | S | - |
| 40 | More news feeds | More RSS sources for the collector | S | - |
| 41 | Collector dedupe | Similar URLs become one candidate | S | - |
| 42 | Review page | A local page to accept or reject candidates | M | Local only |
| 43 | Monthly image | A stats picture for social media, made at build | M | - |
| 44 | Severity score | A score from count and data type | M | Subjective: explain it |
| 46 | Multi-year timeline | The timeline player across years | M | - |
| 47 | Offline app | Works offline after the first visit | S | - |
| 48 | Sitemap per incident | Search engines find each incident page | S | - |
| 49 | Structured data | schema.org data on share pages | S | - |
| 50 | Corrections log | Each incident lists its changes | S | - |

## Nice to have

- The duplicate data check is O(n²); fine for a few hundred incidents a year.
- The Data leaked filter reads the summary text only (the `shortcut:` in `src/lib/advice.ts`).
- Claim-to-confirm card (#39) shows "no average yet": no incident has both a claim and a confirmation date. Add dates from the sources.
- The Wayback Machine link (#38) does not check that a saved copy exists.
- #39 and #41 both add a Stats card and a helper in the same spot: the second one merged needs a small conflict fix.
- Organisation pages (#42) match the exact name only, not aliases.
- The Cyber, Terrain and Classic styles still show status by colour only (the Colour-blind style, #45, adds hollow pins).
- The offline cache (#48) is never trimmed (one copy per address; small).

## Improvements needed (bugs, audit findings, tech debt)

- Audit 6 (the year list lives in two places): fix in PR #28, waiting for merge.
- Audit 1 and 2 ("Am I affected?" across all years; open on the newest year with data): fixed and merged (#26, #27).

---
Keep this file up to date: each feature PR also updates its line here.
