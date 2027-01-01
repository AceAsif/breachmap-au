import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sameGroup, type Incident } from '../src/lib/data.ts'

const inc = (id: string, threat_actor: string, date_reported: string) => ({ id, threat_actor, date_reported }) as Incident

test('same group ignores case and "(claimed)", skips itself, newest first, capped', () => {
  const all = [inc('a', 'Qilin', '2026-03-01'), inc('b', 'qilin (claimed)', '2026-05-01'), inc('c', 'Akira', '2026-06-01'),
    inc('d', 'Qilin', '2026-04-01'), inc('e', '', '2026-01-01')]
  assert.deepEqual(sameGroup(all, all[0]).map(r => r.id), ['b', 'd'])
  assert.deepEqual(sameGroup(all, all[0], 1).map(r => r.id), ['b'])
  assert.deepEqual(sameGroup(all, all[4]), []) // no group named: nothing
})
