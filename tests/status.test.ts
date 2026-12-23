// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { type Dataset, type Incident, statusSteps } from '../src/lib/data.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents
const csv = readFileSync(new URL('../data/incidents_2026.csv', import.meta.url), 'utf8').trim().split(/\r?\n/)
const FIELDS = ['claimed_date', 'confirmed_date', 'notified_date'] as const

test('the timeline lists known steps in date order and skips unknown ones', () => {
  const r = { date_reported: '2026-05-07', confirmed_date: '2026-05-06', claimed_date: '2026-04-30' } as Incident
  assert.deepEqual(statusSteps(r).map(s => s.label), ['Claimed by attackers', 'Confirmed by the organisation', 'First reported'])
  const sameDay = { date_reported: '2026-04-04', claimed_date: '2026-04-04' } as Incident
  assert.deepEqual(statusSteps(sameDay).map(s => s.label), ['Claimed by attackers', 'First reported'])
  assert.deepEqual(statusSteps({ date_reported: '2026-01-02' } as Incident), [{ label: 'First reported', date: '2026-01-02' }])
})

test('timeline dates are real 2026 dates and match the CSV', () => {
  assert.match(csv[0], /,claimed_date,confirmed_date,notified_date$/)
  const byId = new Map(csv.slice(1).map(l => [l.slice(0, l.indexOf(',')), l]))
  for (const r of all) {
    const tail = byId.get(r.id)!.split(',').slice(-3) // the three date columns never hold commas
    FIELDS.forEach((f, i) => {
      assert.equal(tail[i], r[f] ?? '', `${r.id} ${f}`)
      if (r[f]) assert.match(r[f]!, /^2026-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, `${r.id} ${f}`)
    })
  }
  assert.equal(all.filter(r => r.claimed_date).length, 10)
})
