// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import type { Dataset, Incident } from '../src/lib/data.ts'
import { incidentFromHash, jsonLd, sharePage, shareUrl } from '../src/lib/share.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents

test('share URLs and hashes round-trip the incident id', () => {
  assert.equal(shareUrl('AU26-001'), 'https://aceasif.github.io/breachmap-au/i/AU26-001.html')
  assert.equal(incidentFromHash('#incident=AU26-001'), 'AU26-001')
  assert.equal(incidentFromHash('#/stats'), null)
  assert.equal(incidentFromHash('#incident=<script>'), null)
})

test('each share page has preview tags and redirects to the map', () => {
  const r = all.find(x => x.id === 'AU26-144')!
  const html = sharePage(r)
  for (const tag of ['og:title', 'og:description', 'og:url', 'og:type', 'twitter:card']) assert.match(html, new RegExp(`"${tag}"`))
  assert.match(html, /<link rel="canonical" href="https:\/\/aceasif\.github\.io\/breachmap-au\/i\/AU26-144\.html">/)
  assert.match(html, /url=\.\.\/\?year=2026#incident=AU26-144"/)   // opens the incident's own year
  assert.ok(html.includes(r.organisation))
})

test('text from the data is escaped', () => {
  const html = sharePage({ id: 'X-1', organisation: 'A & "B" <i>', status: 'Claimed', date_reported: '2026-12-15', summary: '</title><script>x</script>' } as Incident)
  assert.ok(!html.includes('<i>') && !html.includes('</title><script>'))
  assert.match(html, /A &amp; &quot;B&quot; &lt;i&gt;/)
})

test('incident ids are safe to use as file names', () => {
  for (const r of all) assert.match(r.id, /^[A-Za-z0-9-]+$/, r.id)
})

test('share pages carry schema.org data that text cannot break out of', () => {
  const r = { id: 'X-2', organisation: 'Bad </script><b>', status: 'Confirmed', date_reported: '2026-03-04', summary: 's', source_url: 'javascript:alert(1)' } as Incident
  const html = sharePage(r)
  const ld = /<script type="application\/ld\+json">(.*)<\/script>/.exec(html)![1]
  assert.ok(!ld.includes('<'))
  const d = JSON.parse(ld)
  assert.equal(d['@type'], 'Article')
  assert.equal(d.about.name, 'Bad </script><b>')
  assert.equal(d.url, shareUrl('X-2'))
  assert.equal(d.isBasedOn, undefined, 'only http(s) sources')
  assert.equal(JSON.parse(jsonLd(all[0])).isBasedOn, all[0].source_url)
})
