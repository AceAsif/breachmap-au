// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { DOWNLOADS } from '../src/lib/data.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('the download buttons offer the CSV and the JSON, which hold the same incidents', () => {
  assert.deepEqual(DOWNLOADS.map(d => d.file), ['incidents_2026.csv', 'incidents_2026.json'])
  const json = JSON.parse(read('public/data/incidents_2026.json')).incidents
  assert.equal(read('data/incidents_2026.csv').trim().split(/\r?\n/).length - 1, json.length)
})

test('the build copies the CSV next to the JSON', () => {
  assert.match(read('vite.config.ts'), /readFile\(`\$\{root\}\/data\/incidents_2026\.csv`/)
  assert.match(read('vite.config.ts'), /fileName: 'data\/incidents_2026\.csv'/)
})
