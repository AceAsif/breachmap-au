# Progress - Add 11 December retail and government breaches
Branch: add-dec-retail-breaches
Last updated: 2026-12-22

## Done
- Step 1: Branch add-dec-retail-breaches from up-to-date main.
- Step 2: Ids start at AU26-249 (PR #8 uses AU26-244 to 247, PR #20 uses AU26-248).
- Step 3: Added AU26-249 to AU26-259 to data/incidents_2026.csv and public/data/incidents_2026.json (Kmart, Aldi, Home Affairs, Officeworks x2, Bonds, David Jones, LSKD, Kathmandu, Rip Curl, Saba). JSON coverage now ends 2026-12-20, compiled 2026-12-22.
- Step 4: tests/subsector.test.ts counts CSV rows instead of the hard-coded 243 (same line as PR #8 and PR #20). Tests 10/10 and build pass.
- Step 5: Commit, push, PR #21.
- Step 6: Rebased onto PR #20 (add-amp-bank, itself rebased on main after PR #8). Kept AU26-244..248 and AU26-249..259; 259 rows; coverage 2026-12-20, compiled 2026-12-22. Tests 10/10 and build pass.

## In progress
- Nothing.

## Next step
- Review and squash-merge after PR #20 (this branch sits on top of it).

## Decisions
- Vendor breaches are named "<Company> (via <Vendor>)" with location National, like AU26-149.
- Dates are the public dates in the sources: Yotpo brands disclosed 16-17 Dec (earlier than the brief said); Aldi was Saturday 19 Dec, not 20 Dec.
- All 11 are Confirmed: each company (or KMD Brands for Rip Curl and Kathmandu) told customers or the press.
- Aldi and Home Affairs use "Unauthorised access" (cause not stated), like Coles AU26-105.
- Officeworks/Moorup keeps "bank account details" from the source, which the brief did not mention.

## Problems / questions for the user
- No company's own web notice was found; sources are ABC, SBS and Office Products News.
