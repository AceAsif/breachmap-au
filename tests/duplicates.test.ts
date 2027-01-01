// Data check: the same incident must not be added twice (for example once from a news
// article and again from the OAIC list). Shared source URLs are fine: one news round-up
// often covers several incidents.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { type Dataset, type Incident } from '../src/lib/data.ts'

const dir = new URL('../public/data/', import.meta.url)
const all: Incident[] = readdirSync(dir).filter(f => /^incidents_\d{4}\.json$/.test(f))
  .flatMap(f => (JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Dataset).incidents)

/** "Qantas Airways Ltd" and "qantas airways" are the same name. */
const sameName = (s: string) =>
  s.toLowerCase().replace(/\b(pty|ltd|limited|inc|group|the|australia)\b/g, '').replace(/[^a-z0-9]/g, '')
const dayOf = (d: string) => Date.parse(d) / 86400000

/** Pairs of ids that look like one incident: the same organisation name reported within `days`
 *  days. Aliases are not compared: brands of one owner (Kmart and Officeworks, both Wesfarmers)
 *  and "X (via supplier)" rows are separate incidents. */
function likelyDuplicates(rows: Pick<Incident, 'id' | 'organisation' | 'date_reported'>[], days = 30): string[][] {
  const out: string[][] = []
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i], b = rows[j]
      if (sameName(a.organisation) === sameName(b.organisation) && Math.abs(dayOf(a.date_reported) - dayOf(b.date_reported)) <= days) out.push([a.id, b.id])
    }
  }
  return out
}

test('no id is used twice, in any year', () => {
  const seen = new Set<string>()
  assert.deepEqual(all.map(r => r.id).filter(id => seen.has(id) || !seen.add(id)), [])
})

test('no organisation is reported twice within 30 days (add a note and merge them instead)', () => {
  assert.deepEqual(likelyDuplicates(all), [])
})

test('the check itself: finds a renamed copy; ignores a brand of the same owner and a later incident', () => {
  const rows = [
    { id: 'A', organisation: 'Qantas Airways Ltd', date_reported: '2026-07-02' },
    { id: 'B', organisation: 'qantas airways', date_reported: '2026-07-20' },
    { id: 'C', organisation: 'Jetstar', date_reported: '2026-07-05' },
    { id: 'D', organisation: 'Qantas Airways', date_reported: '2026-12-01' },
  ]
  assert.deepEqual(likelyDuplicates(rows), [['A', 'B']])
})
