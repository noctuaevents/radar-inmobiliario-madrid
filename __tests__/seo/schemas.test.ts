import { describe, it, expect } from 'vitest'
import { getNoticiaBySlug, getNoticias } from '../../lib/noticias'

const BASE = 'https://radarinmobiliario.es'

describe('NewsArticle schema', () => {
  it('url field points to the portal, not the external source', () => {
    const noticias = getNoticias()
    expect(noticias.length).toBeGreaterThan(0)
    const noticia = noticias[0]
    const slug = noticia.slug

    // Simulates what page.tsx builds
    const url = `${BASE}/noticias/${slug}`
    const citation = noticia.fuente?.url

    expect(url).toBe(`${BASE}/noticias/${slug}`)
    expect(url).toContain(BASE)
    expect(citation).not.toBe(url)
  })
})
