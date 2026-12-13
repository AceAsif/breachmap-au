// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { type Dataset, filterIncidents, NO_FILTERS } from '../src/lib/data.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents
const search = (q: string) => filterIncidents(all, { ...NO_FILTERS, q }).map(r => r.id)

test('"nab" finds National Australia Bank (AU26-144) by its alias, in any case', () => {
  for (const q of ['nab', 'NAB', 'Nab']) assert.ok(search(q).includes('AU26-144'), q)
})

test('organisation name search still works', () => {
  assert.ok(search('national australia bank').includes('AU26-144'))
})
