import { useEffect, useState } from 'react'
import { MONTHS, nextMonth } from '../lib/data'

const STEP_MS = 1200

interface Props {
  month: string
  onMonth: (month: string) => void
}

/** A slider over the months of 2026 that can play the map one month at a time. */
export default function TimelinePlayer({ month, onMonth }: Props) {
  const [playing, setPlaying] = useState(false)
  const i = month ? +month.slice(5) : 0

  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => {
      const n = nextMonth(month)
      if (n) onMonth(n)
      else setPlaying(false)
    }, STEP_MS)
    return () => clearTimeout(t)
  }, [playing, month, onMonth])

  const play = () => {
    if (playing) return setPlaying(false)
    if (i === 0 || i === 12) onMonth('2026-01') // start from January
    setPlaying(true)
  }

  return (
    <div className="wrap player">
      <button type="button" className="btn" aria-pressed={playing} onClick={play}>{playing ? 'Pause' : 'Play 2026'}</button>
      <input
        type="range" min={0} max={12} step={1} value={i}
        aria-label="Month shown on the map" aria-valuetext={i ? `${MONTHS[i - 1]} 2026` : 'All of 2026'}
        onChange={e => { setPlaying(false); const v = +e.target.value; onMonth(v ? `2026-${String(v).padStart(2, '0')}` : '') }}
      />
      <output aria-live="polite">{i ? `${MONTHS[i - 1]} 2026` : 'All of 2026'}</output>
    </div>
  )
}
