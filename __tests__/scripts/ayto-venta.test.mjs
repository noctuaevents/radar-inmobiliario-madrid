import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseAytoVentaCsv, parseAytoTransaccionesCsv } from '../../scripts/sources/ayto-venta.mjs'

const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), 'fixtures')

describe('parseAytoVentaCsv', () => {
  const csv   = readFileSync(join(FIXTURES, 'ayto-precio-venta.csv'), 'utf8')
  const url   = 'data/_sources/precio-venta-distritos.csv'
  const fecha = '2026-05-19'

  it('returns a Map keyed by district slug', () => {
    const result = parseAytoVentaCsv(csv, url, fecha)
    expect(result).toBeInstanceOf(Map)
    expect(result.size).toBe(21)
    expect(result.has('centro')).toBe(true)
    expect(result.has('salamanca')).toBe(true)
  })

  it('parses precioMedio as integer', () => {
    const result = parseAytoVentaCsv(csv, url, fecha)
    expect(result.get('centro').precioMedio).toBe(8052)
    expect(result.get('salamanca').precioMedio).toBe(10189)
  })

  it('includes fuente metadata for precioMedio', () => {
    const result  = parseAytoVentaCsv(csv, url, fecha)
    const fuentes = result.get('centro').fuentes
    expect(fuentes[0]).toMatchObject({
      campo: 'precioMedio',
      fuente: 'Ayuntamiento de Madrid — Estadística del mercado de vivienda (registral)',
      url,
      fechaConsulta: fecha,
    })
  })

  it('throws when district column is missing', () => {
    expect(() => parseAytoVentaCsv('COL_A;COL_B\n1;2', url, fecha)).toThrow()
  })
})

describe('parseAytoTransaccionesCsv', () => {
  const csv   = readFileSync(join(FIXTURES, 'ayto-transacciones.csv'), 'utf8')
  const url   = 'data/_sources/transacciones-distritos.csv'
  const fecha = '2026-05-19'

  it('returns a Map keyed by district slug', () => {
    const result = parseAytoTransaccionesCsv(csv, url, fecha)
    expect(result).toBeInstanceOf(Map)
    expect(result.size).toBe(21)
  })

  it('parses transaccionesUltimoAno as integer', () => {
    const result = parseAytoTransaccionesCsv(csv, url, fecha)
    expect(result.get('centro').transaccionesUltimoAno).toBe(3840)
    expect(result.get('puente-de-vallecas').transaccionesUltimoAno).toBe(7810)
  })

  it('includes fuente metadata for transaccionesUltimoAno', () => {
    const result  = parseAytoTransaccionesCsv(csv, url, fecha)
    const fuentes = result.get('centro').fuentes
    expect(fuentes[0]).toMatchObject({
      campo: 'transaccionesUltimoAno',
      fuente: 'Ayuntamiento de Madrid — Estadística del mercado de vivienda (registral)',
    })
  })
})
