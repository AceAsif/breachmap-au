// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { CHANGES } from '../src/lib/changelog.ts'
import { type Dataset, YEARS } from '../src/lib/data.ts'

test('the changelog is newest first and its latest total matches the data', () => {
  const n = YEARS.reduce((t, y) => t + (JSON.parse(readFileSync(new URL(`../public/data/incidents_${y}.json`, import.meta.url), 'utf8')) as Dataset).incidents.length, 0)
  assert.equal(CHANGES[0].total, n, 'add a CHANGES entry for the new data')
  for (let i = 1; i < CHANGES.length; i++) {
    assert.ok(CHANGES[i - 1].date >= CHANGES[i].date)
    assert.equal(CHANGES[i - 1].total, CHANGES[i].total + CHANGES[i - 1].added, `entry ${i - 1}: added does not fit the totals`)
  }
})
