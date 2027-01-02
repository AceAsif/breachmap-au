import { countBy, type Incident } from './data.ts'

const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** The newest month ('YYYY-MM') with incidents, or '' when there are none. */
export const latestMonth = (list: Incident[]) => list.reduce((m, r) => (r.month > m ? r.month : m), '')

/** The text on the social picture for one month: a title, the big number, and short lines. */
export function monthCard(list: Incident[], month: string) {
  const m = list.filter(r => r.month === month)
  const st = new Map(countBy(m, 'status'))
  return {
    title: `${FULL[+month.slice(5) - 1] ?? month} ${month.slice(0, 4)}`,
    big: String(m.length),
    lines: [
      `cyber incidents reported in Australia`,
      `${st.get('Confirmed') ?? 0} confirmed · ${(st.get('Claimed') ?? 0) + (st.get('Attempted') ?? 0)} only claimed or attempted`,
      `Most hit: ${countBy(m, 'sector').slice(0, 3).map(([k, v]) => `${k} (${v})`).join(', ') || 'none'}`,
    ],
  }
}

/** Draws the card on a 1080x1080 canvas and returns it as a PNG data URL (browser only). */
export function monthPng(card: ReturnType<typeof monthCard>): string {
  const c = document.createElement('canvas')
  c.width = c.height = 1080
  const g = c.getContext('2d')!
  g.fillStyle = '#050a10'; g.fillRect(0, 0, 1080, 1080)
  g.fillStyle = '#ff2e63'; g.fillRect(0, 0, 1080, 16)
  g.fillStyle = '#86aec0'; g.font = '600 44px system-ui, sans-serif'; g.fillText('BreachMap AU', 80, 140)
  g.fillStyle = '#d8f7ff'; g.font = '800 72px system-ui, sans-serif'; g.fillText(card.title, 80, 260)
  g.fillStyle = '#ff2e63'; g.font = '800 300px system-ui, sans-serif'; g.fillText(card.big, 70, 580)
  g.fillStyle = '#d8f7ff'; g.font = '500 40px system-ui, sans-serif'
  card.lines.forEach((t, i) => g.fillText(t, 80, 680 + i * 70, 920))
  g.fillStyle = '#86aec0'; g.font = '400 32px system-ui, sans-serif'; g.fillText('aceasif.github.io/breachmap-au · sources on each incident', 80, 1010, 920)
  return c.toDataURL('image/png')
}
