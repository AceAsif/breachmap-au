import { countBy, MONTHS, type Filters, type Incident } from '../lib/data'

interface Props {
  list: Incident[]
  /** Incidents matching every filter except month, so the month chart still shows all 12 bars. */
  monthBase: Incident[]
  filters: Filters
  onToggle: (key: 'month' | 'type' | 'sector', value: string) => void
}

function Bars({ list, field, fkey, active, onToggle }: { list: Incident[]; field: keyof Incident; fkey: 'type' | 'sector'; active: string; onToggle: Props['onToggle'] }) {
  const rows = countBy(list, field).slice(0, 7)
  const max = rows[0]?.[1] ?? 1
  return (
    <>
      {rows.map(([k, v]) => (
        <button key={k} type="button" className={`hb${active === k ? ' on' : ''}`} aria-pressed={active === k} onClick={() => onToggle(fkey, k)}>
          <span>{k}</span><span className="t" style={{ width: `${(v / max) * 100}%` }} /><span className="v">{v}</span>
        </button>
      ))}
    </>
  )
}

export default function Charts({ list, monthBase, filters, onToggle }: Props) {
  const months = Array(12).fill(0) as number[]
  for (const r of monthBase) months[+r.month.slice(5) - 1]++
  const mx = Math.max(...months, 1)
  return (
    <section className="wrap" id="trends">
      <div className="charts">
        <div className="card"><h3>Incidents by month</h3>
          <div className="months">
            {months.map((v, i) => {
              const m = `2026-${String(i + 1).padStart(2, '0')}`
              const on = filters.month === m
              return (
                <button key={m} type="button" className={`mbar${on ? ' on' : ''}`} aria-label={`${MONTHS[i]}: ${v} incidents`} aria-pressed={on} onClick={() => onToggle('month', m)}>
                  <span className="n">{v}</span><span className="b" style={{ height: `${(v / mx) * 120}px` }} /><span className="m">{MONTHS[i][0]}</span>
                </button>
              )
            })}
          </div>
        </div>
        <div className="card"><h3>Most common attack types</h3><Bars list={list} field="attack_type" fkey="type" active={filters.type} onToggle={onToggle} /></div>
        <div className="card"><h3>Most hit sectors</h3><Bars list={list} field="sector" fkey="sector" active={filters.sector} onToggle={onToggle} /></div>
      </div>
    </section>
  )
}
