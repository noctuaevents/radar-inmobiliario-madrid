import Link from 'next/link'
import type { NoticiaMeta } from '@/types/noticias'
import { FuenteBadge } from './FuenteBadge'

interface NoticiaCardProps {
  noticia: NoticiaMeta
}

export function NoticiaCard({ noticia }: NoticiaCardProps) {
  const fecha = new Date(noticia.fecha).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <article className="block border border-slate-200 rounded-xl p-5 hover:border-emerald-300 hover:shadow-sm transition-all bg-white">
      <div className="flex items-center justify-between gap-2 mb-3">
        <time className="text-xs text-slate-400 tabular-nums" dateTime={noticia.fecha}>
          {fecha}
        </time>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              noticia.categoria === 'mercado'
                ? 'bg-indigo-50 text-indigo-700'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            {noticia.categoria === 'mercado' ? 'Mercado' : 'Profesional'}
          </span>
          <FuenteBadge nombre={noticia.fuente.nombre} url={noticia.fuente.url} />
        </div>
      </div>
      <Link
        href={`/noticias/${noticia.slug}`}
        className="block group"
      >
        <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors mb-2 leading-snug">
          {noticia.title}
        </h3>
        <p className="text-sm text-slate-500 line-clamp-2 mb-3">{noticia.resumen}</p>
      </Link>
      {noticia.distritos.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {noticia.distritos.map((slug) => (
            <Link
              key={slug}
              href={`/noticias/distrito/${slug}`}
              className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium hover:bg-emerald-100"
            >
              {slug.replace(/-/g, ' ')}
            </Link>
          ))}
        </div>
      )}
    </article>
  )
}
