# Progress - Add AMP Bank breach (Simpology)
Branch: add-amp-bank
Last updated: 2026-12-22

## Done
- Step 1: Branch add-amp-bank from up-to-date main.
- Step 2: Highest id in use was AU26-247 (PR #8), so the new row is AU26-248.
- Step 3: Added AU26-248 AMP Bank to data/incidents_2026.csv: Finance / Banking, Third-party / supply chain, Confirmed, Sydney NSW (hq), 4950 affected.
- Step 4: Added the same incident to public/data/incidents_2026.json; coverage ends 2026-12-18, compiled 2026-12-19.
- Step 5: Commit, push, PR #20.
- Step 6: Rebased onto main after PR #8 merged (299daf2). Kept AU26-244..247 from main and AU26-248; 248 rows. Tests 10/10 and build pass.

## In progress
- Nothing.

## Next step
- Review and squash-merge PR #20, then PR #21 (rebased on this branch).

## Decisions
- attack_type is "Third-party / supply chain": the breach was at a vendor (Simpology).
- Location: AMP head office is in Sydney; used the Sydney coordinates already in the file.

## Problems / questions for the user
- None.
