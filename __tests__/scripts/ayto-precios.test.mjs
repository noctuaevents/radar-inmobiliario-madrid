import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseAytoCsv } from '../../scripts/sources/ayto-precios.mjs'

const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), 'fixtures')

describe('parseAytoCsv', () => {
  const csv   = readFileSync(join(FIXTURES, 'ayto-alquiler.csv'), 'utf8')
  const url   = 'data/_sources/alquiler-distritos.csv'
  const fecha = '2026-05-19'

  it('returns a Map keyed by district slug', () => {
    const result = parseAytoCsv(csv, url, fecha)
    expect(result).toBeInstanceOf(Map)
    expect(result.has('centro')).toBe(true)
    expect(result.has('arganzuela')).toBe(true)
    expect(result.has('carabanchel')).toBe(true)
  })

  it('parses alquilerM2 as a finite number', () => {
    const result = parseAytoCsv(csv, url, fecha)
    expect(result.get('centro').alquilerM2).toBeCloseTo(22.5)
    expect(result.get('carabanchel').alquilerM2).toBeCloseTo(13.2)
  })

  it('includes fuente metadata', () => {
    const result  = parseAytoCsv(csv, url, fecha)
    const fuentes = result.get('centro').fuentes
    expect(fuentes).toHaveLength(1)
    expect(fuentes[0]).toMatchObject({
      campo: 'alquilerM2',
      fuente: 'Ayuntamiento de Madrid — Estadística del mercado de vivienda en alquiler',
      url,
      fechaConsulta: fecha,
    })
  })

  it('skips rows whose name does not match a known district', () => {
    const withJunk = csv + '\nMadrid Capital;99999;60.0;20.0;1200\n'
    const result = parseAytoCsv(withJunk, url, fecha)
    expect(result.has('madrid-capital')).toBe(false)
  })

  it('throws when district column is missing', () => {
    expect(() => parseAytoCsv('COL_A;COL_B\n1;2', url, fecha)).toThrow()
  })
})
