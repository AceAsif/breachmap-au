// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nextMonth, nextYear, YEARS } from '../src/lib/data.ts'

test('the timeline steps January to December, then stops', () => {
  assert.equal(nextMonth('', 2026), '2026-01')
  assert.equal(nextMonth('2026-01', 2026), '2026-02')
  assert.equal(nextMonth('2026-09', 2026), '2026-10')
  assert.equal(nextMonth('2026-12', 2026), null)
  assert.equal(nextMonth(''), `${YEARS[0]}-01`)   // the shown year by default
  let m = '', steps = 0
  for (let n = nextMonth(m); n; n = nextMonth(m)) { m = n; steps++ }
  assert.equal(steps, 12)
})

test('Play all years moves from each year to the next newer one, then stops', () => {
  const oldest = YEARS[YEARS.length - 1]
  let y: number | null = oldest, n = 0
  while (y) { n++; y = nextYear(y) }
  assert.equal(n, YEARS.length)
  assert.equal(nextYear(YEARS[0]), null)
})
