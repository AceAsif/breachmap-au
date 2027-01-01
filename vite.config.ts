import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import data2026 from './public/data/incidents_2026.json'
import data2027 from './public/data/incidents_2027.json'
import type { Dataset } from './src/lib/data.ts'
import { buildFeed, sectorFeedPath } from './src/lib/rss.ts'
import { sharePage } from './src/lib/share.ts'

// Every year's incidents (src/lib/data.ts YEARS), for the share pages and the feed.
const YEARS = [2027, 2026]
// Add a new year's JSON import here too.
const incidents = [data2027, data2026].flatMap(d => (d as unknown as Dataset).incidents)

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

// Writes dist/feed.xml (weekly digest) and dist/feeds/<sector>.xml (one per sector) at build time.
const rssFeed = (): Plugin => ({
  name: 'rss-feed',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'feed.xml', source: buildFeed(incidents) })
    for (const s of new Set(incidents.map(r => r.sector))) {
      this.emitFile({ type: 'asset', fileName: sectorFeedPath(s), source: buildFeed(incidents, undefined, s) })
    }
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
