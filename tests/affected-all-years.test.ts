// Run with `npm test`. "Am I affected?" must search every year, not only the year on screen.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { incidentsFor, loadAllIncidents, YEARS } from '../src/lib/data.ts'

test('loadAllIncidents reads every year file and joins them', async () => {
  const asked: string[] = []
  globalThis.fetch = (async (url: string) => {
    asked.push(url)
    const file = url.split('/').pop()!
    return { ok: true, json: async () => JSON.parse(readFileSync(new URL(`../public/data/${file}`, import.meta.url), 'utf8')) }
  }) as unknown as typeof fetch
  const all = await loadAllIncidents()
  assert.deepEqual(asked.map(u => u.split('/').pop()), YEARS.map(y => `incidents_${y}.json`))
  const counts = YEARS.map(y => JSON.parse(readFileSync(new URL(`../public/data/incidents_${y}.json`, import.meta.url), 'utf8')).incidents.length)
  assert.equal(all.length, counts.reduce((a, b) => a + b, 0))
  // A 2026 organisation is found even though the newest year is shown by default.
  const org = all.find(r => r.date_reported.startsWith('2026'))!.organisation
  assert.ok(incidentsFor(all, [org]).length > 0)
})

test('a failed year file is an error, not a silent "not affected"', async () => {
  globalThis.fetch = (async () => ({ ok: false, status: 404 })) as unknown as typeof fetch
  await assert.rejects(loadAllIncidents(), /Could not load incidents_/)
})
