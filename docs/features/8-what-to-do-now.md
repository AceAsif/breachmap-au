# 8. What to do now

Branch: `feature/what-to-do-now`

## What it does
- New page at `#/help` (menu link **What to do now**) with simple steps for five kinds of leaked data:
  passwords or logins; ID documents (licence, passport, Medicare, tax file number); bank or card details; health information; names, emails, phone numbers, addresses or birth dates.
- Each section links only to official help: **IDCARE**, the **OAIC** and **Services Australia**.
- An incident's panel shows a **What to do now** box when its summary or "affected" text mentions one of those kinds of data ("The report mentions: ..."). Each item links to `#/help/<kind>`, which scrolls to that section.
- Phrases like "no card data" or "passwords safe" do not count.

## Links used
| Link | Checked 2026-12-18 |
|---|---|
| https://www.idcare.org/contact | 200, "IDCARE \| Contact IDCARE" |
| https://www.servicesaustralia.gov.au/protecting-your-personal-information-after-data-breach | 200 |
| https://www.servicesaustralia.gov.au/help-if-scam-or-identity-theft-has-affected-you | 200 |
| https://www.servicesaustralia.gov.au/get-new-medicare-card-if-it-expires-or-lost-stolen-or-damaged | 200 |
| https://www.oaic.gov.au/privacy/data-breaches | **Not checked live**: the OAIC site blocks automated requests (403 "Just a moment..."). The page is in the Internet Archive (latest copy found: March 2023). Please open it once by hand. |

No phone numbers or facts about any incident were added.

## Files changed
- `src/lib/advice.ts` (new): the advice text, links and `adviceFor()`.
- `src/components/HelpPage.tsx` (new).
- `src/components/DetailPanel.tsx`: **What to do now** box.
- `src/App.tsx`: small hash router (`useHash`), menu link, shows the page at `#/help` and `#/help/<kind>`.
- `src/index.css`: `.help` and `.todo` styles.
- `tests/advice.test.ts` (new).

## Test results
- `npm test`: 14/14 pass (4 new: only https links to the three allowed sites; data kinds read from text, and "healthcare" is not health data; "no card data" / "passwords safe" ignored; runs over every incident).
- `npm run build`: passes.
- Browser check (`vite preview`, Chrome): Woolworths' panel shows "Names, emails, phone numbers, addresses or birth dates"; the link opened `#/help/contact` at that section; 5 sections; link hosts are only idcare.org, servicesaustralia.gov.au and oaic.gov.au. No page errors.
- 47 of 243 incidents (main) get the box: contact details 20, ID 12, health 12, money 7, passwords 5.

## Limits
- The data has no "data types leaked" field, so the box relies on words in the summary. If the summary does not list the data, no box appears; the menu page is always there.
- The "no/safe" check is a simple nearby-words rule. A long sentence can fool it.
- General information only, not legal or financial advice (the page says so).
- The OAIC link could not be checked automatically (see above).
