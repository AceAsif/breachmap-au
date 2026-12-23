// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import type { Dataset, Incident } from '../src/lib/data.ts'
import { buildFeed, weekOf } from '../src/lib/rss.ts'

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
