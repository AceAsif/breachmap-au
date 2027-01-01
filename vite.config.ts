import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import data2026 from './public/data/incidents_2026.json'
import data2027 from './public/data/incidents_2027.json'
import { type Dataset, YEARS } from './src/lib/data.ts'
import { buildFeed } from './src/lib/rss.ts'
import { sharePage } from './src/lib/share.ts'

// Each year's JSON, by year. A new year in YEARS (src/lib/data.ts, the one list) needs its import here:
// the build stops with a clear message until it has one, so no year is left out of share pages or the feed.
const DATA: Record<number, unknown> = { 2027: data2027, 2026: data2026 }
const missing = YEARS.filter(y => !(y in DATA))
if (missing.length) throw new Error(`vite.config.ts: add the JSON import for ${missing.join(', ')} to DATA`)
const incidents = YEARS.flatMap(y => (DATA[y] as Dataset).incidents)

// Writes dist/i/<id>.html for every incident at build time: link-preview tags plus a redirect to the map.
const sharePages = (): Plugin => ({
  name: 'share-pages',
  apply: 'build',
  generateBundle() {
    for (const r of incidents) {
      this.emitFile({ type: 'asset', fileName: `i/${r.id}.html`, source: sharePage(r) })
    }
  },
})

// Writes dist/feed.xml (weekly digest) at build time from the incident data.
const rssFeed = (): Plugin => ({
  name: 'rss-feed',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'feed.xml', source: buildFeed(incidents) })
  },
})

// The CSVs live in data/ (not public/), so copy them next to the JSON in dist/data/ for the download button.
const csvDownload = (): Plugin => {
  let root = '.'
  return {
    name: 'csv-download',
    apply: 'build',
    configResolved(c) { root = c.root },
    async generateBundle() {
      for (const y of YEARS) {
        const source = await this.fs.readFile(`${root}/data/incidents_${y}.csv`, { encoding: 'utf8' })
        this.emitFile({ type: 'asset', fileName: `data/incidents_${y}.csv`, source })
      }
    },
  }
}

// GitHub Pages serves the site from /breachmap-au/
export default defineConfig({
  base: '/breachmap-au/',
  plugins: [react(), rssFeed(), sharePages(), csvDownload()],
})
