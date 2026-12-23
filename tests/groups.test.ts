// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { actorName, byActor, type Dataset, type Incident } from '../src/lib/data.ts'

const all = (JSON.parse(readFileSync(new URL('../public/data/incidents_2026.json', import.meta.url), 'utf8')) as Dataset).incidents

test('"(claimed)" and letter case do not split a group', () => {
  assert.equal(actorName('Qilin (claimed)'), 'Qilin')
  assert.equal(actorName('Qilin'), 'Qilin')
  const r = (id: string, threat_actor: string, date_reported = '2026-01-01') => ({ id, threat_actor, date_reported }) as Incident
  const g = byActor([r('a', 'Qilin (claimed)'), r('b', 'Qilin', '2026-02-01'), r('c', '0APT (claimed)'), r('d', '0apt'), r('e', '')])
  assert.deepEqual(g.map(x => [x.name, x.items.length]), [['0APT', 2], ['Qilin', 2]])
  assert.deepEqual(g[1].items.map(x => x.id), ['b', 'a'], 'newest first')
})

test('every incident with a group is counted exactly once', () => {
  const groups = byActor(all)
  assert.equal(groups.reduce((n, g) => n + g.items.length, 0), all.filter(r => r.threat_actor.trim()).length)
  for (let i = 1; i < groups.length; i++) assert.ok(groups[i - 1].items.length >= groups[i].items.length)
  assert.equal(groups[0].name, 'Qilin')
})
