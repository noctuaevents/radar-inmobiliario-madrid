import { describe, it, expect } from 'vitest'
import {
  getNoticias,
  getNoticiaBySlug,
  getNoticiasByDistrito,
  getNoticiasByBarrio,
  getNoticiasByTag,
  getTagsUnicos,
} from '../../lib/noticias'

describe('getNoticias', () => {
  it('returns the seed noticia with slug derived from filename', () => {
    const noticias = getNoticias()
    expect(noticias.length).toBeGreaterThanOrEqual(1)
    const seed = noticias.find((n) => n.slug === '2026-05-19-ine-ipv-q1-2026')
    expect(seed).toBeDefined()
    expect(seed?.fuente.nombre).toBe('INE')
    expect(seed?.distritos).toEqual(['salamanca', 'chamberi'])
  })

  it('returns noticias sorted by fecha desc', () => {
    const noticias = getNoticias()
    for (let i = 1; i < noticias.length; i++) {
      expect(new Date(noticias[i - 1].fecha).getTime()).toBeGreaterThanOrEqual(
        new Date(noticias[i].fecha).getTime()
      )
    }
  })
})

describe('getNoticiaBySlug', () => {
  it('returns null for an unknown slug', () => {
    expect(getNoticiaBySlug('does-not-exist')).toBeNull()
  })

  it('returns meta + content for an existing slug', () => {
    const res = getNoticiaBySlug('2026-05-19-ine-ipv-q1-2026')
    expect(res).not.toBeNull()
    expect(res!.meta.title).toContain('INE')
    expect(res!.content.length).toBeGreaterThan(0)
  })
})

describe('getNoticiasByDistrito', () => {
  it('returns noticias that tag the given distrito slug', () => {
    const res = getNoticiasByDistrito('salamanca')
    expect(res.length).toBeGreaterThanOrEqual(1)
    expect(res.every((n) => n.distritos.includes('salamanca'))).toBe(true)
  })

  it('respects limit', () => {
    const res = getNoticiasByDistrito('salamanca', 0)
    expect(res.length).toBe(0)
  })

  it('returns empty array for a distrito with no noticias', () => {
    expect(getNoticiasByDistrito('vicalvaro')).toEqual([])
  })
})

describe('getNoticiasByBarrio', () => {
  it('returns empty array when no noticia tags the barrio', () => {
    expect(getNoticiasByBarrio('recoletos')).toEqual([])
  })
})

describe('getNoticiasByTag', () => {
  it('matches tag membership', () => {
    const res = getNoticiasByTag('precios')
    expect(res.length).toBeGreaterThanOrEqual(1)
  })
})

describe('getTagsUnicos', () => {
  it('returns unique tags across all noticias, sorted', () => {
    const tags = getTagsUnicos()
    expect(tags).toContain('precios')
    expect(new Set(tags).size).toBe(tags.length)
    expect([...tags].sort()).toEqual(tags)
  })
})
