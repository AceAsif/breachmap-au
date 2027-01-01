// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { claimToConfirm, type Dataset, type Incident, monthTable } from '../src/lib/data.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents

test('the month table has 12 rows that add up to every incident', () => {
  const rows = monthTable(all)
  assert.equal(rows.length, 12)
  assert.equal(rows.reduce((n, r) => n + r.total, 0), all.length)
  for (const r of rows) assert.equal(r.Confirmed + r.Claimed + r.Attempted, r.total, r.month)
  assert.equal(rows.reduce((n, r) => n + r.Confirmed, 0), all.filter(r => r.status === 'Confirmed').length)
})

test('the month table counts by month and status', () => {
  const r = (month: string, status: Incident['status']) => ({ month, status }) as Incident
  const rows = monthTable([r('2026-03', 'Claimed'), r('2026-03', 'Confirmed'), r('2026-12', 'Claimed')])
  assert.deepEqual([rows[2].total, rows[2].Claimed, rows[2].Confirmed], [2, 1, 1])
  assert.equal(rows[11].Claimed, 1)
  assert.equal(rows[0].total, 0)
})

test('claim-to-confirm averages only incidents with both dates in order', () => {
  const r = (claimed_date?: string, confirmed_date?: string) => ({ claimed_date, confirmed_date }) as Incident
  assert.deepEqual(claimToConfirm([r('2026-03-01', '2026-03-03'), r('2026-03-01', '2026-03-11'), r('2026-03-01'), r(undefined, '2026-03-05'), r('2026-03-10', '2026-03-01')]), { days: 6, n: 2 })
  assert.equal(claimToConfirm([r('2026-03-01')]), null)
})
