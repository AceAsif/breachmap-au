import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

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
  plugins: [react(), csvDownload()],
})
