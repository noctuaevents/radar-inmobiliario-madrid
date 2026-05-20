import { describe, it, expect } from 'vitest'
import { validateNoticia } from '../../scripts/validate-noticias.mjs'

const distritosValidos = new Set(['salamanca', 'chamberi', 'centro'])
const barriosValidos = new Set(['recoletos', 'almagro'])

const validFrontmatter = {
  title: 'Ejemplo',
  fecha: '2026-05-19',
  resumen: 'Resumen breve.',
  categoria: 'mercado',
  fuente: {
    nombre: 'INE',
    url: 'https://ine.es/x',
    fechaPublicacion: '2026-05-18',
  },
  distritos: ['salamanca'],
  barrios: [],
  tags: ['precios'],
}

describe('validateNoticia', () => {
  it('returns no errors for a valid frontmatter', () => {
    const errors = validateNoticia(
      'ok.mdx',
      validFrontmatter,
      distritosValidos,
      barriosValidos
    )
    expect(errors).toEqual([])
  })

  it('flags missing required fields', () => {
    const errors = validateNoticia('bad.mdx', { ...validFrontmatter, title: undefined }, distritosValidos, barriosValidos)
    expect(errors.some((e) => e.includes('title'))).toBe(true)
  })

  it('flags an invalid fecha', () => {
    const errors = validateNoticia('bad.mdx', { ...validFrontmatter, fecha: 'no-fecha' }, distritosValidos, barriosValidos)
    expect(errors.some((e) => e.toLowerCase().includes('fecha'))).toBe(true)
  })

  it('flags unknown distrito slugs', () => {
    const errors = validateNoticia(
      'bad.mdx',
      { ...validFrontmatter, distritos: ['salamanca', 'inventado'] },
      distritosValidos,
      barriosValidos
    )
    expect(errors.some((e) => e.includes('inventado'))).toBe(true)
  })

  it('flags unknown barrio slugs', () => {
    const errors = validateNoticia(
      'bad.mdx',
      { ...validFrontmatter, barrios: ['otro-barrio'] },
      distritosValidos,
      barriosValidos
    )
    expect(errors.some((e) => e.includes('otro-barrio'))).toBe(true)
  })

  it('flags a fuente.url without http(s) scheme', () => {
    const errors = validateNoticia(
      'bad.mdx',
      { ...validFrontmatter, fuente: { ...validFrontmatter.fuente, url: 'ftp://x' } },
      distritosValidos,
      barriosValidos
    )
    expect(errors.some((e) => e.toLowerCase().includes('url'))).toBe(true)
  })
})
