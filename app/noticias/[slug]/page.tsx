import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getNoticias, getNoticiaBySlug } from '@/lib/noticias'
import { NoticiaArticle } from '@/components/data/NoticiaArticle'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getNoticias().map((n) => ({ slug: n.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const noticia = getNoticiaBySlug(slug)
  if (!noticia) return {}
  return {
    title: noticia.meta.title,
    description: noticia.meta.resumen,
    openGraph: {
      type: 'article',
      publishedTime: noticia.meta.fecha,
      tags: noticia.meta.tags,
    },
    keywords: [...noticia.meta.tags, ...noticia.meta.distritos],
  }
}

export default async function NoticiaPage({ params }: Props) {
  const { slug } = await params
  const noticia = getNoticiaBySlug(slug)
  if (!noticia) notFound()

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: noticia.meta.title,
    datePublished: noticia.meta.fecha,
    description: noticia.meta.resumen,
    publisher: {
      '@type': 'Organization',
      name: 'Radar Inmobiliario',
      url: 'https://radarinmobiliario.es',
    },
    url: `https://radarinmobiliario.es/noticias/${slug}`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://radarinmobiliario.es/noticias/${slug}`,
    },
    ...(noticia.meta.fuente?.url
      ? { citation: noticia.meta.fuente.url }
      : {}),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <NoticiaArticle noticia={noticia} />
    </>
  )
}
