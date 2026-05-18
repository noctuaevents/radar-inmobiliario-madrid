import { describe, it, expect, vi } from 'vitest'
import { mesAnio } from '@/lib/format'
import type { Distrito } from '@/types'

// ── Mock de fs para que lib/data no lea el disco ─────────────────────────────

const mockDistritos: Distrito[] = [
  {
    slug: 'salamanca',
    nombre: 'Salamanca',
    precioMedio: 10189,
    variacionAnual: 6.3,
    ranking: 1,
    barrios: ['recoletos', 'goya', 'lista', 'fuente-del-berro'],
    ultimaActualizacion: '2026-04-01',
  },
  {
    slug: 'chamberi',
    nombre: 'Chamberí',
    precioMedio: 8992,
    variacionAnual: 14.2,
    ranking: 2,
    barrios: ['almagro', 'trafalgar', 'rios-rosas', 'arapiles'],
  },
  {
    slug: 'centro',
    nombre: 'Centro',
    precioMedio: 7800,
    variacionAnual: -2.1,
    ranking: 3,
    barrios: ['sol', 'embajadores'],
    ultimaActualizacion: '2026-04-01',
  },
  {
    slug: 'latina',
    nombre: 'Latina',
    precioMedio: 3200,
    variacionAnual: 3.5,
    ranking: 10,
    barrios: ['carabanchel'],
  },
]

vi.mock('fs', () => ({
  default: {
    readFileSync: vi.fn((filePath: string) => {
      if (String(filePath).includes('distritos')) return JSON.stringify(mockDistritos)
      return '[]'
    }),
  },
}))

const { getDistritoBySlug } = await import('@/lib/data')

// ── Helper que replica la lógica de resolución del page.tsx ──────────────────

function resolveDistritos(
  params: { a?: string; b?: string; c?: string; d?: string }
): Distrito[] {
  const slugs = [params.a, params.b, params.c, params.d].filter(Boolean) as string[]
  return slugs
    .map((slug) => getDistritoBySlug(slug))
    .filter((d): d is Distrito => Boolean(d))
}

// ── Helper que replica la lógica de buildUrl del ComparadorSelector ──────────

function buildUrl(params: Record<string, string | undefined>): string {
  const filtered = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v)
  ) as Record<string, string>
  return '/comparar?' + new URLSearchParams(filtered).toString()
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe('mesAnio', () => {
  it('convierte 2026-04-01 a "abril 2026"', () => {
    expect(mesAnio('2026-04-01')).toBe('abril 2026')
  })
  it('convierte 2025-01-15 a "enero 2025"', () => {
    expect(mesAnio('2025-01-15')).toBe('enero 2025')
  })
  it('convierte 2026-12-01 a "diciembre 2026"', () => {
    expect(mesAnio('2026-12-01')).toBe('diciembre 2026')
  })
})

describe('Comparador — resolución de distritos desde params', () => {
  it('2 slugs válidos → 2 distritos en orden', () => {
    const result = resolveDistritos({ a: 'salamanca', b: 'chamberi' })
    expect(result).toHaveLength(2)
    expect(result[0].slug).toBe('salamanca')
    expect(result[1].slug).toBe('chamberi')
  })

  it('4 slugs válidos → 4 distritos', () => {
    const result = resolveDistritos({ a: 'salamanca', b: 'chamberi', c: 'centro', d: 'latina' })
    expect(result).toHaveLength(4)
  })

  it('slug inválido "zzz" se ignora silenciosamente', () => {
    const result = resolveDistritos({ a: 'zzz', b: 'salamanca' })
    expect(result).toHaveLength(1)
    expect(result[0].slug).toBe('salamanca')
  })

  it('sin params → array vacío → UI muestra estado vacío', () => {
    expect(resolveDistritos({})).toHaveLength(0)
  })
})

describe('ComparadorSelector — buildUrl', () => {
  it('2 parámetros → URL correcta', () => {
    expect(buildUrl({ a: 'salamanca', b: 'chamberi' }))
      .toBe('/comparar?a=salamanca&b=chamberi')
  })

  it('slot vacío → no aparece en la URL', () => {
    expect(buildUrl({ a: 'salamanca', b: '' }))
      .toBe('/comparar?a=salamanca')
  })

  it('4 parámetros → URL con los 4 slugs', () => {
    expect(buildUrl({ a: 'salamanca', b: 'chamberi', c: 'centro', d: 'latina' }))
      .toBe('/comparar?a=salamanca&b=chamberi&c=centro&d=latina')
  })
})
