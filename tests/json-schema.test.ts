// Run with `npm test` (Node's built-in runner; Node 22.18+ runs TypeScript directly).
// Checks every year file against public/data/incidents.schema.json. No schema package: this small checker
// knows only the keywords that schema uses, and fails on any other so the two cannot drift apart.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { YEARS } from '../src/lib/data.ts'

type Schema = Record<string, any>
const read = (f: string) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'))
const schema: Schema = read('incidents.schema.json')
const KNOWN = new Set(['$schema', '$id', 'title', 'type', 'required', 'properties', 'additionalProperties', 'items', 'enum', 'pattern', 'minLength'])

const typeOf = (v: unknown) => v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v

/** The problems with `v` against schema `s`, as "path: message" lines. */
function check(v: any, s: Schema, at = '$'): string[] {
  for (const k of Object.keys(s)) if (!KNOWN.has(k)) throw new Error(`checker does not know "${k}" (${at})`)
  const out: string[] = []
  if (s.type) {
    const ok = [s.type].flat().some((t: string) => t === typeOf(v) || (t === 'number' && typeOf(v) === 'integer'))
    if (!ok) return [`${at}: should be ${[s.type].flat().join(' or ')}`]
  }
  if (s.enum && !s.enum.includes(v)) out.push(`${at}: "${v}" is not one of ${s.enum.join(', ')}`)
  if (s.pattern && typeof v === 'string' && !new RegExp(s.pattern).test(v)) out.push(`${at}: "${v}" does not match ${s.pattern}`)
  if (s.minLength && typeof v === 'string' && v.length < s.minLength) out.push(`${at}: is empty`)
  if (s.items && Array.isArray(v)) v.forEach((x, i) => out.push(...check(x, s.items, `${at}[${i}]${x?.id ? ` (${x.id})` : ''}`)))
  if (typeOf(v) === 'object') {
    for (const k of s.required ?? []) if (!(k in v)) out.push(`${at}: missing "${k}"`)
    for (const [k, x] of Object.entries(v)) {
      if (s.properties?.[k]) out.push(...check(x, s.properties[k], `${at}.${k}`))
      else if (s.additionalProperties === false) out.push(`${at}: unknown field "${k}"`)
    }
  }
  return out
}

test('every year file matches the published schema', () => {
  for (const y of YEARS) assert.deepEqual(check(read(`incidents_${y}.json`), schema), [], `incidents_${y}.json`)
})

test('the checker catches the usual mistakes', () => {
  const good = read('incidents_2026.json').incidents[0]
  const bad = { ...good, status: 'Maybe', lat: '1', source_url: 'javascript:x', typo_field: 1 }
  delete bad.summary
  const problems = check({ title: '', coverage: '', compiled: '2026-01-01', notes: [], incidents: [bad] }, schema).join('\n')
  for (const m of ['status', 'lat', 'source_url', 'typo_field', 'missing "summary"']) assert.match(problems, new RegExp(m))
})
