import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getArticulos } from '@/lib/mdx'
import barriosRaw from '@/data/barrios-detalle.json'
import type { BarrioDetalle } from '@/types/barrio'

type Categoria = 'Análisis' | 'Obras' | 'Movilidad'

interface Noticia {
  categoria: Categoria
  titulo: string
  zona: string
  fecha?: string
  href?: string
}

const TAG_STYLES: Record<Categoria, string> = {
  'Análisis':  'bg-emerald-50 text-emerald-700 border-emerald-100',
  'Obras':     'bg-amber-50 text-amber-700 border-amber-100',
  'Movilidad': 'bg-sky-50 text-sky-700 border-sky-100',
}

function fechaCorta(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
}

function recopilarNoticias(): Noticia[] {
  const barrios = barriosRaw as BarrioDetalle[]
  const articulos = getArticulos().slice(0, 2).map<Noticia>((a) => ({
    categoria: 'Análisis',
    titulo: a.title,
    zona: 'Madrid',
    fecha: fechaCorta(a.fecha),
    href: `/articulos/${a.slug}`,
  }))

  const obras = barrios.flatMap<Noticia>((b) =>
    b.obras_previstas.slice(0, 1).map((o) => ({
      categoria: 'Obras',
      titulo: o,
      zona: b.nombre,
    })),
  )

  const infra = barrios.flatMap<Noticia>((b) =>
    b.infraestructuras_previstas.slice(0, 1).map((i) => ({
      categoria: 'Movilidad',
      titulo: i,
      zona: b.nombre,
    })),
  )

  return [...articulos, ...obras, ...infra].slice(0, 6)
}

export function NoticiasDestacadas() {
  const noticias = recopilarNoticias()

  return (
    <aside className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-baseline justify-between">
        <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
          Destacado
        </p>
        <Link
          href="/articulos"
          className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
        >
          Ver todo →
        </Link>
      </div>

      <ul className="divide-y divide-slate-100">
        {noticias.map((n, i) => {
          const inner = (
            <>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`inline-flex items-center text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full border ${TAG_STYLES[n.categoria]}`}
                >
                  {n.categoria}
                </span>
                <span className="text-xs text-slate-400 truncate">{n.zona}</span>
                {n.fecha && (
                  <span className="text-xs text-slate-300 ml-auto tabular-nums">
                    {n.fecha}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-800 leading-snug line-clamp-2 flex items-start gap-1.5">
                <span className="flex-1">{n.titulo}</span>
                {n.href && (
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-600 transition-colors mt-0.5 shrink-0" />
                )}
              </p>
            </>
          )
          return (
            <li key={i}>
              {n.href ? (
                <Link
                  href={n.href}
                  className="block px-5 py-4 hover:bg-slate-50 transition-colors group"
                >
                  {inner}
                </Link>
              ) : (
                <div className="block px-5 py-4 group">{inner}</div>
              )}
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
