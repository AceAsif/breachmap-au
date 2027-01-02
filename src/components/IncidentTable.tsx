import { useState } from 'react'
import { affectedLabel, affectedValue, dataUrl, DOWNLOADS, fmtDate, type Incident } from '../lib/data'

type SortKey = 'date_reported' | 'organisation' | 'state' | 'sector' | 'sub_sector' | 'attack_type' | 'affected_count'
const COLS: [SortKey, string][] = [['date_reported', 'Date'], ['organisation', 'Organisation'], ['state', 'State'], ['sector', 'Sector'], ['sub_sector', 'Sub-sector'], ['attack_type', 'Attack type'], ['affected_count', 'People affected']]
const PAGE = 25

interface Props { list: Incident[]; total: number; selectedId: string | null; onSelect: (r: Incident) => void }

export default function IncidentTable({ list, total, selectedId, onSelect }: Props) {
  const [sort, setSort] = useState<SortKey>('date_reported')
  const [dir, setDir] = useState(-1)
  const [shown, setShown] = useState(PAGE)
  const [lastList, setLastList] = useState(list)
  if (lastList !== list) { setLastList(list); setShown(PAGE) } // new filter result: back to the first page

  const sortBy = (k: SortKey) => {
    setDir(sort === k ? -dir : (k === 'date_reported' || k === 'affected_count' ? -1 : 1))
    setSort(k)
  }
  const rows = [...list].sort((a, b) => {
    const val = (r: Incident) => (sort === 'affected_count' ? affectedValue(r) : r[sort]) // text figures like "up to 14 million" sort by their number
    const x = val(a), y = val(b)
    if (x == null && y == null) return 0
    if (x == null) return 1 // blanks always last
    if (y == null) return -1
    return (x > y ? 1 : x < y ? -1 : 0) * dir
  })
  return (
    <section className="wrap" id="list">
      <h3>{list.length === total ? 'All incidents' : `${list.length} incidents match your filters`}</h3>
      <p className="downloads">
        Open data, all {total} incidents:
        {DOWNLOADS.map(d => <a key={d.file} className="btn" href={dataUrl(d.file)} download={d.file}>{d.label}</a>)}
      </p>
      <div className="tablewrap">
        <table className="stack">
          <caption className="sr-only">Incidents, newest first unless sorted. Pick an organisation to open it on the map.</caption>
          <thead><tr>
            {COLS.map(([k, label]) => (
              <th key={k} scope="col" className={k === 'affected_count' ? 'num' : undefined} aria-sort={sort === k ? (dir > 0 ? 'ascending' : 'descending') : undefined}>
                <button type="button" onClick={() => sortBy(k)}>{label}{sort === k ? (dir > 0 ? ' ▲' : ' ▼') : ''}</button>
              </th>
            ))}
          </tr></thead>
          <tbody>
            {rows.slice(0, shown).map(r => (
              <tr key={r.id} className={r.id === selectedId ? 'sel' : undefined} onClick={() => onSelect(r)}>
                <td data-l="Date">{fmtDate(r.date_reported)}</td>
                <td data-l="Organisation">
                  <button type="button" className="rowbtn" onClick={e => { e.stopPropagation(); onSelect(r) }}><b>{r.organisation}</b></button>
                  {r.status !== 'Confirmed' && <> <span className={`tag st-${r.status}`}>{r.status}</span></>}
                </td>
                <td data-l="State">{r.state}</td>
                <td data-l="Sector">{r.sector}</td>
                <td data-l="Sub-sector">{r.sub_sector}</td>
                <td data-l="Attack type">{r.attack_type}</td>
                <td data-l="People affected" className="num" title={r.affected_count == null ? r.affected_text : undefined}>{affectedLabel(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length > shown && (
          <div className="more"><button className="btn" type="button" onClick={() => setShown(shown + PAGE)}>Show more ({rows.length - shown} left)</button></div>
        )}
      </div>
    </section>
  )
}
