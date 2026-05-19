import Link from 'next/link'
import { PriceBadge } from './PriceBadge'
import type { Distrito } from '@/types'

interface DistritoCardProps {
  distrito: Distrito
}

export function DistritoCard({ distrito }: DistritoCardProps) {
  return (
    <Link
      href={`/barrios/${distrito.slug}`}
      className="block border border-slate-200 rounded-xl p-5 hover:border-emerald-300 hover:shadow-sm transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
            Distrito #{distrito.ranking}
          </p>
          <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
            {distrito.nombre}
          </h3>
        </div>
        <PriceBadge variacion={distrito.variacionAnual} />
      </div>
      <p className="text-2xl font-black text-slate-900">
        {distrito.precioMedio != null ? distrito.precioMedio.toLocaleString('es-ES') : '—'}
        <span className="text-sm font-normal text-slate-400 ml-1">€/m²</span>
      </p>
    </Link>
  )
}
