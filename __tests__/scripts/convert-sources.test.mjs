import { describe, it, expect } from 'vitest'
import { PROFILES, toNum, normalize } from '../../scripts/convert-sources.mjs'

const profileByName = Object.fromEntries(PROFILES.map((p) => [p.name, p]))

// Filas mock con la estructura del XLSX real: col[1] = etiqueta de zona,
// col[2] = total venta/transacciones, col[8] = renta colectiva.
const makeVentaRow = (label, totalEurM2) => [null, label, totalEurM2, null, null, null, null, null, null]
const makeAlquilerRow = (label, mediana) => [null, label, null, null, null, null, null, null, mediana, null, null]

describe('normalize', () => {
  it('strips accents, lowercases, normalizes whitespace and dashes', () => {
    expect(normalize('Chamartín')).toBe('chamartin')
    expect(normalize('San Blas - Canillejas')).toBe('san blas-canillejas')
    expect(normalize('  Centro  ')).toBe('centro')
  })
})

describe('toNum', () => {
  it('parses numeric strings and floats with comma/dot decimal', () => {
    expect(toNum('1.234')).toBeCloseTo(1.234)
    expect(toNum('1,234')).toBeCloseTo(1.234)
    expect(toNum(42.5)).toBe(42.5)
  })
  it('returns null for non-numeric input', () => {
    expect(toNum(null)).toBeNull()
    expect(toNum('')).toBeNull()
    expect(toNum('abc')).toBeNull()
  })
})

describe('PROFILES.precio-venta extract', () => {
  const profile = profileByName['precio-venta']

  it('extracts district rows with "NN. Nombre" pattern', () => {
    const rows = [
      makeVentaRow('01. Centro', 7147.7),
      makeVentaRow('011. Palacio', 6895.15),   // barrio — debe ignorarse
      makeVentaRow('04. Salamanca', 9405.91),
    ]
    const { rows: out } = profile.extract(rows)
    expect(out).toEqual([
      ['Centro', 7148],
      ['Salamanca', 9406],
    ])
  })

  it('ignores rows whose code is not 01-21', () => {
    const rows = [makeVentaRow('99. Ficticio', 5000), makeVentaRow('00. Nada', 4000)]
    const { rows: out } = profile.extract(rows)
    expect(out).toEqual([])
  })

  it('handles "San Blas - Canillejas" with spaces around dash', () => {
    const rows = [makeVentaRow('20. San Blas - Canillejas', 5000)]
    const { rows: out } = profile.extract(rows)
    expect(out).toEqual([['San Blas-Canillejas', 5000]])
  })

  it('collects unmatched district-like rows with unknown names', () => {
    const rows = [makeVentaRow('05. Distrito Inventado', 5000)]
    const { rows: out, unmatched } = profile.extract(rows)
    expect(out).toEqual([])
    expect(unmatched).toContain('05 - Distrito Inventado')
  })
})

describe('PROFILES.alquiler extract', () => {
  const profile = profileByName['alquiler']

  it('extracts district rows with "NN - Nombre" pattern and col[8] value', () => {
    const rows = [
      makeAlquilerRow('01 - Centro', 17.70089),
      makeAlquilerRow('04 - Salamanca', 18.30986),
    ]
    const { rows: out } = profile.extract(rows)
    expect(out).toEqual([
      ['Centro', '17.70'],
      ['Salamanca', '18.31'],
    ])
  })

  it('handles known Ayto typo "Caranbanchel" → Carabanchel', () => {
    const rows = [makeAlquilerRow('11 - Caranbanchel', 11.76)]
    const { rows: out, unmatched } = profile.extract(rows)
    expect(out).toEqual([['Carabanchel', '11.76']])
    expect(unmatched).toEqual([])
  })
})
