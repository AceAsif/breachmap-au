import { useEffect, useState } from 'react'
import { shareUrl } from '../lib/share'
import { adviceFor } from '../lib/advice'
import { actorName, bySize, fmtDate, fmtN, hasPlace, loadJSON, safeUrl, statusSteps, type Incident } from '../lib/data'

function ShareLink({ id }: { id: string }) {
  const [copied, setCopied] = useState(false)
  const url = shareUrl(id)
  const copy = () => navigator.clipboard?.writeText(url).then(() => setCopied(true), () => setCopied(false))
  return (
    <div className="share">
      <label htmlFor={`share-${id}`}>Link to this incident</label>
      <div>
        <input id={`share-${id}`} readOnly value={url} onFocus={e => e.target.select()} />
        <button type="button" className="btn" onClick={copy}>{copied ? 'Copied' : 'Copy link'}</button>
      </div>
    </div>
  )
}

type ChangeLog = Record<string, { date: string; pr: number | null; fields: string[] }[]>
let changeLog: Promise<ChangeLog> | null = null // loaded once, the first time an incident is opened

/** The merged changes to one incident (public/data/incident_changes.json, made by scripts/incident_changes.py). */
function Changes({ id }: { id: string }) {
  const [log, setLog] = useState<ChangeLog | null>(null)
  useEffect(() => {
    (changeLog ??= loadJSON<ChangeLog>('incident_changes.json').catch(() => ({}))).then(setLog)
  }, [])
  const list = log?.[id] ?? []
  if (!list.length) return null
  return (
    <details className="todo">
      <summary>Changes to this entry ({list.length})</summary>
      <ul>
        {list.map(c => (
          <li key={`${c.date}-${c.pr}`} className="when">
            {fmtDate(c.date)}{c.pr && <> (<a href={`https://github.com/AceAsif/breachmap-au/pull/${c.pr}`}>#{c.pr}</a>)</>}: {c.fields.map(f => f.replace(/_/g, ' ')).join(', ')}
          </li>
        ))}
      </ul>
    </details>
  )
}

function IncidentView({ r }: { r: Incident }) {
  const link = safeUrl(r.source_url)
  const advice = adviceFor(r)
  const where = !hasPlace(r)
    ? (r.state === 'National' ? 'Nationwide' : 'No place found')
    : `${r.place}, ${r.state}${r.location_basis === 'hq' ? ' (head office)' : ''}`
  return (
    <>
      <span className="when">Reported {fmtDate(r.date_reported)}</span>
      <h2>{r.organisation}</h2>
      <div className="tags">
        <span className={`tag st-${r.status}`}>{r.status}</span>
        <span className="tag">{r.attack_type}</span>
        <span className="tag">{r.sector}</span>
      </div>
      <p>{r.summary}</p>
      <dl>
        <dt>Where</dt><dd>{where}</dd>
        <dt>Sector</dt><dd>{r.sector}{r.sub_sector ? ` · ${r.sub_sector}` : ''}</dd>
        {r.entry_method && <><dt>How they got in</dt><dd>{r.entry_method}</dd></>}
        <dt>Affected</dt><dd>{r.affected_text || 'Not stated'}</dd>
        {r.threat_actor && <><dt>Group</dt><dd><a href={`#/groups/${encodeURIComponent(actorName(r.threat_actor))}`}>{r.threat_actor}</a></dd></>}
      </dl>
      <h3>Timeline</h3>
      <ol className="steps">
        {statusSteps(r).map(s => <li key={s.label}><span className="when">{fmtDate(s.date)}</span> {s.label}</li>)}
      </ol>
      {link
        ? <a className="src" href={link.href} target="_blank" rel="noopener noreferrer">Read the source on {link.hostname.replace(/^www\./, '')}</a>
        : <p className="when">Source: {r.source_url}</p>}
      <ShareLink key={r.id} id={r.id} />
      <Changes id={r.id} />
      {advice.length > 0 && (
        <div className="todo">
          <h3>What to do now</h3>
          <p className="when">The report mentions:</p>
          <ul>{advice.map(a => <li key={a.key}><a href={`#/help/${a.key}`}>{a.label}</a></li>)}</ul>
        </div>
      )}
    </>
  )
}

interface Props {
  list: Incident[]
  place: { name: string; items: Incident[] } | null
  selected: Incident | null
  onSelect: (id: string) => void
}

export default function DetailPanel({ list, place, selected, onSelect }: Props) {
  const item = (i: Incident, sub: string, current = false) => (
    <li key={i.id}>
      <button type="button" aria-current={current || undefined} onClick={() => onSelect(i.id)}>
        {i.organisation}<small>{sub}</small>
      </button>
    </li>
  )
  if (place) {
    const items = [...place.items].sort((a, b) => b.date_reported.localeCompare(a.date_reported))
    const r = items.find(i => i.id === selected?.id) ?? items[0]
    return (
      <aside className="detail" aria-live="polite">
        {r && <IncidentView r={r} />}
        <h3>{place.name}: {items.length} incident{items.length === 1 ? '' : 's'}</h3>
        <ul className="placelist">{items.map(i => item(i, `${fmtDate(i.date_reported)} · ${i.attack_type}`, i.id === r?.id))}</ul>
      </aside>
    )
  }
  if (selected) return <aside className="detail" aria-live="polite"><IncidentView r={selected} /></aside>
  const top = bySize(list).slice(0, 5)
  return (
    <aside className="detail" aria-live="polite">
      <p className="when">Pick a pin, a bar or a row to see the details.</p>
      <h2>Biggest breaches in this view</h2>
      {top.length
        ? <ul className="placelist">{top.map(i => item(i, `${i.affected_count != null ? `${fmtN(i.affected_count)} affected` : i.affected_text} · ${fmtDate(i.date_reported)}`))}</ul>
        : <p className="when">No incident in this view has a published number of people affected.</p>}
    </aside>
  )
}
