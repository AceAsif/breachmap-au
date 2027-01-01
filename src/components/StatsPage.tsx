import { countBy, daysSinceConfirmed, type Incident, monthTable, YEAR } from '../lib/data'

function BarList({ rows }: { rows: [string, number][] }) {
  const max = rows[0]?.[1] ?? 1
  return (
    <>
      {rows.map(([k, v]) => (
        <div key={k} className="hb"><span>{k}</span><span className="t" style={{ width: `${(v / max) * 100}%` }} /><span className="v">{v}</span></div>
      ))}
    </>
  )
}

/** Totals for the whole year, on their own page (#/stats). */
export default function StatsPage({ all, every }: { all: Incident[]; every: Incident[] | null }) {
  const today = new Date().toISOString().slice(0, 10)
  const months = monthTable(all)
  const pct = (n: number) => `${Math.round((n / all.length) * 100)}%`
  const status = countBy(all, 'status')
  return (
    <section className="wrap stats">
      <h1>{YEAR} in numbers</h1>
      <p className="lede">All {all.length} incidents, counted by month, sector, state and status. <a href="#">Back to the map</a></p>
      <div className="charts">
        <div className="card"><h3>Confirmed or only claimed</h3>
          <BarList rows={status} />
          <p className="when">{status.map(([k, v]) => `${k} ${pct(v)}`).join(' · ')}. "Claimed" means only the attackers say it happened.</p>
        </div>
        <div className="card"><h3>By sector</h3><BarList rows={countBy(all, 'sector')} /></div>
        <div className="card"><h3>By state</h3><BarList rows={countBy(all, 'state')} /></div>
        <div className="card"><h3>Days since the last confirmed breach</h3>
          {every
            ? <table><tbody>{daysSinceConfirmed(every, today).map(([s, d]) => <tr key={s}><th scope="row">{s}</th><td className="num">{d} day{d === 1 ? '' : 's'}</td></tr>)}</tbody></table>
            : <p className="when">Loading every year…</p>}
          <p className="when">From today, by report date, over every year of data. Only incidents the organisation confirmed count.</p>
        </div>
      </div>
      <div className="tablewrap">
        <table>
          <caption className="when">Incidents per month</caption>
          <thead><tr><th scope="col">Month</th><th scope="col" className="num">Incidents</th><th scope="col" className="num">Confirmed</th><th scope="col" className="num">Claimed</th><th scope="col" className="num">Attempted</th></tr></thead>
          <tbody>
            {months.map(m => (
              <tr key={m.month}><th scope="row">{m.name} {YEAR}</th><td className="num">{m.total}</td><td className="num">{m.Confirmed}</td><td className="num">{m.Claimed}</td><td className="num">{m.Attempted}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
