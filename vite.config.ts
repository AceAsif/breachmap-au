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

// GitHub Pages serves the site from /breachmap-au/
export default defineConfig({
  base: '/breachmap-au/',
  plugins: [react(), rssFeed(), sharePages()],
})
