import { fmtDate, type Incident, incidentsFor, safeUrl } from '../lib/data'

const decode = (s: string) => { try { return decodeURIComponent(s) } catch { return s } }

/** One organisation (#/org/<name>): its incidents from every year, newest first. */
export default function OrgPage({ all, name }: { all: Incident[]; name: string }) {
  const org = decode(name)
  const hits = incidentsFor(all, [org])
  return (
    <section className="wrap groups">
      <h1>{org}</h1>
      <p className="lede">
        {hits.length
          ? `${hits.length} incident${hits.length === 1 ? '' : 's'} in our data, from every year, newest first.`
          : 'No incidents for this name in our data.'} <a href="#">Back to the map</a>
      </p>
      <ul className="placelist">
        {hits.map(r => {
          const link = safeUrl(r.source_url)
          return (
            <li key={r.id} className="grow">
              <b><a href={`?year=${r.date_reported.slice(0, 4)}#incident=${r.id}`}>{fmtDate(r.date_reported)}</a>: {r.attack_type}</b>
              <small>{r.status} · {r.affected_text || 'Affected: not stated'}{link && <> · <a href={link.href} target="_blank" rel="noopener noreferrer">source</a></>}</small>
              <p>{r.summary}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
