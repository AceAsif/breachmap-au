import { ADVICE } from '../lib/advice'
import { entryMethods, MONTHS, STATES, type Filters as F, type Incident, subSectorsOf, uniq, YEAR, monthKey } from '../lib/data'

interface Props {
  all: Incident[]
  filters: F
  shown: number
  onChange: (patch: Partial<F>) => void
  onReset: () => void
}

export default function Filters({ all, filters, shown, onChange, onReset }: Props) {
  const select = (id: string, label: string, key: keyof F, allLabel: string, opts: [string, string][], disabled = false) => (
    <label htmlFor={id}>{label}
      <select id={id} value={filters[key]} disabled={disabled} onChange={e => onChange({ [key]: e.target.value })}>
        <option value="">{allLabel}</option>
        {opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  )
  const pairs = (vals: string[]) => vals.map(v => [v, v] as [string, string])
  return (
    <div className="filters" id="map-view"><div className="wrap">
      {select('fState', 'State', 'state', 'All states', pairs(STATES))}
      {select('fSector', 'Sector', 'sector', 'All sectors', pairs(uniq(all, 'sector')))}
      {select('fSubSector', 'Sub-sector', 'subSector', filters.sector ? 'All sub-sectors' : 'Pick a sector first', pairs(subSectorsOf(all, filters.sector)), !filters.sector)}
      {select('fType', 'Attack type', 'type', 'All types', pairs(uniq(all, 'attack_type')))}
      {select('fEntry', 'How they got in', 'entry', 'Any or unknown', pairs(entryMethods(all)))}
      {select('fMonth', 'Month', 'month', `All of ${YEAR}`, MONTHS.map((m, i) => [monthKey(i), `${m} ${YEAR}`]))}
      {select('fStatus', 'Status', 'status', 'All', pairs(uniq(all, 'status')))}
      {select('fLeaked', 'Data leaked', 'leaked', 'Any', ADVICE.map(a => [a.key, a.label]))}
      <label htmlFor="fQ">Search
        <input type="search" id="fQ" placeholder="Organisation or group" value={filters.q} onChange={e => onChange({ q: e.target.value })} />
      </label>
      <button className="btn" type="button" onClick={onReset}>Clear filters</button>
      <span className="count" aria-live="polite">{shown} of {all.length} incidents</span>
    </div></div>
  )
}
