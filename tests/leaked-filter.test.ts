import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ADVICE } from '../src/lib/advice.ts'
import { type Dataset, filterIncidents, type Incident, NO_FILTERS } from '../src/lib/data.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents
const row = (id: string, summary: string) => ({ ...all[0], id, summary, affected_text: '' }) as Incident

test('leaked filter: keeps incidents whose text names that data, and skips "no card data"', () => {
  const rows = [row('lic', 'Driver licence numbers and names taken.'), row('card', 'Card details exposed.'),
    row('safe', 'Names accessed. No card data was taken.')]
  assert.deepEqual(filterIncidents(rows, { ...NO_FILTERS, leaked: 'id' }).map(r => r.id), ['lic'])
  assert.deepEqual(filterIncidents(rows, { ...NO_FILTERS, leaked: 'money' }).map(r => r.id), ['card'])
  assert.equal(filterIncidents(rows, NO_FILTERS).length, 3)
})

test('every kind in the filter finds at least one real 2026 incident', () => {
  for (const a of ADVICE) assert.ok(filterIncidents(all, { ...NO_FILTERS, leaked: a.key }).length > 0, a.key)
})
