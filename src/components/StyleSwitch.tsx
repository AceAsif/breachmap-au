import { useEffect, useState } from 'react'

export const LOOKS = [
  { id: 'cyber', label: 'Cyber' },
  { id: 'terrain', label: 'Terrain' },
  { id: 'classic', label: 'Classic' },
  { id: 'colourblind', label: 'Colour-blind' },
] as const
export type Look = (typeof LOOKS)[number]['id']

// Change this to set the style new visitors see.
export const DEFAULT_LOOK: Look = 'cyber'
const KEY = 'bm-look'

function savedLook(): Look {
  try {
    const s = localStorage.getItem(KEY)
    if (LOOKS.some(l => l.id === s)) return s as Look
  } catch { /* storage blocked */ }
  return DEFAULT_LOOK
}

export default function StyleSwitch() {
  const [look, setLook] = useState<Look>(savedLook)
  useEffect(() => {
    document.documentElement.dataset.look = look
    try { localStorage.setItem(KEY, look) } catch { /* storage blocked */ }
  }, [look])
  return (
    <div className="looks" role="group" aria-label="Map style">
      {LOOKS.map(l => (
        <button key={l.id} type="button" aria-pressed={look === l.id} onClick={() => setLook(l.id)}>{l.label}</button>
      ))}
    </div>
  )
}
