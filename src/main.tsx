import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './themes/classic.css'
import './themes/cyber.css'
import './themes/terrain.css'
import App from './App'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

// Works offline after the first visit (public/sw.js). Not in `npm run dev`, where it would cache dev files.
// On the first visit the files loaded before the worker started are fetched once more through it, so it saves them.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const first = !navigator.serviceWorker.controller
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})
  if (first) navigator.serviceWorker.addEventListener('controllerchange', () => {
    for (const u of [location.href, ...performance.getEntriesByType('resource').map(e => e.name)]) {
      if (u.startsWith(location.origin)) fetch(u).catch(() => {})
    }
  }, { once: true })
}
