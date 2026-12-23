# 6. Hacker group pages

Branch: `feature/threat-actor-pages`

## What it does
A new page at `#/groups` (menu link **Hacker groups**):

- One collapsible card per named group, biggest first, with its incident count ("Qilin 22 incidents").
- Opening a card lists its incidents, newest first: organisation, date, status, attack type, sector and a source link.
- "Qilin" and "Qilin (claimed)" count as one group; so do spellings that differ only in letter case ("0APT" / "0apt").
- The **Group** line in an incident's panel is now a link to `#/groups/<name>`, which opens and scrolls to that group.
- The top line says how many incidents have no named group (114 of 243 on main).

## Data
No data was changed. `threat_actor` already exists and is already optional (empty when no source names a group). The README now documents it and the "(claimed)" convention.

## Files changed
- `src/components/GroupsPage.tsx` (new).
- `src/lib/data.ts`: `actorName()` and `byActor()`.
- `src/components/DetailPanel.tsx`: group name links to its page.
- `src/App.tsx`: small hash router (`useHash`), menu link, shows the page at `#/groups` and `#/groups/<name>`.
- `src/index.css`: `.groups` styles.
- `scripts/collect_news.py`: candidates get `threat_actor_hints` (groups already in the data that the story names; whole words, case-sensitive, bare numbers like "2019" skipped). Self-test covers it.
- `README.md`: documents `threat_actor` and `threat_actor_hints`.
- `tests/groups.test.ts` (new).

## Test results
- `npm test`: 12/12 pass (2 new: "(claimed)" and case do not split a group, newest first; every incident with a group is counted once and groups are sorted by size).
- `python scripts/collect_news.py --self-test`: passes.
- `npm run build`: passes.
- Browser check (`vite preview`, Chrome): 41 groups, 129 incidents; top groups Qilin 22, 2019 9, 2027 Dataleaks 9. The Group link on Shine Aviation opened `#/groups/Anubis` with Anubis expanded. A broken URL (`#/groups/%E0%A4%A`) still shows the page. No page errors.

## Limits
- Names are only merged for "(claimed)" and letter case. Version names such as "LockBit", "LockBit 5" and "LockBit 5.0" stay separate, because merging them would be a data decision.
- "2019" and "2027 Dataleaks" are group names as written in the sources, not years.
- `threat_actor_hints` can give false hints for groups with common-word names (for example "Play" or "Storm" at the start of a sentence). It never fills the field.
