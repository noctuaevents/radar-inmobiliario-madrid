import { describe, it, expect, vi } from 'vitest'

const mockDistritos = [
  { slug: 'salamanca', nombre: 'Salamanca', precioMedio: 8200, variacionAnual: -0.8, ranking: 1, barrios: ['goya'] },
  { slug: 'vicalvaro', nombre: 'Vicálvaro', precioMedio: 2100, variacionAnual: 2.8, ranking: 21, barrios: ['vicalvaro-pueblo'] },
  { slug: 'usera', nombre: 'Usera', precioMedio: 2800, variacionAnual: 6.2, ranking: 15, barrios: ['pradolongo'] },
]

const mockBarrios = [
  { slug: 'goya', nombre: 'Goya', distrito: 'salamanca', precioMedio: 8500, variacionAnual: -1.1, descripcion: 'Test' },
  { slug: 'vicalvaro-pueblo', nombre: 'Vicálvaro Pueblo', distrito: 'vicalvaro', precioMedio: 2100, variacionAnual: 2.8, descripcion: 'Test' },
  { slug: 'pradolongo', nombre: 'Pradolongo', distrito: 'usera', precioMedio: 2900, variacionAnual: 6.4, descripcion: 'Test' },
]

const nullMetrica = { valor: null, valorAnterior: null, periodo: null }

const mockIndicadores = [
  {
    slug: 'salamanca', nombre: 'Salamanca',
    infraccionesPenales: { valor: 1200, valorAnterior: 1300, periodo: '2023' },
    infraccionesPor1000Hab: { valor: 7.2, valorAnterior: 7.8, periodo: '2023' },
    centrosEducativos: 45, centrosSalud: 12, bibliotecas: 3, instalacionesDeportivas: 8,
    superficieVerdeHa: 210, superficieVerdePorHab: 14.1,
    estacionesMetroCercanias: 9, estacionesBicimad: 15,
    poblacion: { valor: 148000, valorAnterior: 145000, periodo: '2023' },
    densidadHabKm2: 24000, edadMedia: 43.2,
    rentaMediaHogar: { valor: 48000, valorAnterior: 45000, periodo: '2021' },
    verified: true, ultimaActualizacion: '2024-01', fuentes: [],
  },
  {
    slug: 'usera', nombre: 'Usera',
    infraccionesPenales: nullMetrica, infraccionesPor1000Hab: nullMetrica,
    centrosEducativos: null, centrosSalud: null, bibliotecas: null, instalacionesDeportivas: null,
    superficieVerdeHa: null, superficieVerdePorHab: null,
    estacionesMetroCercanias: null, estacionesBicimad: null,
    poblacion: nullMetrica, densidadHabKm2: null, edadMedia: null,
    rentaMediaHogar: nullMetrica,
    verified: false, ultimaActualizacion: null, fuentes: [],
  },
]

vi.mock('fs', () => ({
  default: {
    readFileSync: vi.fn((filePath: string) => {
      const p = String(filePath)
      if (p.includes('distritos-indicadores')) return JSON.stringify(mockIndicadores)
      if (p.includes('distritos'))             return JSON.stringify(mockDistritos)
      if (p.includes('barrios'))               return JSON.stringify(mockBarrios)
      return '[]'
    }),
  },
}))

// Import AFTER mocking fs
const { getDistritos, getDistritoBySlug, getBarrios, getBarriosByDistrito, getBarrioBySlug,
        getRankingMasCaros, getRankingMasSuben, getRankingMasBaratos, generateMockHistorial,
        getIndicadores, getIndicadoresByDistrito } =
  await import('@/lib/data')

describe('getDistritos', () => {
  it('returns all districts', () => {
    expect(getDistritos()).toHaveLength(3)
  })
})

describe('getDistritoBySlug', () => {
  it('returns matching district', () => {
    expect(getDistritoBySlug('salamanca')?.nombre).toBe('Salamanca')
  })
  it('returns undefined for unknown slug', () => {
    expect(getDistritoBySlug('unknown')).toBeUndefined()
  })
})

describe('getBarrios', () => {
  it('returns all barrios', () => {
    expect(getBarrios()).toHaveLength(3)
  })
})

describe('getBarriosByDistrito', () => {
  it('returns barrios for a given district slug', () => {
    const barrios = getBarriosByDistrito('salamanca')
    expect(barrios).toHaveLength(1)
    expect(barrios[0].slug).toBe('goya')
  })
  it('returns empty array for unknown district', () => {
    expect(getBarriosByDistrito('nowhere')).toHaveLength(0)
  })
})

describe('getBarrioBySlug', () => {
  it('returns matching barrio', () => {
    expect(getBarrioBySlug('goya')?.nombre).toBe('Goya')
  })
  it('returns undefined for unknown slug', () => {
    expect(getBarrioBySlug('unknown')).toBeUndefined()
  })
})

describe('getRankingMasCaros', () => {
  it('returns districts sorted by precioMedio descending', () => {
    const ranking = getRankingMasCaros()
    expect(ranking[0].slug).toBe('salamanca')
    expect(ranking[ranking.length - 1].slug).toBe('vicalvaro')
  })
})

describe('getRankingMasSuben', () => {
  it('returns districts sorted by variacionAnual descending', () => {
    const ranking = getRankingMasSuben()
    expect(ranking[0].slug).toBe('usera')
  })
})

describe('getRankingMasBaratos', () => {
  it('returns districts sorted by precioMedio ascending', () => {
    const ranking = getRankingMasBaratos()
    expect(ranking[0].slug).toBe('vicalvaro')
  })
})

describe('generateMockHistorial', () => {
  it('returns 12 months of price data', () => {
    const historial = generateMockHistorial(5000, 10)
    expect(historial).toHaveLength(12)
    expect(historial[0]).toHaveProperty('mes')
    expect(historial[0]).toHaveProperty('precio')
  })
  it('last month price is close to current price', () => {
    const historial = generateMockHistorial(5000, 0)
    expect(historial[11].precio).toBeCloseTo(5000, -2)
  })
})

describe('getIndicadores', () => {
  it('returns all indicators', () => {
    expect(getIndicadores()).toHaveLength(2)
  })
})

describe('getIndicadoresByDistrito', () => {
  it('returns indicators for matching slug', () => {
    const ind = getIndicadoresByDistrito('salamanca')
    expect(ind).toBeDefined()
    expect(ind?.infraccionesPenales.valor).toBe(1200)
  })
  it('returns undefined for unknown slug', () => {
    expect(getIndicadoresByDistrito('unknown')).toBeUndefined()
  })
  it('returns record with all-null metrics for unpopulated district', () => {
    const ind = getIndicadoresByDistrito('usera')
    expect(ind?.verified).toBe(false)
    expect(ind?.centrosEducativos).toBeNull()
  })
})
