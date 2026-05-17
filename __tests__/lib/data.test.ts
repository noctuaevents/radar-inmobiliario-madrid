import { describe, it, expect, vi, beforeEach } from 'vitest'
import fs from 'fs'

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

vi.mock('fs', () => ({
  default: {
    readFileSync: vi.fn((filePath: string) => {
      if (String(filePath).includes('distritos')) return JSON.stringify(mockDistritos)
      if (String(filePath).includes('barrios')) return JSON.stringify(mockBarrios)
      return '[]'
    }),
  },
}))

// Import AFTER mocking fs
const { getDistritos, getDistritoBySlug, getBarrios, getBarriosByDistrito, getBarrioBySlug,
        getRankingMasCaros, getRankingMasSuben, getRankingMasBaratos, generateMockHistorial } =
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
