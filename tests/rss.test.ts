// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import type { Dataset, Incident } from '../src/lib/data.ts'
import { buildFeed, sectorFeedPath, sectorSlug, weekOf } from '../src/lib/rss.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents

test('weeks start on Monday', () => {
  assert.equal(weekOf('2026-12-14'), '2026-12-14') // Monday
  assert.equal(weekOf('2026-12-20'), '2026-12-14') // Sunday
  assert.equal(weekOf('2026-12-13'), '2026-12-07')
  assert.equal(weekOf('2026-01-01'), '2025-12-29') // Thursday, week starts in 2025
})

test('the feed has at most 12 weekly items, newest first, covering their incidents', () => {
  const xml = buildFeed(all)
  const guids = [...xml.matchAll(/breachmap-au-week-(\d{4}-\d\d-\d\d)/g)].map(m => m[1])
  assert.ok(guids.length > 0 && guids.length <= 12)
  assert.deepEqual(guids, [...guids].sort().reverse())
  const newest = all.filter(r => weekOf(r.date_reported) === guids[0])
  assert.match(xml, new RegExp(`${newest.length} new incidents?</title>`))
})

test('text from the data is escaped', () => {
  const r = { organisation: 'A & B <script>', status: 'Claimed', attack_type: 'Ransomware', date_reported: '2026-12-15', summary: '"x" > y' } as Incident
  const xml = buildFeed([r])
  assert.ok(!xml.includes('<script>') && !xml.includes('A & B'))
  assert.match(xml, /A &amp;amp; B &amp;lt;script&amp;gt;/) // escaped once for HTML, once for XML
})

test('a sector feed holds only that sector and links to itself', () => {
  assert.equal(sectorSlug('Travel & hospitality'), 'travel-hospitality')
  assert.equal(sectorFeedPath('Healthcare'), 'feeds/healthcare.xml')
  const r = (organisation: string, sector: string) => ({ organisation, sector, status: 'Confirmed', attack_type: 'Ransomware', date_reported: '2026-12-15', summary: 's' }) as Incident
  const xml = buildFeed([r('ClinicCo', 'Healthcare'), r('ShopCo', 'Retail')], undefined, 'Healthcare')
  assert.match(xml, /<title>BreachMap AU: weekly digest: Healthcare<\/title>/)
  assert.match(xml, /href="https:\/\/aceasif\.github\.io\/breachmap-au\/feeds\/healthcare\.xml" rel="self"/)
  assert.ok(xml.includes('ClinicCo') && !xml.includes('ShopCo'))
})
