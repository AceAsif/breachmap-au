// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { type Dataset, filterIncidents, NO_FILTERS, subSectorsOf, uniq, updateFilters } from '../src/lib/data.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents
const csv = readFileSync(new URL('../data/incidents_2026.csv', import.meta.url), 'utf8')

test('every incident has a sub-sector, and each sector uses at most 5 besides "General"', () => {
  assert.equal(all.length, csv.trim().split('\n').length - 1) // JSON and CSV hold the same rows
  for (const r of all) assert.ok(r.sub_sector?.trim(), r.id)
  for (const s of uniq(all, 'sector')) {
    const subs = subSectorsOf(all, s).filter(x => x !== 'General')
    assert.ok(subs.length <= 5, `${s}: ${subs.join(', ')}`)
  }
})

test('the CSV has a sub_sector column right after sector', () => {
  assert.match(csv.split('\n')[0], /,sector,sub_sector,attack_type,/)
})

test('the sub-sector list only holds sub-sectors of the chosen sector', () => {
  assert.deepEqual(subSectorsOf(all, ''), [])
  const fin = subSectorsOf(all, 'Finance')
  assert.ok(fin.includes('Banking') && fin.includes('Insurance'))
  assert.ok(!fin.includes('Hospitals'))
  const health = subSectorsOf(all, 'Healthcare')
  assert.ok(health.includes('Hospitals') && !health.includes('Banking'))
})

test('filtering by sub-sector keeps only that sub-sector', () => {
  const banks = filterIncidents(all, { ...NO_FILTERS, sector: 'Finance', subSector: 'Banking' })
  assert.ok(banks.length > 0)
  assert.ok(banks.every(r => r.sector === 'Finance' && r.sub_sector === 'Banking'))
  assert.ok(banks.some(r => r.id === 'AU26-144'), 'National Australia Bank')
  const finance = filterIncidents(all, { ...NO_FILTERS, sector: 'Finance' })
  assert.ok(finance.length > banks.length)
})

test('changing the sector resets the sub-sector', () => {
  const f = { ...NO_FILTERS, sector: 'Finance', subSector: 'Banking' }
  assert.equal(updateFilters(f, { sector: 'Healthcare' }).subSector, '')
  assert.equal(updateFilters(f, { sector: '' }).subSector, '')
  assert.equal(updateFilters(f, { sector: 'Finance' }).subSector, 'Banking', 'same sector keeps it')
  assert.equal(updateFilters(f, { state: 'NSW' }).subSector, 'Banking', 'other filters keep it')
  assert.equal(updateFilters(f, { subSector: 'Insurance' }).subSector, 'Insurance')
})
