// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Incident } from '../src/lib/data.ts'
import { latestMonth, monthCard } from '../src/lib/monthImage.ts'

test('the monthly picture counts only that month', () => {
  const r = (month: string, status: string, sector: string) => ({ month, status, sector }) as Incident
  const list = [r('2026-11', 'Confirmed', 'Retail'), r('2026-12', 'Confirmed', 'Health'), r('2026-12', 'Claimed', 'Health'), r('2026-12', 'Attempted', 'Retail')]
  assert.equal(latestMonth(list), '2026-12')
  assert.equal(latestMonth([]), '')
  const c = monthCard(list, '2026-12')
  assert.equal(c.title, 'December 2026')
  assert.equal(c.big, '3')
  assert.equal(c.lines[1], '1 confirmed · 2 only claimed or attempted')
  assert.equal(c.lines[2], 'Most hit: Health (2), Retail (1)')
})
