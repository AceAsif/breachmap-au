import { countBy, type Incident, monthTable, MONTHS, YEARS } from '../lib/data'

/** Year vs year (#/compare): every year side by side, by month and by sector. `all` holds every year. */
export default function ComparePage({ all }: { all: Incident[] }) {
  const byYear = YEARS.map(y => ({ y, list: all.filter(r => r.date_reported.startsWith(`${y}-`)) }))
  const months = byYear.map(({ y, list }) => monthTable(list, y))
  const sectors = [...new Set(all.map(r => r.sector))].sort()
  const sectorCounts = byYear.map(({ list }) => new Map(countBy(list, 'sector')))
  const head = <tr><th scope="col" />{YEARS.map(y => <th key={y} scope="col" className="num">{y}</th>)}</tr>
  return (
    <section className="wrap stats">
      <h1>Year vs year</h1>
      <p className="lede">Incidents reported each year, side by side. A year still under way is only counted so far. <a href="#/stats">Stats</a> · <a href="#">Back to the map</a></p>
      <div className="tablewrap">
        <table>
          <caption className="when">By month</caption>
          <thead>{head}</thead>
          <tbody>
            {MONTHS.map((m, i) => <tr key={m}><th scope="row">{m}</th>{months.map((t, j) => <td key={YEARS[j]} className="num">{t[i].total}</td>)}</tr>)}
            <tr><th scope="row">Total</th>{byYear.map(({ y, list }) => <td key={y} className="num"><b>{list.length}</b></td>)}</tr>
          </tbody>
        </table>
      </div>
      <div className="tablewrap">
        <table>
          <caption className="when">By sector</caption>
          <thead>{head}</thead>
          <tbody>
            {sectors.map(s => <tr key={s}><th scope="row">{s}</th>{sectorCounts.map((c, j) => <td key={YEARS[j]} className="num">{c.get(s) ?? 0}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
    </section>
  )
}
