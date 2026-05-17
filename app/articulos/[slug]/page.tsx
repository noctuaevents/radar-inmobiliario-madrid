import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { getArticulos, getArticuloBySlug } from '@/lib/mdx'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getArticulos().map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const result = getArticuloBySlug(slug)
  if (!result) return {}
  return {
    title: result.meta.title,
    description: result.meta.resumen,
  }
}

export default async function ArticuloPage({ params }: Props) {
  const { slug } = await params
  const result = getArticuloBySlug(slug)
  if (!result) notFound()

  const { meta, content } = result
  const fecha = new Date(meta.fecha).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex flex-wrap gap-1.5 mb-4">
        {meta.tags.map((tag) => (
          <span
            key={tag}
            className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium"
          >
            {tag}
          </span>
        ))}
      </div>
      <h1 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight mb-4">
        {meta.title}
      </h1>
      <div className="flex items-center gap-3 text-sm text-slate-400 mb-8 pb-8 border-b border-slate-200">
        <span>{meta.autor}</span>
        <span>·</span>
        <time dateTime={meta.fecha}>{fecha}</time>
      </div>
      <article className="prose prose-slate prose-emerald max-w-none">
        <MDXRemote source={content} />
      </article>
    </div>
  )
}
