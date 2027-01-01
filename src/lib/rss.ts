import { fmtDate, type Incident } from './data.ts'

export const SITE = 'https://aceasif.github.io/breachmap-au/'
const WEEKS = 12

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)

/** The Monday (YYYY-MM-DD, UTC) of the week a date falls in. */
export function weekOf(date: string): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return d.toISOString().slice(0, 10)
}

/** The file name part for a sector's feed, e.g. "Travel & hospitality" -> "travel-hospitality". */
export const sectorSlug = (sector: string) => sector.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Where a sector's feed lives in the built site. */
export const sectorFeedPath = (sector: string) => `feeds/${sectorSlug(sector)}.xml`

/** An RSS 2.0 feed with one item per week: the incidents reported that week. Newest 12 weeks.
 *  With `sector`, only that sector's incidents, and the feed is named after it. */
export function buildFeed(incidents: Incident[], site = SITE, sector = ''): string {
  if (sector) incidents = incidents.filter(r => r.sector === sector)
  const self = sector ? sectorFeedPath(sector) : 'feed.xml'
  const weeks = new Map<string, Incident[]>()
  for (const r of [...incidents].sort((a, b) => b.date_reported.localeCompare(a.date_reported))) {
    const w = weekOf(r.date_reported)
    weeks.set(w, [...(weeks.get(w) ?? []), r])
  }
  const items = [...weeks.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, WEEKS).map(([w, list]) => {
    const html = `<ul>${list.map(r => `<li><b>${esc(r.organisation)}</b> (${esc(r.status)}, ${esc(r.attack_type)}, ${fmtDate(r.date_reported)}): ${esc(r.summary)}</li>`).join('')}</ul>`
    return `<item>
<title>Week of ${fmtDate(w)}: ${list.length} new incident${list.length === 1 ? '' : 's'}</title>
<link>${esc(site)}#list</link>
<guid isPermaLink="false">breachmap-au-week-${w}</guid>
<pubDate>${new Date(`${list[0].date_reported}T00:00:00Z`).toUTCString()}</pubDate>
<description>${esc(html)}</description>
</item>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>BreachMap AU: weekly digest${sector ? esc(`: ${sector}`) : ''}</title>
<link>${esc(site)}</link>
<atom:link href="${esc(site + self)}" rel="self" type="application/rss+xml"/>
<description>Cyber incidents reported against Australian organisations${sector ? esc(` in ${sector}`) : ''} since 2026, grouped by the week they were reported.</description>
<language>en-au</language>
${items.join('\n')}
</channel>
</rss>
`
}
