# Progress - Add incidents from Assured tracker comparison
Branch: compare-assured
Last updated: 2026-12-17

## Done
- Step 1: Branch compare-assured from up-to-date main.
- Step 2: Added AU26-244 TAFE NSW, AU26-245 Workforce Health Assessors, AU26-246 ACNC, AU26-247 Origin Energy (1Bill). None was already in the data.
- Step 3: Fixed AU26-123, 078, 074, 124, 127, 148, 141 where a source supported it. AU26-131 Sea Life left unchanged.
- Step 4: CSV and JSON updated together (JSON coverage now ends 2026-12-15). Test that hard-coded 243 rows now checks JSON rows = CSV rows. Tests 10/10, build passes.
- Step 5-6: Commit, push, PR.

## Next step
- Review and squash-merge the PR.

## Decisions
- Workforce Health Assessors dated 2026-12-15 (the ABC source date), not 14 Dec: no source showed 14 Dec. Passports left out: no source named them.
- Cabrini dated 2026-12-03: Cabrini's own first statement ("Cyber incident detected and under investigation") is dated 3 Dec.
- Bunnings and Australia Post source_url changed to the iTnews articles that hold the new facts and figures.
- ACNC and Workforce Health Assessors: state National (sources give no state).

## Problems / questions for the user
- Sea Life Melbourne: news.com.au and the other report could not be read, so neither 14 Nov (found) nor 4 Dec (public) could be checked. Not changed.
- ACNC page blocks automated reading; only its title (352 records, names and emails) was seen. Login dates 2-5 Dec and third-party provider not checked.
- OFX: no 11 Dec statement found; OFX's incident page (reviewed 10 Dec) has the wording. 2 Oct date seen only in search listings (ASX link blocked).
- Australia Post 5,335,000 = about 5 million customers + 335,000 staff; source gives no combined total.
