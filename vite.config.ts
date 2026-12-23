import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import data from './public/data/incidents_2026.json'
import type { Dataset } from './src/lib/data.ts'
import { buildFeed } from './src/lib/rss.ts'
import { sharePage } from './src/lib/share.ts'

// Writes dist/i/<id>.html for every incident at build time: link-preview tags plus a redirect to the map.
const sharePages = (): Plugin => ({
  name: 'share-pages',
  apply: 'build',
  generateBundle() {
    for (const r of (data as unknown as Dataset).incidents) {
      this.emitFile({ type: 'asset', fileName: `i/${r.id}.html`, source: sharePage(r) })
    }
  },
})

// Writes dist/feed.xml (weekly digest) at build time from the incident data.
const rssFeed = (): Plugin => ({
  name: 'rss-feed',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'feed.xml', source: buildFeed((data as unknown as Dataset).incidents) })
  },
})

// The CSV lives in data/ (not public/), so copy it next to the JSON in dist/data/ for the download button.
const csvDownload = (): Plugin => {
  let root = '.'
  return {
    name: 'csv-download',
    apply: 'build',
    configResolved(c) { root = c.root },
    async generateBundle() {
      const source = await this.fs.readFile(`${root}/data/incidents_2026.csv`, { encoding: 'utf8' })
      this.emitFile({ type: 'asset', fileName: 'data/incidents_2026.csv', source })
    },
  }
}

// GitHub Pages serves the site from /breachmap-au/
export default defineConfig({
  base: '/breachmap-au/',
  plugins: [react(), rssFeed(), sharePages(), csvDownload()],
})
