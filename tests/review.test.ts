// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { drafts, parseCandidates } from '../scripts/review.js'

test('the review page reads a candidates file and makes blank drafts', () => {
  const text = JSON.stringify({ candidates: [{ id: 'a', url: 'https://x.au/1', published: '2027-01-03', suggested_sector: 'Health', suggested_sub_sector: 'Hospitals' }, { id: 5 }] })
  const c = parseCandidates(text)
  assert.equal(c.length, 1)
  const [d] = drafts(c)
  assert.equal(d.source_url, 'https://x.au/1')
  assert.equal(d.month, '2027-01')
  assert.equal(d.organisation, '')
  assert.equal(d.summary, '')
  assert.throws(() => parseCandidates('{"x":1}'))
})
