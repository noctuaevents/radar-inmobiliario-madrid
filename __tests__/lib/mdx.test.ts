import { describe, it, expect, vi } from 'vitest'

vi.mock('fs', () => ({
  default: {
    readdirSync: vi.fn(() => ['articulo-test.mdx', 'otro-articulo.mdx']),
    readFileSync: vi.fn((filePath: string) => {
      if (String(filePath).includes('articulo-test')) {
        return `---
title: Test Article
fecha: "2025-05-01"
resumen: Test summary
autor: Redacción
tags: ["test"]
---

Content here`
      }
      return `---
title: Otro artículo
fecha: "2025-04-15"
resumen: Otro resumen
autor: Redacción
tags: ["otro"]
---

Other content`
    }),
  },
}))

const { getArticulos, getArticuloBySlug } = await import('@/lib/mdx')

describe('getArticulos', () => {
  it('returns metadata for all MDX files sorted by date desc', () => {
    const articulos = getArticulos()
    expect(articulos).toHaveLength(2)
    expect(articulos[0].fecha).toBe('2025-05-01')
    expect(articulos[1].fecha).toBe('2025-04-15')
  })

  it('includes slug derived from filename', () => {
    const articulos = getArticulos()
    expect(articulos[0].slug).toBe('articulo-test')
  })
})

describe('getArticuloBySlug', () => {
  it('returns frontmatter and content for matching slug', () => {
    const result = getArticuloBySlug('articulo-test')
    expect(result).not.toBeNull()
    expect(result?.meta.title).toBe('Test Article')
    expect(result?.content).toContain('Content here')
  })

  it('returns null for unknown slug', () => {
    expect(getArticuloBySlug('does-not-exist')).toBeNull()
  })
})
