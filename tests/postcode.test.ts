// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stateOfPostcode } from '../src/lib/data.ts'

test('postcodes map to their state', () => {
  const cases: [string, string | null][] = [['2000', 'NSW'], ['2600', 'ACT'], ['2620', 'NSW'], ['2913', 'ACT'], ['3000', 'VIC'],
    ['4000', 'QLD'], ['5000', 'SA'], ['6000', 'WA'], ['7000', 'TAS'], ['0800', 'NT'], ['0200', 'ACT'], ['8001', 'VIC'],
    ['0100', null], ['123', null], ['20000', null], ['abcd', null], ['', null]]
  for (const [pc, st] of cases) assert.equal(stateOfPostcode(pc), st, pc)
})
