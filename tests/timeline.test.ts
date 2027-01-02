// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nextMonth, prevMonth, shortcut, YEARS } from '../src/lib/data.ts'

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

test('keyboard shortcuts skip typing and modifier keys; , steps back to the whole year', () => {
  const k = (key: string, tagName = 'BODY', ctrlKey = false) => shortcut({ key, ctrlKey, metaKey: false, altKey: false, target: { tagName } as unknown as EventTarget })
  assert.equal(k('/'), 'search')
  assert.equal(k('p'), 'play')
  assert.equal(k('p', 'INPUT'), null)
  assert.equal(k('c', 'BODY', true), null)
  assert.equal(k('x'), null)
  assert.equal(prevMonth('2026-03', 2026), '2026-02')
  assert.equal(prevMonth('2026-01', 2026), '')
  assert.equal(prevMonth('', 2026), '')
})
