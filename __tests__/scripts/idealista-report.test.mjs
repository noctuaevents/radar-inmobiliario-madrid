import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseIdealistaReport, findIdealistaFile } from '../../scripts/sources/idealista-report.mjs'

const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), 'fixtures')

describe('parseIdealistaReport', () => {
  const csv   = readFileSync(join(FIXTURES, 'idealista-2026-Q1.csv'), 'utf8')
  const url   = 'data/_sources/idealista-2026-Q1.csv'
  const fecha = '2026-05-19'

  it('returns a Map with 21 entries', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    expect(result).toBeInstanceOf(Map)
    expect(result.size).toBe(21)
  })

  it('parses precioMedio as integer', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    expect(result.get('centro').precioMedio).toBe(8050)
    expect(result.get('latina').precioMedio).toBe(3600)
  })

  it('parses variacionAnual as float (comma as decimal separator)', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    expect(result.get('centro').variacionAnual).toBeCloseTo(7.2)
    expect(result.get('villaverde').variacionAnual).toBeCloseTo(16.2)
  })

  it('parses variacionQuinquenal as float', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    expect(result.get('centro').variacionQuinquenal).toBeCloseTo(35.2)
    expect(result.get('barajas').variacionQuinquenal).toBeCloseTo(27.3)
  })

  it('skips non-district rows like "Madrid Capital"', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    expect(result.has('madrid-capital')).toBe(false)
    expect(result.has('madrid')).toBe(false)
  })

  it('includes a fuente entry per numeric field', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    const campos = result.get('centro').fuentes.map((f) => f.campo)
    expect(campos).toContain('precioMedio')
    expect(campos).toContain('variacionAnual')
    expect(campos).toContain('variacionQuinquenal')
  })
})

describe('findIdealistaFile', () => {
  it('returns null when directory does not exist', () => {
    expect(findIdealistaFile('/nonexistent/path')).toBeNull()
  })

  it('returns the most recent idealista-*.csv when multiple exist', () => {
    // fixtures dir has idealista-2026-Q1.csv
    const file = findIdealistaFile(FIXTURES)
    expect(file).not.toBeNull()
    expect(file).toContain('idealista-2026-Q1.csv')
  })
})
