# 7. Attack type filter ("How they got in")

Branch: `feature/attack-type-filter`

## What it does
The site already had an **Attack type** filter (`attack_type`: Ransomware, Unauthorised access, Third-party / supply chain, Data theft & extortion, and so on). Ransomware is filtered there.

This branch adds a second, optional field, `entry_method`, for **how the attackers got in**, and a filter for it:

- New drop-down **How they got in** next to Attack type. It lists only values that are in use: today Insider, Phishing, Software flaw, Stolen logins and Vendor breach. **Any or unknown** shows everything.
- Allowed values: `Stolen logins`, `Vendor breach`, `Misconfiguration`, `Software flaw`, `Phishing`, `Insider`. Misconfiguration appears in the filter once an incident has it.
- The incident panel shows a **How they got in** line when the field is set.
- It combines with all other filters, and **Clear filters** resets it.

## Data filled (48 of 243 on main)
- **Vendor breach** (40): every incident whose existing `attack_type` is `Third-party / supply chain`.
- **Phishing** (3): `attack_type` is `Phishing / social engineering`.
- **Insider** (2): `attack_type` is `Insider`.
- **Stolen logins** (1): AU26-030 University of Western Australia. Source: access credentials were "unintentionally exposed online".
- **Software flaw** (2): AU26-062 Mathspace (source: "Attackers abused an unpatched install of Metabase"); AU26-156 Attorney-General's Department (source: the vulnerability was "identified and remediated").

Left empty on purpose:
- AU26-148 Bunnings: the summary says "through a flaw", but its source on main does not say how the attackers got in.
- AU26-127: the summary names two methods (social engineering and a website flaw); the field holds one value.
- Every other incident: no source checked says how the attackers got in.

## Files changed
- `data/incidents_2026.csv`: new last column `entry_method`.
- `public/data/incidents_2026.json`: `entry_method` on the 48 incidents above (absent elsewhere).
- `src/lib/data.ts`: optional field, `entry` filter, `entryMethods()`.
- `src/components/Filters.tsx`: **How they got in** drop-down.
- `src/components/DetailPanel.tsx`: shows the value.
- `scripts/collect_news.py`: candidates get `suggested_entry_method` (keyword guess); self-test checks the guesses and that every `entry_method` in the data is an allowed value.
- `README.md`: documents the field, its values and the hint.
- `tests/entry-method.test.ts` (new).

## Test results
- `npm test`: 13/13 pass (3 new: filter lists only allowed values in use; filtering works; JSON matches the CSV column).
- `python scripts/collect_news.py --self-test`: passes.
- `npm run build`: passes.
- Browser check (`vite preview`, Chrome): filter shows 5 options; Software flaw gives 2 incidents and the panel shows "How they got in"; Vendor breach gives 40; Clear filters resets it. No page errors.

## Limits
- Most incidents (195 of 243) have no `entry_method`, so "Any or unknown" is the honest default.
- Vendor breach comes from the existing supply-chain attack type, so Vendor breach plus Attack type = Ransomware currently shows 0, even where a ransomware attack started at a vendor.
- This branch adds a CSV column, so it conflicts with PR #8 and the incident-status PR (#13) when merged second; the fix is a rebase that keeps both columns.
