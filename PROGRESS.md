# Progress - Add AMP Bank breach (Simpology)
Branch: add-amp-bank
Last updated: 2026-12-19

## Done
- Step 1: Branch add-amp-bank from up-to-date main.
- Step 2: Checked open PRs #8-#19. Highest id in use is AU26-247 (PR #8), so the new row is AU26-248. No AMP or Simpology row on main or in any open PR.
- Step 3: Added AU26-248 AMP Bank to data/incidents_2026.csv: Finance / Banking, Third-party / supply chain, Confirmed, Sydney NSW (hq), 4950 affected.
- Step 4: Added the same incident to public/data/incidents_2026.json (indent 1, CRLF, as before); coverage now ends 2026-12-18, compiled 2026-12-19. No extra fields: claimed/confirmed/notified dates (PR #13) and entry_method (PR #15) are not on main.
- Step 5: tests/subsector.test.ts no longer hardcodes 243 rows; it uses the same line as PR #8. Tests 10/10 and build pass.
- Step 6: Commit, push, PR.

## In progress
- Nothing.

## Next step
- Review and squash-merge the PR. If PR #8 is merged first, rebase this branch and keep both sets of new rows.

## Decisions
- attack_type is "Third-party / supply chain": the breach was at a vendor (Simpology), and the file uses this value for other vendor breaches.
- Location: AMP head office is 50 Bridge St, Sydney; used the Sydney coordinates already in the file.
- One commit with the message the user asked for.

## Problems / questions for the user
- This PR and PR #8 both append rows at the end of the CSV and JSON and change coverage/compiled, so whichever merges second needs a small conflict fix.
