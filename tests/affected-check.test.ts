// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { type Dataset, incidentsFor, mergePicked, parsePicked } from '../src/lib/data.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents

test('picked organisations return only their incidents, newest first', () => {
  const hits = incidentsFor(all, ['Woolworths', 'National Australia Bank'])
  assert.ok(hits.length >= 2)
  assert.ok(hits.every(r => r.organisation === 'Woolworths' || r.organisation === 'National Australia Bank'))
  for (let i = 1; i < hits.length; i++) assert.ok(hits[i - 1].date_reported >= hits[i].date_reported)
  assert.deepEqual(incidentsFor(all, []), [])
  assert.deepEqual(incidentsFor(all, ['Not A Real Company Pty Ltd']), [])
})

test('a broken or tampered saved list reads as empty', () => {
  assert.deepEqual(parsePicked(null), [])
  assert.deepEqual(parsePicked('not json'), [])
  assert.deepEqual(parsePicked('{"a":1}'), [])
  assert.deepEqual(parsePicked('["Woolworths",3,null]'), ['Woolworths'])
})

test('loading a saved list adds its names without repeats', () => {
  assert.deepEqual(mergePicked(['Optus', 'Medibank'], parsePicked('["Qantas","Optus",3]')), ['Medibank', 'Optus', 'Qantas'])
  assert.deepEqual(mergePicked(['Optus'], parsePicked('not json')), ['Optus'])
})
