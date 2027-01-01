// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { DOWNLOADS, pickYear, YEARS } from '../src/lib/data.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('the download buttons offer the shown year (newest by default), and each year has a CSV and JSON with the same incidents', () => {
  assert.deepEqual(DOWNLOADS.map(d => d.file), [`incidents_${YEARS[0]}.csv`, `incidents_${YEARS[0]}.json`])
  for (const y of YEARS) {
    const json = JSON.parse(read(`public/data/incidents_${y}.json`)).incidents
    assert.equal(read(`data/incidents_${y}.csv`).trim().split(/\r?\n/).length - 1, json.length, String(y))
  }
})

test('the build copies every year CSV next to its JSON, and lists the same years as the site', () => {
  const cfg = read('vite.config.ts')
  assert.match(cfg, /readFile\(`\$\{root\}\/data\/incidents_\$\{y\}\.csv`/)
  assert.match(cfg, /fileName: `data\/incidents_\$\{y\}\.csv`/)
  assert.match(cfg, /import \{ type Dataset, YEARS \} from '\.\/src\/lib\/data\.ts'/)   // one list of years
  for (const y of YEARS) assert.ok(cfg.includes(`${y}: data${y}`), `vite.config.ts has no JSON import for ${y}`)
})

test('pickYear: ?year= picks a year with data, anything else gives the newest', () => {
  assert.equal(pickYear('?year=2026'), 2026)
  assert.equal(pickYear('?year=1999'), YEARS[0])
  assert.equal(pickYear(''), YEARS[0])
})
