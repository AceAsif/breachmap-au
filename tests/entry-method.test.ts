// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { type Dataset, entryMethods, filterIncidents, NO_FILTERS } from '../src/lib/data.ts'
import { csvById, csvColumns } from './csv.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents
const ALLOWED = ['Insider', 'Misconfiguration', 'Phishing', 'Software flaw', 'Stolen logins', 'Vendor breach']

test('the filter lists only methods in use, from the allowed set', () => {
  const m = entryMethods(all)
  assert.ok(m.length > 0 && !m.includes('') && !m.includes('undefined'))
  for (const x of m) assert.ok(ALLOWED.includes(x), x)
})

test('filtering by method keeps only that method; no filter keeps everything', () => {
  const vendor = filterIncidents(all, { ...NO_FILTERS, entry: 'Vendor breach' })
  assert.ok(vendor.length > 0 && vendor.every(r => r.entry_method === 'Vendor breach'))
  assert.equal(filterIncidents(all, NO_FILTERS).length, all.length)
  assert.deepEqual(filterIncidents(all, { ...NO_FILTERS, entry: 'Stolen logins' }).map(r => r.id), ['AU26-030'])
})

test('entry_method matches the CSV column', () => {
  assert.ok(csvColumns.includes('entry_method'))
  for (const r of all) assert.equal(csvById.get(r.id)?.entry_method, r.entry_method ?? '', r.id)
})
