import { useEffect } from 'react'
import { byActor, fmtDate, type Incident, safeUrl } from '../lib/data'

const decode = (s: string) => { try { return decodeURIComponent(s) } catch { return s } }

/** Hacker groups (#/groups): incidents grouped by threat actor. `focus` is a group name from the URL to open. */
export default function GroupsPage({ all, focus }: { all: Incident[]; focus: string }) {
  const groups = byActor(all)
  const named = groups.reduce((n, g) => n + g.items.length, 0)
  const open = decode(focus).toLowerCase()

  useEffect(() => {
    if (open) document.getElementById(`g-${open}`)?.scrollIntoView()
  }, [open])

  return (
    <section className="wrap groups">
      <h1>Hacker groups</h1>
      <p className="lede">
        {groups.length} named groups behind {named} of the {all.length} incidents. The other {all.length - named} have no group named in the sources.
        "(claimed)" means only the group says it was them. <a href="#">Back to the map</a>
      </p>
      {groups.map(g => (
        <details key={g.name} id={`g-${g.name.toLowerCase()}`} className="card" open={g.name.toLowerCase() === open}>
          <summary><b>{g.name}</b> <span className="when">{g.items.length} incident{g.items.length === 1 ? '' : 's'}</span></summary>
          <ul className="placelist">
            {g.items.map(r => {
              const link = safeUrl(r.source_url)
              return (
                <li key={r.id} className="grow">
                  <b>{r.organisation}</b>
                  <small>{fmtDate(r.date_reported)} · {r.status} · {r.attack_type} · {r.sector}{link && <> · <a href={link.href} target="_blank" rel="noopener noreferrer">source</a></>}</small>
                </li>
              )
            })}
          </ul>
        </details>
      ))}
    </section>
  )
}
