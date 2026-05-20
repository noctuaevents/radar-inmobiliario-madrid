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
  return <NoticiaArticle noticia={noticia} />
}
