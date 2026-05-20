import Link from 'next/link'
import { getNoticiasByDistrito, getNoticiasByBarrio } from '@/lib/noticias'

interface UltimasNoticiasProps {
  distritoSlug?: string
  barrioSlug?: string
  limit?: number
}

export function UltimasNoticias({ distritoSlug, barrioSlug, limit = 5 }: UltimasNoticiasProps) {
  if (!distritoSlug && !barrioSlug) return null

  const noticias = distritoSlug
    ? getNoticiasByDistrito(distritoSlug, limit)
    : getNoticiasByBarrio(barrioSlug!, limit)

  if (noticias.length === 0) return null

  const verTodasHref = distritoSlug ? `/noticias/distrito/${distritoSlug}` : '/noticias'

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
          Últimas noticias
        </p>
        <Link href={verTodasHref} className="text-xs text-emerald-700 hover:underline">
          Ver todas
        </Link>
      </div>
      <ul className="divide-y divide-slate-100">
        {noticias.map((n) => {
          const fecha = new Date(n.fecha).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })
          return (
            <li key={n.slug} className="px-5 py-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  {n.fuente.nombre}
                </span>
                <span className="text-xs text-slate-300 ml-auto tabular-nums">{fecha}</span>
              </div>
              <Link
                href={`/noticias/${n.slug}`}
                className="text-sm text-slate-700 leading-snug hover:text-emerald-700"
              >
                {n.title}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
