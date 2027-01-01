import { countBy, fmtDate, type Incident, YEAR } from '../lib/data'
import { BarList } from './StatsPage'

const decode = (s: string) => { try { return decodeURIComponent(s) } catch { return s } }

/** One state's (or sector's) incidents in the shown year (#/state/NSW): counts, then the list, newest first. */
export default function SlicePage({ all, field, value }: { all: Incident[]; field: 'state' | 'sector'; value: string }) {
  const name = decode(value)
  const list = all.filter(r => r[field] === name).sort((a, b) => b.date_reported.localeCompare(a.date_reported))
  const other = field === 'state' ? 'sector' : 'state'
  return (
    <section className="wrap groups">
      <h1>{name}: {list.length} incident{list.length === 1 ? '' : 's'} in {YEAR}</h1>
      <p className="lede"><a href="#/stats">All of {YEAR} in numbers</a> · <a href="#">Back to the map</a></p>
      {list.length > 0 && (
        <div className="charts">
          <div className="card"><h3>Confirmed or only claimed</h3><BarList rows={countBy(list, 'status')} /></div>
          <div className="card"><h3>By {other}</h3><BarList rows={countBy(list, other)} /></div>
        </div>
      )}
      <ul className="placelist">
        {list.map(r => (
          <li key={r.id} className="grow">
            <b><a href={`#incident=${r.id}`}>{r.organisation}</a></b>
            <small>{fmtDate(r.date_reported)} · {r.status} · {r.attack_type} · {field === 'state' ? r.sector : r.state}</small>
          </li>
        ))}
      </ul>
    </section>
  )
}
