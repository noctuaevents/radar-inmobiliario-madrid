import Link from 'next/link'
import { getDistritoBySlug, getBarrioBySlug } from '@/lib/data'

interface DistritosAfectadosProps {
  distritos: string[]
  barrios?: string[]
}

function formatVar(v: number | null): { text: string; cls: string } {
  if (v == null) return { text: '—', cls: 'text-slate-400' }
  const positiva = v >= 0
  return {
    text: `${positiva ? '+' : ''}${v.toFixed(1)}%`,
    cls: positiva ? 'text-emerald-600' : 'text-rose-500',
  }
}

function formatPrecio(p: number | null): string {
  return p == null ? '—' : `${p.toLocaleString('es-ES')} €/m²`
}

export function DistritosAfectados({ distritos, barrios = [] }: DistritosAfectadosProps) {
  const items: Array<{
    slug: string
    nombre: string
    precioMedio: number | null
    variacionAnual: number | null
    href: string
    tipo: 'distrito' | 'barrio'
  }> = []

  for (const slug of distritos) {
    const d = getDistritoBySlug(slug)
    if (d) {
      items.push({
        slug,
        nombre: d.nombre,
        precioMedio: d.precioMedio,
        variacionAnual: d.variacionAnual,
        href: `/distritos/${slug}`,
        tipo: 'distrito',
      })
    }
  }
  for (const slug of barrios) {
    const b = getBarrioBySlug(slug)
    if (b) {
      items.push({
        slug,
        nombre: b.nombre,
        precioMedio: b.precioMedio,
        variacionAnual: b.variacionAnual,
        href: `/barrios/${slug}`,
        tipo: 'barrio',
      })
    }
  }

  if (items.length === 0) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {items.map((it) => {
        const v = formatVar(it.variacionAnual)
        return (
          <Link
            key={`${it.tipo}-${it.slug}`}
            href={it.href}
            className="border border-slate-200 rounded-xl p-4 hover:border-emerald-300 hover:shadow-sm transition-all group bg-white"
          >
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
              {it.tipo}
            </p>
            <p className="font-semibold text-slate-900 group-hover:text-emerald-700">
              {it.nombre}
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-base font-bold tabular-nums text-slate-900">
                {formatPrecio(it.precioMedio)}
              </span>
              <span className={`text-xs font-semibold tabular-nums ${v.cls}`}>
                {v.text}
              </span>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
