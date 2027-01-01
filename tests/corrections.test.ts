import assert from 'node:assert/strict'
import { test } from 'node:test'
import { correctionUrl, ISSUES_URL } from '../src/lib/corrections.ts'

test('the correction link opens a prefilled issue on the repo, with the id and name safely encoded', () => {
  const u = new URL(correctionUrl({ id: 'AU26-001', organisation: 'Smith & Co #1' }))
  assert.equal(`${u.origin}${u.pathname}`, ISSUES_URL)
  assert.equal(u.searchParams.get('title'), 'Correction: AU26-001 Smith & Co #1')
  assert.match(u.searchParams.get('body')!, /^Incident: AU26-001 \(Smith & Co #1\)\n/)
  assert.match(u.searchParams.get('body')!, /A public source for the fix/)
})
