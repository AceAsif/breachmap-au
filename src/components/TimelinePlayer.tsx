import { useEffect, useState } from 'react'
import { loadIncidents, MONTHS, monthKey, nextMonth, nextYear, YEAR, YEARS } from '../lib/data'

const STEP_MS = 1200
// ?play=all: the "Play all years" run, which moves on to the next year after December.
const PLAY_ALL = typeof location !== 'undefined' && new URLSearchParams(location.search).get('play') === 'all'

interface Props {
  month: string
  onMonth: (month: string) => void
}

/** A slider over the months of the shown year that can play the map one month at a time. */
export default function TimelinePlayer({ month, onMonth }: Props) {
  const [playing, setPlaying] = useState(PLAY_ALL)
  const i = month ? +month.slice(5) : 0

  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => {
      const n = nextMonth(month)
      const ny = nextYear(YEAR)
      if (n) onMonth(n)
      else if (PLAY_ALL && ny) loadIncidents(ny).then(d => d.incidents.length ? location.assign(`?year=${ny}&play=all`) : setPlaying(false), () => setPlaying(false))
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
      {YEARS.length > 1 && <button type="button" className="btn" onClick={() => location.assign(`?year=${YEARS[YEARS.length - 1]}&play=all`)}>Play all years</button>}
      <input
        type="range" min={0} max={12} step={1} value={i}
        aria-label="Month shown on the map" aria-valuetext={i ? `${MONTHS[i - 1]} ${YEAR}` : `All of ${YEAR}`}
        onChange={e => { setPlaying(false); const v = +e.target.value; onMonth(v ? monthKey(v - 1) : '') }}
      />
      <output aria-live="polite">{i ? `${MONTHS[i - 1]} ${YEAR}` : `All of ${YEAR}`}</output>
    </div>
  )
}
