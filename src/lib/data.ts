export type Status = 'Confirmed' | 'Claimed' | 'Attempted'

export interface Incident {
  id: string
  date_reported: string
  month: string
  organisation: string
  /** Optional short or common names (e.g. "NAB") that search should also match. */
  aliases?: string[]
  sector: string
  /** A finer group inside the sector, e.g. "Banking" in Finance. "General" when no better fit. */
  sub_sector: string
  attack_type: string
  status: Status
  state: string
  place: string
  location_basis: string
  lat: number | null
  lon: number | null
  affected_count: number | null
  affected_text: string
  threat_actor: string
  summary: string
  source_url: string
  /** Optional: how the attackers got in, e.g. "Stolen logins" or "Vendor breach". Set only when a source says so. */
  entry_method?: string
  /** Optional YYYY-MM-DD dates, set only when a source gives them. */
  claimed_date?: string
  confirmed_date?: string
  notified_date?: string
}

export interface Dataset {
  title: string
  coverage: string
  compiled: string
  notes: string[]
  incidents: Incident[]
}

export interface Filters {
  state: string
  sector: string
  subSector: string
  type: string
  entry: string
  month: string
  status: string
  q: string
}

export const NO_FILTERS: Filters = { state: '', sector: '', subSector: '', type: '', entry: '', month: '', status: '', q: '' }

export const STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT', 'National', 'Unknown']
// shortcut: Australia Post's main ranges only; a few border towns (e.g. 3644 Barooga, NSW) get the neighbouring
// state. Upgrade to a full postcode list if people report a wrong state.
const POSTCODES: [number, number, string][] = [
  [200, 299, 'ACT'], [800, 999, 'NT'], [1000, 2599, 'NSW'], [2600, 2618, 'ACT'], [2619, 2899, 'NSW'], [2900, 2920, 'ACT'],
  [2921, 2999, 'NSW'], [3000, 3999, 'VIC'], [4000, 4999, 'QLD'], [5000, 5999, 'SA'], [6000, 6999, 'WA'], [7000, 7999, 'TAS'],
  [8000, 8999, 'VIC'], [9000, 9999, 'QLD'],
]

/** The state for a 4-digit Australian postcode, or null. */
export function stateOfPostcode(pc: string): string | null {
  if (!/^\d{4}$/.test(pc.trim())) return null
  const n = +pc
  return POSTCODES.find(([a, b]) => n >= a && n <= b)?.[2] ?? null
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** The years with a data file (public/data/incidents_<year>.json and data/incidents_<year>.csv), newest first. */
export const YEARS = [2027, 2026]

/** The year a page shows: ?year=2026 when that year has data, else the newest year. */
export function pickYear(search: string): number {
  const y = Number(new URLSearchParams(search).get('year'))
  return YEARS.includes(y) ? y : YEARS[0]
}

export const YEAR = pickYear(typeof location === 'undefined' ? '' : location.search)

/** The page was opened without ?year= and the shown (newest) year has no incidents yet: the newest earlier
 *  year to open instead, else null. A ?year= typed or shared on purpose is always kept, even when empty. */
export function emptyYearFallback(search: string, count: number, year = YEAR): number | null {
  if (count > 0 || new URLSearchParams(search).has('year')) return null
  return YEARS.find(y => y < year) ?? null
}

/** 'YYYY-MM' for month index i (0 = January) of the shown year. */
export const monthKey = (i: number, year = YEAR) => `${year}-${String(i + 1).padStart(2, '0')}`

/** The month after `m` ('' counts as before January); null after December. */
export function nextMonth(m: string, year = YEAR): string | null {
  const i = m ? +m.slice(5) : 0
  return i >= 12 ? null : monthKey(i, year)
}

export const dataUrl = (file: string) => `${import.meta.env?.BASE_URL ?? '/'}data/${file}`

export async function loadJSON<T>(file: string): Promise<T> {
  const res = await fetch(dataUrl(file))
  if (!res.ok) throw new Error(`Could not load ${file} (${res.status})`)
  return res.json() as Promise<T>
}

/** Files for the open-data download buttons (the CSV is copied into the build by vite.config.ts). */
export const DOWNLOADS = [
  { label: `Download CSV (${YEAR})`, file: `incidents_${YEAR}.csv` },
  { label: `Download JSON (${YEAR})`, file: `incidents_${YEAR}.json` },
]

export const loadIncidents = (year = YEAR) => loadJSON<Dataset>(`incidents_${year}.json`)

/** Every year's incidents, newest year first (for "Am I affected?", which must not depend on the year on screen). */
export const loadAllIncidents = async () => (await Promise.all(YEARS.map(y => loadIncidents(y)))).flatMap(d => d.incidents)

export const hasPlace = (r: Incident) => r.lat != null && r.lon != null

export function matches(r: Incident, f: Filters): boolean {
  const q = f.q.trim().toLowerCase()
  return (!f.state || r.state === f.state)
    && (!f.sector || r.sector === f.sector)
    && (!f.subSector || r.sub_sector === f.subSector)
    && (!f.type || r.attack_type === f.type)
    && (!f.entry || r.entry_method === f.entry)
    && (!f.month || r.month === f.month)
    && (!f.status || r.status === f.status)
    && (!q || [r.organisation, ...(r.aliases ?? []), r.threat_actor].some(t => t.toLowerCase().includes(q)))
}

export const filterIncidents = (all: Incident[], f: Filters) => all.filter(r => matches(r, f))

/** The sub-sectors used in one sector, sorted; empty when no sector is chosen. */
export const subSectorsOf = (all: Incident[], sector: string) =>
  sector ? uniq(all.filter(r => r.sector === sector), 'sub_sector') : []

/** Applies a filter change. A new sector clears the sub-sector, which belongs to the old one. */
export function updateFilters(f: Filters, patch: Partial<Filters>): Filters {
  const next = { ...f, ...patch }
  if ('sector' in patch && patch.sector !== f.sector && !('subSector' in patch)) next.subSector = ''
  return next
}

/** The "how they got in" values used in the data, sorted; incidents without one are skipped. */
export const entryMethods = (all: Incident[]) => uniq(all.filter(r => r.entry_method), 'entry_method')

export const uniq = (all: Incident[], k: keyof Incident) =>
  [...new Set(all.map(r => String(r[k])))].sort()

export const countBy = (list: Incident[], k: keyof Incident) => {
  const c = new Map<string, number>()
  for (const r of list) c.set(String(r[k]), (c.get(String(r[k])) ?? 0) + 1)
  return [...c.entries()].sort((a, b) => b[1] - a[1])
}

/** A group's name without the "(claimed)" note, e.g. "Qilin (claimed)" -> "Qilin". */
export const actorName = (t: string) => t.replace(/\s*\(claimed\)\s*$/i, '').trim()

/** Incidents grouped by threat actor (names compared ignoring case), biggest group first. */
export function byActor(list: Incident[]) {
  const groups = new Map<string, { name: string; items: Incident[] }>()
  for (const r of list) {
    const name = actorName(r.threat_actor)
    if (!name) continue
    const g = groups.get(name.toLowerCase()) ?? groups.set(name.toLowerCase(), { name, items: [] }).get(name.toLowerCase())!
    g.items.push(r)
  }
  for (const g of groups.values()) g.items.sort((a, b) => b.date_reported.localeCompare(a.date_reported))
  return [...groups.values()].sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name))
}

/** The known steps of an incident (reported, claimed, confirmed, people told), in date order. */
export function statusSteps(r: Incident): { label: string; date: string }[] {
  // Same-day ties keep this order: a claim or confirmation is usually what gets reported.
  const steps = [
    { label: 'Claimed by attackers', date: r.claimed_date ?? '' },
    { label: 'Confirmed by the organisation', date: r.confirmed_date ?? '' },
    { label: 'First reported', date: r.date_reported },
    { label: 'Customers told', date: r.notified_date ?? '' },
  ]
  return steps.filter(s => s.date).sort((a, b) => a.date.localeCompare(b.date))
}

/** Incidents for the organisations a person picked, newest first. */
export function incidentsFor(all: Incident[], picked: string[]) {
  const set = new Set(picked)
  return all.filter(r => set.has(r.organisation)).sort((a, b) => b.date_reported.localeCompare(a.date_reported))
}

/** Reads a saved list of names; anything that is not an array of strings counts as empty. */
export function parsePicked(raw: string | null): string[] {
  try {
    const v = JSON.parse(raw ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** Incidents per month of the shown year, split by status. */
export function monthTable(list: Incident[], year = YEAR) {
  const rows = MONTHS.map((name, i) => ({ month: monthKey(i, year), name, total: 0, Confirmed: 0, Claimed: 0, Attempted: 0 }))
  for (const r of list) {
    const row = rows[+r.month.slice(5) - 1]
    if (row) { row.total++; row[r.status]++ }
  }
  return rows
}

export function fmtDate(d: string) {
  const [y, m, dd] = d.split('-')
  return `${+dd} ${MONTHS[+m - 1]} ${y}`
}

export function fmtN(n: number | null) {
  if (n == null) return ''
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.0', '') + ' million'
  return n.toLocaleString('en-AU')
}

const SCALE: Record<string, number> = { thousand: 1e3, k: 1e3, million: 1e6, m: 1e6, billion: 1e9, bn: 1e9 }
const QUALIFIER = String.raw`(?:(up to|about|around|approximately|nearly|almost|more than|over|under|at least)\s+)?`
const NUMBER = String.raw`(?<![\d.,])(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?|a(?=\s+(?:thousand|million|billion)))`
const UNIT = String.raw`(?:\s*(thousand|million|billion)\b|(k|m|bn)\b)?`
// Numbers that are not people or records: sizes, percentages, dates and things like clinics or documents.
const NOT_PEOPLE = /^(?:\s*%|\s*[gtm]b\b|(?:\s+[\w-]+)?\s+(?:documents?|files?|lines?|clinics?|schools?|repositories)\b|\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b)/i

/**
 * Reads a people-affected figure from free text, e.g. "up to 14 million customers" -> 14,000,000.
 * Returns the largest figure in the text and the words it was written with, or null if there is none.
 */
export function parseAffected(text: string): { value: number; label: string } | null {
  let best: { value: number; label: string } | null = null
  for (const m of text.matchAll(new RegExp(QUALIFIER + NUMBER + UNIT, 'gi'))) {
    const [phrase, , num, word, short] = m
    const scale = SCALE[(word ?? short ?? '').toLowerCase()] ?? 1
    if (NOT_PEOPLE.test(text.slice(m.index + phrase.length))) continue
    if (scale === 1 && /^(19|20)\d\d$/.test(num)) continue // a year, not a count
    const value = (num.toLowerCase() === 'a' ? 1 : Number(num.replace(/,/g, ''))) * scale
    if (!best || value > best.value) best = { value, label: phrase.trim() }
  }
  return best
}

/** The number used to rank incidents by size: the exact count, else the figure in the text. */
export const affectedValue = (r: Incident) => r.affected_count ?? parseAffected(r.affected_text)?.value ?? null

/** How to show that number: the exact count, or the original wording (e.g. "up to 14 million"). */
export const affectedLabel = (r: Incident) => (r.affected_count != null ? fmtN(r.affected_count) : parseAffected(r.affected_text)?.label ?? '')

/** Incidents with a known size, largest first. */
export const bySize = (list: Incident[]) =>
  list.filter(r => affectedValue(r) != null).sort((a, b) => affectedValue(b)! - affectedValue(a)!)

/** Only http(s) links are rendered as links; anything else (e.g. javascript:) is dropped. */
export function safeUrl(u: string): URL | null {
  try {
    const p = new URL(u)
    return p.protocol === 'https:' || p.protocol === 'http:' ? p : null
  } catch {
    return null
  }
}
