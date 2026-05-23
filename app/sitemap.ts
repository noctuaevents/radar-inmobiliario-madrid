import { MetadataRoute } from 'next'
import { getDistritos } from '@/lib/data'
import { getNoticias } from '@/lib/noticias'

const BASE = 'https://radarinmobiliario.es'

export default function sitemap(): MetadataRoute.Sitemap {
  const distritos = getDistritos()
  const noticias = getNoticias()

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE}/distritos`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE}/noticias`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE}/ranking/mas-caros`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${BASE}/ranking/mas-baratos`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${BASE}/ranking/mas-suben`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${BASE}/comparar`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${BASE}/herramientas/rentabilidad`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${BASE}/sobre`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${BASE}/articulos`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ]

  const distritoUrls: MetadataRoute.Sitemap = distritos.map((d) => ({
    url: `${BASE}/distritos/${d.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const barrioUrls: MetadataRoute.Sitemap = distritos
    .flatMap((d) => d.barrios)
    .map((slug) => ({
      url: `${BASE}/barrios/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    }))

  const noticiaUrls: MetadataRoute.Sitemap = noticias.map((n) => ({
    url: `${BASE}/noticias/${n.slug}`,
    lastModified: new Date(n.fecha),
    changeFrequency: 'never',
    priority: 0.7,
  }))

  return [...staticPages, ...distritoUrls, ...barrioUrls, ...noticiaUrls]
}
