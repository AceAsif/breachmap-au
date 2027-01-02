import { affectedLabel, bySize, countBy, fmtDate, type Incident, MONTHS } from '../lib/data'

const top = (rows: [string, number][]) => rows.slice(0, 5).map(([k, v]) => `${k} ${v}`).join(' · ') || 'none'

/** A one-month summary (#/month/2026-12), laid out to print on paper or save as PDF. */
export default function MonthReport({ all, month }: { all: Incident[]; month: string }) {
  const list = all.filter(r => r.month === month).sort((a, b) => a.date_reported.localeCompare(b.date_reported))
  const name = /^\d{4}-\d\d$/.test(month) ? `${MONTHS[+month.slice(5) - 1] ?? ''} ${month.slice(0, 4)}` : month
  const status = new Map(countBy(list, 'status'))
  const biggest = bySize(list)[0]
  return (
    <section className="wrap stats report">
      <h1>BreachMap AU: {name} report</h1>
      <p className="lede noprint"><button type="button" className="btn" onClick={() => print()}>Print or save as PDF</button> <a href="#/stats">Stats</a> · <a href="#">Back to the map</a></p>
      <p><b>{list.length}</b> cyber incidents reported against Australian organisations: {status.get('Confirmed') ?? 0} confirmed by the organisation, {status.get('Claimed') ?? 0} only claimed by attackers, {status.get('Attempted') ?? 0} attempted.
        {biggest && <> Biggest: {biggest.organisation}, {affectedLabel(biggest)}.</>}</p>
      <p>By sector: {top(countBy(list, 'sector'))}.</p>
      <p>By state: {top(countBy(list, 'state'))}.</p>
      <p>By attack type: {top(countBy(list, 'attack_type'))}.</p>
      <div className="tablewrap">
        <table>
          <thead><tr><th scope="col">Reported</th><th scope="col">Organisation</th><th scope="col">Status</th><th scope="col">Attack type</th><th scope="col">State</th></tr></thead>
          <tbody>{list.map(r => <tr key={r.id}><td>{fmtDate(r.date_reported)}</td><th scope="row">{r.organisation}</th><td>{r.status}</td><td>{r.attack_type}</td><td>{r.state}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="when">Dates are when each incident was reported. Each incident's source is linked on https://aceasif.github.io/breachmap-au/</p>
    </section>
  )
}
