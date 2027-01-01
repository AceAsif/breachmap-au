import { useRef, useState } from 'react'
import { fmtDate, type Incident, incidentsFor, mergePicked, parsePicked, safeUrl, YEARS } from '../lib/data'

const KEY = 'bm-my-orgs' // stays in this browser only; nothing is sent anywhere

function load() {
  try { return parsePicked(localStorage.getItem(KEY)) } catch { return [] }
}

/** "Am I affected?" (#/check): tick the organisations you use and see their incidents, from every year. */
export default function AffectedCheck({ all }: { all: Incident[] }) {
  const [picked, setPicked] = useState<string[]>(load)
  const [q, setQ] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const save = (next: string[]) => {
    setPicked(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode: keep it for this visit only */ }
  }
  const toggle = (name: string) => save(picked.includes(name) ? picked.filter(p => p !== name) : [...picked, name].sort())

  const query = q.trim().toLowerCase()
  const orgs = [...new Map(all.map(r => [r.organisation, r])).values()]
    .filter(r => !query || [r.organisation, ...(r.aliases ?? [])].some(t => t.toLowerCase().includes(query)))
    .map(r => r.organisation)
    .sort((a, b) => a.localeCompare(b))
  const hits = incidentsFor(all, picked)

  return (
    <section className="wrap check">
      <h1>Am I affected?</h1>
      <p className="lede">Tick the companies and services you use. Your list is saved in this browser only and is never sent anywhere. <a href="#">Back to the map</a></p>
      <div className="main">
        <div className="card">
          <label htmlFor="orgQ">Find an organisation
            <input type="search" id="orgQ" placeholder="e.g. Woolworths or NAB" value={q} onChange={e => setQ(e.target.value)} />
          </label>
          <ul className="orglist">
            {orgs.map(o => (
              <li key={o}><label><input type="checkbox" checked={picked.includes(o)} onChange={() => toggle(o)} /> {o}</label></li>
            ))}
            {!orgs.length && <li className="when">No organisation in our data matches "{q}".</li>}
          </ul>
          <p className="when">Only organisations on this map are listed. If yours is missing, it is not in our data (from {YEARS[YEARS.length - 1]} on). That does not prove it was never breached.</p>
        </div>
        <aside className="detail" aria-live="polite">
          <h2>{picked.length ? `${hits.length} incident${hits.length === 1 ? '' : 's'} at ${picked.length} of your organisation${picked.length === 1 ? '' : 's'}` : 'Nothing ticked yet'}</h2>
          {picked.length > 0 && <button type="button" className="btn" onClick={() => save([])}>Clear my list</button>}
          <div className="backup">
            {picked.length > 0 && <a className="btn" download="breachmap-my-list.json" href={`data:application/json,${encodeURIComponent(JSON.stringify(picked))}`}>Save my list to a file</a>}
            <button type="button" className="btn" onClick={() => fileRef.current?.click()}>Load a saved list</button>
            <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={async e => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) save(mergePicked(picked, parsePicked(await f.text())))
            }} />
          </div>
          <p className="when">Use the file to move your list to another browser or device. Loading adds its names to your list.</p>
          {hits.map(r => {
            const link = safeUrl(r.source_url)
            return (
              <article key={r.id} className="hit">
                <h3>{r.organisation}</h3>
                <span className="when">Reported {fmtDate(r.date_reported)} · <span className={`tag st-${r.status}`}>{r.status}</span></span>
                <p>{r.summary}</p>
                <p className="when">Affected: {r.affected_text || 'Not stated'}</p>
                {link && <a className="src" href={link.href} target="_blank" rel="noopener noreferrer">Read the source on {link.hostname.replace(/^www\./, '')}</a>}
              </article>
            )
          })}
        </aside>
      </div>
    </section>
  )
}
