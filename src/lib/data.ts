export type Status = 'Confirmed' | 'Claimed' | 'Attempted'

export interface Incident {
  id: string
  date_reported: string
  month: string
  organisation: string
  /** Optional short or common names (e.g. "NAB") that search should also match. */
  aliases?: string[]
  sector: string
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
  type: string
  month: string
  status: string
  q: string
}

export const NO_FILTERS: Filters = { state: '', sector: '', type: '', month: '', status: '', q: '' }

export const STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT', 'National', 'Unknown']
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const url = (file: string) => `${import.meta.env.BASE_URL}data/${file}`

export async function loadJSON<T>(file: string): Promise<T> {
  const res = await fetch(url(file))
  if (!res.ok) throw new Error(`Could not load ${file} (${res.status})`)
  return res.json() as Promise<T>
}

export const loadIncidents = () => loadJSON<Dataset>('incidents_2026.json')

export const hasPlace = (r: Incident) => r.lat != null && r.lon != null

export function matches(r: Incident, f: Filters): boolean {
  const q = f.q.trim().toLowerCase()
  return (!f.state || r.state === f.state)
    && (!f.sector || r.sector === f.sector)
    && (!f.type || r.attack_type === f.type)
    && (!f.month || r.month === f.month)
    && (!f.status || r.status === f.status)
    && (!q || [r.organisation, ...(r.aliases ?? []), r.threat_actor].some(t => t.toLowerCase().includes(q)))
}

export const filterIncidents = (all: Incident[], f: Filters) => all.filter(r => matches(r, f))

export const uniq = (all: Incident[], k: keyof Incident) =>
  [...new Set(all.map(r => String(r[k])))].sort()

export const countBy = (list: Incident[], k: keyof Incident) => {
  const c = new Map<string, number>()
  for (const r of list) c.set(String(r[k]), (c.get(String(r[k])) ?? 0) + 1)
  return [...c.entries()].sort((a, b) => b[1] - a[1])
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

/** Only http(s) links are rendered as links; anything else (e.g. javascript:) is dropped. */
export function safeUrl(u: string): URL | null {
  try {
    const p = new URL(u)
    return p.protocol === 'https:' || p.protocol === 'http:' ? p : null
  } catch {
    return null
  }
}
