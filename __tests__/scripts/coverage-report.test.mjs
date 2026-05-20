import { describe, it, expect } from 'vitest'
import { evaluarCampo, buildMatrix, summarizeMatrix } from '../../scripts/coverage-report.mjs'

const REF = new Date('2026-05-20T00:00:00Z')
const baseOpts = { maxEdadDias: 180, refDate: REF }

const fuente = (campo, fechaConsulta, url = 'https://example.org/x') => ({
  campo, fuente: 'Test', url, fechaConsulta,
})

describe('evaluarCampo', () => {
  it('returns valor_null when the field has no numeric value', () => {
    expect(evaluarCampo({ precioMedio: null, fuentes: [] }, 'precioMedio', baseOpts).estado).toBe('valor_null')
  })

  it('returns sin_fuente when no fuente matches the field', () => {
    const r = { precioMedio: 5000, fuentes: [fuente('alquilerM2', '2026-05-01')] }
    expect(evaluarCampo(r, 'precioMedio', baseOpts).estado).toBe('sin_fuente')
  })

  it('returns ok when fuente exists, URL valid, fecha fresh', () => {
    const r = { precioMedio: 5000, fuentes: [fuente('precioMedio', '2026-05-01')] }
    const res = evaluarCampo(r, 'precioMedio', baseOpts)
    expect(res.estado).toBe('ok')
    expect(res.edad).toBe(19)
  })

  it('returns fuente_caducada when fechaConsulta exceeds maxEdadDias', () => {
    const r = { precioMedio: 5000, fuentes: [fuente('precioMedio', '2024-01-01')] }
    expect(evaluarCampo(r, 'precioMedio', baseOpts).estado).toBe('fuente_caducada')
  })

  it('returns url_invalida when URL is empty or malformed', () => {
    const r = { precioMedio: 5000, fuentes: [fuente('precioMedio', '2026-05-01', '')] }
    expect(evaluarCampo(r, 'precioMedio', baseOpts).estado).toBe('url_invalida')

    const r2 = { precioMedio: 5000, fuentes: [fuente('precioMedio', '2026-05-01', 'not-a-url')] }
    expect(evaluarCampo(r2, 'precioMedio', baseOpts).estado).toBe('url_invalida')
  })

  it('prefers the freshest matching fuente', () => {
    const r = {
      precioMedio: 5000,
      fuentes: [
        fuente('precioMedio', '2024-01-01'),
        fuente('precioMedio', '2026-05-10'),
      ],
    }
    const res = evaluarCampo(r, 'precioMedio', baseOpts)
    expect(res.estado).toBe('ok')
    expect(res.fechaConsulta).toBe('2026-05-10')
  })
})

describe('buildMatrix + summarizeMatrix', () => {
  it('produces a per-record × per-field matrix and aggregates counts', () => {
    const registros = [
      { slug: 'a', nombre: 'A', precioMedio: 5000, alquilerM2: null,
        fuentes: [fuente('precioMedio', '2026-05-01')] },
      { slug: 'b', nombre: 'B', precioMedio: 6000, alquilerM2: 20,
        fuentes: [fuente('alquilerM2', '2026-05-01')] },  // precioMedio sin fuente
    ]
    const matriz = buildMatrix(registros, ['precioMedio', 'alquilerM2'], baseOpts)
    expect(matriz).toHaveLength(2)
    expect(matriz[0].campos.precioMedio.estado).toBe('ok')
    expect(matriz[0].campos.alquilerM2.estado).toBe('valor_null')
    expect(matriz[1].campos.precioMedio.estado).toBe('sin_fuente')
    expect(matriz[1].campos.alquilerM2.estado).toBe('ok')

    const sum = summarizeMatrix(matriz, ['precioMedio', 'alquilerM2'])
    expect(sum.precioMedio).toMatchObject({ ok: 1, sin_fuente: 1, valor_null: 0 })
    expect(sum.alquilerM2).toMatchObject({ ok: 1, valor_null: 1, sin_fuente: 0 })
  })
})
