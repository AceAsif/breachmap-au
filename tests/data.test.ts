import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { type Dataset, hasPlace } from '../src/lib/data.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents

test('nationwide incidents have no coordinates, so they go in the box and not on a pin', () => {
  assert.deepEqual(all.filter(r => r.state === 'National' && hasPlace(r)).map(r => r.id), [])
})

test('every incident is from 2026: the month chart and headline cannot show another year yet', () => {
  assert.deepEqual(all.filter(r => !r.date_reported.startsWith('2026-') || r.month !== r.date_reported.slice(0, 7)).map(r => r.id), [])
})
