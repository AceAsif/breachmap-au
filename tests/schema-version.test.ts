// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { type Dataset, SCHEMA_VERSION, YEARS } from '../src/lib/data.ts'

test('every year file states the current schema version', () => {
  for (const y of YEARS) {
    const d = JSON.parse(readFileSync(new URL(`../public/data/incidents_${y}.json`, import.meta.url), 'utf8')) as Dataset
    assert.equal(d.schema_version, SCHEMA_VERSION, `incidents_${y}.json`)
  }
})
