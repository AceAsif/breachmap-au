import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import data from './public/data/incidents_2026.json'
import type { Dataset } from './src/lib/data.ts'
import { buildFeed } from './src/lib/rss.ts'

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
  plugins: [react(), rssFeed()],
})
