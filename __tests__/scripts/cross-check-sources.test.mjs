import { describe, it, expect } from 'vitest'
import { crossCheckDistritos, crossCheckBarrios, THRESHOLDS } from '../../scripts/cross-check-sources.mjs'

const emptySources = () => ({
  aytoVenta: new Map(),
  aytoTransacciones: new Map(),
  aytoAlquiler: new Map(),
  idealista: new Map(),
  fotocasa: new Map(),
  idealistaVenta: new Map(),
})

describe('crossCheckDistritos', () => {
  it('returns match when JSON ≈ CSV (delta ≤ 3%)', () => {
    const distritos = [
      { slug: 'centro', nombre: 'Centro', precioMedio: 8050, alquilerM2: null,
        variacionAnual: null, variacionQuinquenal: null, transaccionesUltimoAno: null },
    ]
    const sources = emptySources()
    sources.aytoVenta.set('centro', { precioMedio: 8000 })

    const out = crossCheckDistritos(distritos, sources)
    const f = out.find((x) => x.campo === 'precioMedio' && x.fuente === 'Ayto. Madrid (registral)')
    expect(f.clase).toBe('match')
    expect(f.delta_pct).toBeCloseTo((8050 - 8000) / 8000 * 100)
  })

  it('returns tolerable when 3% < |delta| ≤ 10%', () => {
    const distritos = [{ slug: 'salamanca', nombre: 'Salamanca', precioMedio: 11000 }]
    const sources = emptySources()
    sources.aytoVenta.set('salamanca', { precioMedio: 10000 })

    const out = crossCheckDistritos(distritos, sources)
    const f = out.find((x) => x.campo === 'precioMedio')
    expect(f.clase).toBe('tolerable')
  })

  it('returns discrepancia when |delta| > 10%', () => {
    const distritos = [{ slug: 'usera', nombre: 'Usera', precioMedio: 5000 }]
    const sources = emptySources()
    sources.aytoVenta.set('usera', { precioMedio: 3500 })

    const out = crossCheckDistritos(distritos, sources)
    const f = out.find((x) => x.campo === 'precioMedio')
    expect(f.clase).toBe('discrepancia')
    expect(f.delta_pct).toBeGreaterThan(THRESHOLDS.tolerable)
  })

  it('returns sin_fuente when no CSV covers the slug', () => {
    const distritos = [{ slug: 'barajas', nombre: 'Barajas', precioMedio: 4900 }]
    const out = crossCheckDistritos(distritos, emptySources())
    const f = out.find((x) => x.campo === 'precioMedio')
    expect(f.clase).toBe('sin_fuente')
    expect(f.csv).toBeNull()
  })

  it('reports Ayto., Idealista and Fotocasa when all cover precioMedio', () => {
    const distritos = [{ slug: 'centro', nombre: 'Centro', precioMedio: 8050 }]
    const sources = emptySources()
    sources.aytoVenta.set('centro',  { precioMedio: 8000 })
    sources.idealista.set('centro', { precioMedio: 8100, variacionAnual: null, variacionQuinquenal: null })
    sources.fotocasa.set('centro',  { precioMedio: 7867 })

    const out = crossCheckDistritos(distritos, sources)
    const precios = out.filter((x) => x.campo === 'precioMedio')
    expect(precios).toHaveLength(3)
    expect(precios.map((p) => p.fuente)).toEqual(
      expect.arrayContaining(['Ayto. Madrid (registral)', 'Idealista', 'Fotocasa (oferta)']),
    )
  })

  it('reports idealistaVenta as 4th precioMedio source', () => {
    const distritos = [{ slug: 'salamanca', nombre: 'Salamanca', precioMedio: 10189 }]
    const sources = emptySources()
    sources.idealistaVenta.set('salamanca', { precioMedio: 10189 })

    const out = crossCheckDistritos(distritos, sources)
    const f = out.find((x) => x.campo === 'precioMedio' && x.fuente === 'Idealista (venta TSV)')
    expect(f).toBeDefined()
    expect(f.clase).toBe('match')
    expect(f.delta_pct).toBeCloseTo(0)
  })

  it('handles variacionAnual with absolute pp tolerance', () => {
    const distritos = [{ slug: 'tetuan', nombre: 'Tetuán', variacionAnual: 12 }]
    const sources = emptySources()
    sources.idealista.set('tetuan', { precioMedio: null, variacionAnual: 11.2, variacionQuinquenal: null })

    const out = crossCheckDistritos(distritos, sources)
    const f = out.find((x) => x.campo === 'variacionAnual')
    expect(f.clase).toBe('match')        // 0.8 pp ≤ 1.5 pp
    expect(f.delta_pp).toBeCloseTo(0.8)
  })

  it('flags json_null when JSON is null but CSV has value', () => {
    const distritos = [{ slug: 'arganzuela', nombre: 'Arganzuela', precioMedio: null }]
    const sources = emptySources()
    sources.aytoVenta.set('arganzuela', { precioMedio: 5920 })

    const out = crossCheckDistritos(distritos, sources)
    const f = out.find((x) => x.campo === 'precioMedio')
    expect(f.clase).toBe('json_null')
    expect(f.csv).toBe(5920)
  })
})

describe('crossCheckBarrios', () => {
  it('marks every numeric barrio field as sin_fuente (no parser supplies barrio data)', () => {
    const detalle = [
      { slug: 'palacio', nombre: 'Palacio', distrito: 'centro',
        precio_m2_actual: 7500, precio_m2_alquiler: 24, variacion_anual_pct: 25 },
    ]
    const out = crossCheckBarrios(detalle)
    expect(out).toHaveLength(3)
    for (const f of out) expect(f.clase).toBe('sin_fuente')
  })

  it('skips null fields', () => {
    const detalle = [
      { slug: 'sol', nombre: 'Sol', distrito: 'centro',
        precio_m2_actual: 8000, precio_m2_alquiler: null, variacion_anual_pct: null },
    ]
    const out = crossCheckBarrios(detalle)
    expect(out).toHaveLength(1)
    expect(out[0].campo).toBe('precio_m2_actual')
  })
})
