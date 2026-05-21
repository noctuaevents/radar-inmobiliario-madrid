import Link from 'next/link'
import type { Distrito } from '@/types'
import { Sparkline, makeSparkline } from './Sparkline'

interface MoverSpotlightCardProps {
  distrito: Distrito
  rank: number
}

export function MoverSpotlightCard({ distrito: d, rank }: MoverSpotlightCardProps) {
  const spark = makeSparkline(d.precioMedio ?? 0, d.variacionAnual ?? 0)
  const varAnual = d.variacionAnual ?? 0

  return (
    <Link href={`/distritos/${d.slug}`} className="group block h-full">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 h-full hover:border-emerald-400 hover:shadow-md transition-all">
        <div className="flex items-center justify-between mb-6">
          <span className="text-[11px] uppercase tracking-[0.2em] text-emerald-700 font-bold">
            #{rank} · Mayor subida
          </span>
          {d.ranking != null && (
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
              Distrito #{d.ranking}
            </span>
          )}
        </div>
        <h3 className="text-3xl font-bold text-slate-900 tracking-tight leading-tight mb-1">
          {d.nombre}
        </h3>
        <p className="text-sm text-slate-500 mb-6">
          {d.transaccionesUltimoAno != null
            ? `${d.transaccionesUltimoAno.toLocaleString('es-ES')} transacciones · 12 m`
            : 'Transacciones · sin dato'}
        </p>
        <p className="text-5xl font-bold tabular-nums text-emerald-600 tracking-tight leading-none mb-2">
          {varAnual >= 0 ? '+' : ''}
          {varAnual.toFixed(1)}%
        </p>
        <p className="text-xs text-slate-500 mb-5">Variación interanual €/m²</p>
        <div className="text-emerald-500 mb-5">
          <Sparkline values={spark} width={300} height={48} strokeWidth={2} />
        </div>
        <div className="grid grid-cols-3 gap-3 pt-5 border-t border-slate-200 text-xs">
          <div>
            <p className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold mb-1">€/m²</p>
            <p className="font-bold tabular-nums text-slate-900">
              {d.precioMedio != null ? d.precioMedio.toLocaleString('es-ES') : '—'}
            </p>
          </div>
          <div>
            <p className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold mb-1">Alquiler</p>
            <p className="font-bold tabular-nums text-slate-900">
              {d.alquilerM2 != null ? `${d.alquilerM2.toFixed(1)} €` : '—'}
            </p>
          </div>
          <div>
            <p className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold mb-1">Rent.</p>
            <p className="font-bold tabular-nums text-slate-900">
              {d.rentabilidadBrutaPct != null ? `${d.rentabilidadBrutaPct.toFixed(2)}%` : '—'}
            </p>
          </div>
        </div>
      </div>
    </Link>
  )
}
