// Run with `npm test`. The site opens on the newest year that has incidents.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyYearFallback, YEARS } from '../src/lib/data.ts'

const newest = YEARS[0]

test('no ?year= and the newest year is empty: open the newest earlier year', () => {
  assert.equal(emptyYearFallback('', 0, newest), YEARS[1])
  assert.equal(emptyYearFallback('?ambient=1', 0, newest), YEARS[1])   // other options do not count as a choice
})

test('the newest year has incidents: stay on it', () => {
  assert.equal(emptyYearFallback('', 5, newest), null)
})

test('a ?year= chosen on purpose is kept, even when that year is empty', () => {
  assert.equal(emptyYearFallback(`?year=${newest}`, 0, newest), null)
})

test('the oldest year empty: nowhere to go, stay', () => {
  assert.equal(emptyYearFallback('', 0, YEARS[YEARS.length - 1]), null)
})
