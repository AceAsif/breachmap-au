// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { type Dataset, daysSinceConfirmed, type Incident, monthTable } from '../src/lib/data.ts'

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

test('days since the last confirmed breach, per sector, fewest first', () => {
  const r = (sector: string, date_reported: string, status = 'Confirmed') => ({ sector, date_reported, status }) as Incident
  const list = [r('Health', '2026-12-01'), r('Health', '2026-12-20'), r('Health', '2026-12-30', 'Claimed'), r('Retail', '2026-12-31'), r('Mining', '2026-06-01', 'Claimed')]
  assert.deepEqual(daysSinceConfirmed(list, '2027-01-02'), [['Retail', 2], ['Health', 13]])
})
