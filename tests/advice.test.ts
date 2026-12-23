// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ADVICE, adviceFor } from '../src/lib/advice.ts'
import type { Dataset } from '../src/lib/data.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents
const keys = (summary: string, affected_text = '') => adviceFor({ summary, affected_text }).map(a => a.key)

test('only official help links: IDCARE, OAIC and Services Australia, over https', () => {
  for (const a of ADVICE) {
    assert.ok(a.links.length > 0, a.key)
    for (const l of a.links) assert.match(l.href, /^https:\/\/www\.(idcare\.org|oaic\.gov\.au|servicesaustralia\.gov\.au)\//, l.href)
  }
})

test('data types are read from the text', () => {
  assert.deepEqual(keys('Names, emails, encrypted passwords and school details accessed.'), ['passwords', 'contact'])
  assert.deepEqual(keys('Driver licence and Medicare numbers taken.'), ['id'])
  assert.deepEqual(keys('Patient records and X-rays published.'), ['health'])
  assert.deepEqual(keys('A healthcare provider was hit by ransomware.'), [], 'the sector name is not health data')
  assert.deepEqual(keys('About 46,700 card numbers with CVV.'), ['money'])
  assert.deepEqual(keys('DDoS took internet banking offline for a time.', 'No data affected'), [])
})

test('"no card data" and "passwords safe" do not count', () => {
  assert.deepEqual(keys('Contacts, order history and hashed passwords exposed; no card data.'), ['passwords'])
  assert.deepEqual(keys('Membership platform accessed; payment details and passwords safe.'), [])
})

test('every incident in the data can be checked without errors', () => {
  const n = all.filter(r => adviceFor(r).length).length
  assert.ok(n > 0 && n <= all.length)
})
