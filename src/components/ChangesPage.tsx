import { CHANGES } from '../lib/changelog'
import { fmtDate } from '../lib/data'

const REPO = 'https://github.com/AceAsif/breachmap-au/pull/'

/** Data changelog (#/changes): what changed in the incident data, release by release. */
export default function ChangesPage() {
  return (
    <section className="wrap stats">
      <h1>Data changes</h1>
      <p className="lede">Every change to the incident data, newest first. <a href="#">Back to the map</a></p>
      <div className="tablewrap">
        <table>
          <thead><tr><th scope="col">Date</th><th scope="col">Change</th><th scope="col" className="num">Added</th><th scope="col" className="num">Changed</th><th scope="col" className="num">Incidents after</th></tr></thead>
          <tbody>
            {CHANGES.map(c => (
              <tr key={`${c.date}-${c.pr}`}>
                <th scope="row">{fmtDate(c.date)}</th>
                <td>{c.what}{c.pr && <> (<a href={`${REPO}${c.pr}`}>#{c.pr}</a>)</>}</td>
                <td className="num">{c.added}</td><td className="num">{c.changed}</td><td className="num">{c.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
