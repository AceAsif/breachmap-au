// Shared by the tests that compare the CSV with the JSON: read columns by name, not by position.
import { readFileSync } from 'node:fs'

const text = readFileSync(new URL('../data/incidents_2026.csv', import.meta.url), 'utf8').trim()

// Commas inside quotes are part of the value. shortcut: no line breaks inside a value, add them if the CSV ever has one.
const cells = (line: string) =>
  [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(m => m[1]?.replaceAll('""', '"') ?? m[2])

const [head, ...lines] = text.split(/\r?\n/)
export const csvColumns = cells(head)
export const csvById = new Map(lines.map(line => {
  const c = cells(line)
  if (c.length !== csvColumns.length) throw new Error(`${c[0]}: ${c.length} cells, expected ${csvColumns.length}`)
  return [c[0], Object.fromEntries(csvColumns.map((name, i) => [name, c[i]]))]
}))
