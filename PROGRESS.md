# Progress - Add sub-sectors under each sector
Branch: add-sub-sectors
Last updated: 2026-12-16

## Done
- Step 1: Added `sub_sector` to data/incidents_2026.csv (after `sector`), public/data/incidents_2026.json and the `Incident` type in src/lib/data.ts.
- Step 2: Filled `sub_sector` for all 243 incidents from organisation and summary; `General` where unsure.
- Step 3: Moved AU26-032 Goodstone Group from Other to Travel & hospitality ("Tasmanian hospitality group"). The other 6 "Other" incidents stay.
- Step 4: Sub-sector filter next to Sector (only the chosen sector's sub-sectors, resets when the sector changes, also from the sector chart); sub-sector in the detail panel and a table column.
- Step 5: collect_news.py adds `suggested_sector` / `suggested_sub_sector` to each candidate; README documents `sub_sector` with a table of names.
- Step 6: Tests (10/10) and build pass; news script self-test passes. New tests in tests/subsector.test.ts.
- Step 7: Commit, push, PR.

## In progress
- Nothing.

## Next step
- Review and squash-merge the PR.

## Decisions
- One commit with the message the user asked for, instead of one per step.
- The sub-sector select is disabled ("Pick a sector first") until a sector is chosen.
- Sub-sector lists in the filter come from the data, so a new name in the data shows up automatically.

## Problems / questions for the user
- The `ponytail` skill and `claude-mem` are not installed in this environment.
