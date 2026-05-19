import { describe, it, expect } from 'vitest'
import { slugifyDistrito, resolveSlug, DISTRITO_SLUGS } from '../../scripts/sources/slugify.mjs'

describe('slugifyDistrito', () => {
  it('lowercases and removes accents', () => {
    expect(slugifyDistrito('Chamartín')).toBe('chamartin')
    expect(slugifyDistrito('Tetuán')).toBe('tetuan')
    expect(slugifyDistrito('Chamberí')).toBe('chamberi')
    expect(slugifyDistrito('Vicálvaro')).toBe('vicalvaro')
  })

  it('replaces spaces with hyphens', () => {
    expect(slugifyDistrito('Ciudad Lineal')).toBe('ciudad-lineal')
    expect(slugifyDistrito('Puente de Vallecas')).toBe('puente-de-vallecas')
    expect(slugifyDistrito('Villa de Vallecas')).toBe('villa-de-vallecas')
  })

  it('preserves existing hyphens', () => {
    expect(slugifyDistrito('Fuencarral-El Pardo')).toBe('fuencarral-el-pardo')
    expect(slugifyDistrito('Moncloa-Aravaca')).toBe('moncloa-aravaca')
    expect(slugifyDistrito('San Blas-Canillejas')).toBe('san-blas-canillejas')
  })
})

describe('DISTRITO_SLUGS', () => {
  it('covers all 21 official district names', () => {
    expect(DISTRITO_SLUGS.size).toBe(21)
    expect([...DISTRITO_SLUGS.values()]).toContain('centro')
    expect([...DISTRITO_SLUGS.values()]).toContain('fuencarral-el-pardo')
    expect([...DISTRITO_SLUGS.values()]).toContain('san-blas-canillejas')
  })
})

describe('resolveSlug', () => {
  it('resolves exact official names', () => {
    expect(resolveSlug('Chamartín')).toBe('chamartin')
    expect(resolveSlug('Centro')).toBe('centro')
  })

  it('falls back to slugify for unknown names', () => {
    expect(resolveSlug('Any Zone')).toBe('any-zone')
  })
})
