import { useEffect, useState } from 'react'
import { MONTHS, nextMonth, YEAR, monthKey } from '../lib/data'

const STEP_MS = 1200

interface Props {
  month: string
  onMonth: (month: string) => void
}

/** A slider over the months of the shown year that can play the map one month at a time. */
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
    if (i === 0 || i === 12) onMonth(monthKey(0)) // start from January
    setPlaying(true)
  }

  return (
    <div className="wrap player">
      <button type="button" className="btn" aria-pressed={playing} onClick={play}>{playing ? 'Pause' : `Play ${YEAR}`}</button>
      <input
        type="range" min={0} max={12} step={1} value={i}
        aria-label="Month shown on the map" aria-valuetext={i ? `${MONTHS[i - 1]} ${YEAR}` : `All of ${YEAR}`}
        onChange={e => { setPlaying(false); const v = +e.target.value; onMonth(v ? monthKey(v - 1) : '') }}
      />
      <output aria-live="polite">{i ? `${MONTHS[i - 1]} ${YEAR}` : `All of ${YEAR}`}</output>
    </div>
  )
}
