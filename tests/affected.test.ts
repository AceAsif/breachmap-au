import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { affectedLabel, bySize, type Dataset, parseAffected } from '../src/lib/data.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents

test('parseAffected reads counts written in words', () => {
  const cases: [string, number, string][] = [
    ['up to 14 million customers', 14e6, 'up to 14 million'],
    ['14m', 14e6, '14m'],
    ['about 2.5 million', 2.5e6, 'about 2.5 million'],
    ['14,000,000', 14e6, '14,000,000'],
    ['more than 1 million students, staff and parents', 1e6, 'more than 1 million'],
    ['about 5 million customers and more than 335,000 staff', 5e6, 'about 5 million'], // largest figure wins
    ['Under 0.5% of members (about 20,000-28,000)', 28000, '28,000'], // percentage skipped
    ['hacker claims 2 million customers (unverified)', 2e6, '2 million'],
  ]
  for (const [text, value, label] of cases) assert.deepEqual(parseAffected(text), { value, label }, text)
})

test('parseAffected skips numbers that are not people', () => {
  for (const text of ['Not stated', '920 GB claimed', 'Over 1 TB claimed', 'Customers 5 Oct to 16 Nov', 'Historic patient data 1999 to 2026',
    'Patients across about 21 GP clinics', 'More than 5,600 restricted documents', 'About 15,000 files (claimed)', 'Over a million lines claimed'])
    assert.equal(parseAffected(text), null, text)
})

test('biggest breach is Woolworths, ranked by its "up to 14 million" text', () => {
  const top = bySize(all)[0]
  assert.equal(top.id, 'AU26-133')
  assert.equal(top.affected_count, null)
  assert.equal(affectedLabel(top), 'up to 14 million')
})
