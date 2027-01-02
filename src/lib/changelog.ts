/** Data changes, newest first: one entry per merged pull request that changed the incident files.
 *  Counts come from comparing the files before and after (git history). `total` is the number of
 *  incidents across every year afterwards; a test checks the newest entry matches the data. */
export interface Change { date: string; pr: number | null; what: string; added: number; changed: number; total: number }

export const CHANGES: Change[] = [
  { date: '2026-12-24', pr: 21, what: 'Added 11 December retail and government breaches', added: 11, changed: 0, total: 259 },
  { date: '2026-12-24', pr: 20, what: 'Added the AMP Bank breach (Simpology)', added: 1, changed: 0, total: 248 },
  { date: '2026-12-24', pr: 15, what: 'Added "how they got in" (entry_method) where a source says', added: 0, changed: 48, total: 247 },
  { date: '2026-12-23', pr: 13, what: 'Added claim and confirmation dates where a source gives them', added: 0, changed: 11, total: 247 },
  { date: '2026-12-23', pr: 22, what: 'Fixed map positions of nationwide incidents', added: 0, changed: 6, total: 247 },
  { date: '2026-12-22', pr: 8, what: 'Added incidents found by comparing with the Assured tracker, and corrected dates, counts and sources', added: 4, changed: 7, total: 247 },
  { date: '2026-12-16', pr: 7, what: 'Added a sub-sector to every incident', added: 0, changed: 243, total: 243 },
  { date: '2026-12-14', pr: 3, what: 'Merged checked corrections and 77 new incidents', added: 77, changed: 123, total: 243 },
  { date: '2026-12-14', pr: 1, what: 'Added short names (aliases) for search', added: 0, changed: 13, total: 166 },
  { date: '2026-12-14', pr: null, what: 'First release', added: 166, changed: 0, total: 166 },
]
