# 5. Incident status timeline

Branch: `feature/incident-status`

## What it does
Each incident's detail panel now has a **Timeline** section listing the steps we know, in date order:

- **Claimed by attackers** (`claimed_date`)
- **Confirmed by the organisation** (`confirmed_date`)
- **First reported** (`date_reported`, always there)
- **Customers told** (`notified_date`)

The three new fields are optional. They are shown only when filled. On the same day, a claim or confirmation is listed before "First reported".

## Data filled
Only dates that the incident's own `source_url` states, checked on 2026-12-18:

| Incident | Field | Date | Source wording |
|---|---|---|---|
| AU26-170 Shine Aviation | claimed_date | 2026-04-04 | "in a post dated 4 April" (Cyber Daily) |
| AU26-171 Brooklands of Mornington | claimed_date | 2026-04-06 | "On 6 April 2026 ... was listed" |
| AU26-176 Genealogy SA | claimed_date | 2026-04-16 | "listed on the dark web leak site ... on 16 April" |
| AU26-196 Branded Products | claimed_date | 2026-05-24 | "listed by the hackers on 24 May" |
| AU26-204 Kalkine Media | claimed_date | 2026-06-06 | "Over the weekend (6 June), threat actor 2019 listed" |
| AU26-205 Kinetic Education | claimed_date | 2026-06-08 | "in an 8 June leak post" |
| AU26-221 West African Resources | claimed_date | 2026-07-26 | "in a leak post dated 26 July" |
| AU26-230 (Victorian dental practice) | claimed_date | 2026-08-12 | "in a 12 August post on its darknet leak site" |
| AU26-231 (truck trailer firm) | claimed_date | 2026-08-12 | "The company was listed on 12 August" |
| AU26-237 Leisure Coast Kitchens | claimed_date | 2026-09-16 | "in a 16 September leak post" |
| AU26-181 University of Canberra | confirmed_date | 2026-05-06 | "advice from Instructure received on 6 May 2026, confirmed that the incident..." |

Left empty on purpose:
- AU26-021: the summary says "Claimed 22 April" but the source page blocks automated reading (HTTP 403), so it was not checked.
- AU26-212: the summary says 18 June but the source page text did not show that date.
- `notified_date`: no source checked in this pass gives the date customers were told. Every other incident is empty.

## Files changed
- `data/incidents_2026.csv`: three new columns at the end (`claimed_date,confirmed_date,notified_date`), 11 cells filled.
- `public/data/incidents_2026.json`: the 11 keys above (absent elsewhere).
- `src/lib/data.ts`: optional fields on `Incident`; `statusSteps()`.
- `src/components/DetailPanel.tsx`: Timeline section.
- `src/index.css`: `.steps` styles.
- `scripts/collect_news.py`: each candidate gets `status_hints` (which timeline dates the story's words point to); self-test checks the hints and that every filled date is a real 2026 `YYYY-MM-DD`.
- `README.md`: documents the fields and `status_hints`.
- `tests/status.test.ts` (new).

## Test results
- `npm test`: 12/12 pass (2 new: step order and same-day ties; dates valid and identical in JSON and CSV, 10 claim dates).
- `python scripts/collect_news.py --self-test`: passes.
- `npm run build`: passes.
- Browser check (`vite preview`, Chrome): Shine Aviation shows "4 Apr 2026 Claimed by attackers → 4 Apr 2026 First reported"; University of Canberra shows the confirm step; Woolworths shows only "First reported". No page errors.

## Limits
- Most incidents only show "First reported" until someone adds dates from sources.
- `status_hints` are keyword guesses for the reviewer. They never fill a date.
- This branch adds CSV columns; PR #8 (compare-assured) and the attack-type PR also change the CSV, so whichever merges second needs a rebase.
