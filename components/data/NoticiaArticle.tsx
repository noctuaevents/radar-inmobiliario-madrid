import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import type { Noticia } from '@/types/noticias'
import { FuenteBadge } from './FuenteBadge'
import { DistritosAfectados } from './DistritosAfectados'

interface NoticiaArticleProps {
  noticia: Noticia
}

export function NoticiaArticle({ noticia }: NoticiaArticleProps) {
  const { meta, content } = noticia
  const fecha = new Date(meta.fecha).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <nav className="text-xs text-slate-400 mb-6">
        <Link href="/noticias" className="hover:text-emerald-600">Noticias</Link>
      </nav>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <time className="text-sm text-slate-400 tabular-nums" dateTime={meta.fecha}>
          {fecha}
        </time>
        <FuenteBadge nombre={meta.fuente.nombre} url={meta.fuente.url} />
      </div>

      <h1 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight mb-4">
        {meta.title}
      </h1>

      <p className="text-lg text-slate-600 leading-relaxed mb-8 pb-8 border-b border-slate-200">
        {meta.resumen}
      </p>

      <article className="prose prose-slate prose-emerald max-w-none">
        <MDXRemote source={content} />
      </article>

      {(meta.distritos.length > 0 || meta.barrios.length > 0) && (
        <div className="mt-10 pt-8 border-t border-slate-200">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
            Zonas mencionadas
          </h2>
          <DistritosAfectados distritos={meta.distritos} barrios={meta.barrios} />
        </div>
      )}

      {meta.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-1.5">
          {meta.tags.map((tag) => (
            <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
