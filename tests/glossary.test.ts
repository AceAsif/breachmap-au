// Run with `npm test`. Every attack type, entry method and status in the data has a plain-English entry.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import type { Dataset } from '../src/lib/data.ts'
import { ATTACK_TYPES, ENTRY_METHODS, STATUSES } from '../src/lib/glossary.ts'

const dir = new URL('../public/data/', import.meta.url)
const all = readdirSync(dir).filter(f => /^incidents_\d{4}\.json$/.test(f))
  .flatMap(f => (JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Dataset).incidents)
const has = (list: { term: string }[], v: string) => list.some(t => t.term === v)

test('every value in the data is in the glossary', () => {
  assert.ok(all.length > 0)
  for (const r of all) {
    assert.ok(has(ATTACK_TYPES, r.attack_type), `attack type: ${r.attack_type}`)
    assert.ok(has(STATUSES, r.status), `status: ${r.status}`)
    if (r.entry_method) assert.ok(has(ENTRY_METHODS, r.entry_method), `entry method: ${r.entry_method}`)
  }
})

test('no empty meanings and no duplicate terms', () => {
  for (const list of [ATTACK_TYPES, ENTRY_METHODS, STATUSES]) {
    assert.equal(new Set(list.map(t => t.term)).size, list.length)
    for (const t of list) assert.ok(t.meaning.length > 20, t.term)
  }
})
