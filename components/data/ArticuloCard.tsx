import Link from 'next/link'
import type { ArticuloMeta } from '@/types'

interface ArticuloCardProps {
  articulo: ArticuloMeta
}

export function ArticuloCard({ articulo }: ArticuloCardProps) {
  const fecha = new Date(articulo.fecha).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <Link
      href={`/articulos/${articulo.slug}`}
      className="block border border-slate-200 rounded-xl p-5 hover:border-emerald-300 hover:shadow-sm transition-all group"
    >
      <div className="flex flex-wrap gap-1.5 mb-3">
        {articulo.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
            {tag}
          </span>
        ))}
      </div>
      <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors mb-2 leading-snug">
        {articulo.title}
      </h3>
      <p className="text-sm text-slate-500 line-clamp-2 mb-3">{articulo.resumen}</p>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{articulo.autor}</span>
        <span>{fecha}</span>
      </div>
    </Link>
  )
}
