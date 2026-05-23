import Link from 'next/link'
import { PriceBadge } from './PriceBadge'
import type { Distrito } from '@/types'

interface RankingTableProps {
  distritos: Distrito[]
  caption?: string
}

export function RankingTable({ distritos, caption }: RankingTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        {caption && (
          <caption className="text-left text-xs text-slate-400 uppercase tracking-wider mb-3 font-semibold">
            {caption}
          </caption>
        )}
        <thead>
          <tr className="border-b border-slate-200">
            <th className="text-left py-3 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider w-10">#</th>
            <th className="text-left py-3 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Distrito</th>
            <th className="text-right py-3 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">€/m²</th>
            <th className="text-right py-3 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Variación</th>
          </tr>
        </thead>
        <tbody>
          {distritos.map((d, i) => (
            <tr key={d.slug} className="border-b border-slate-100 hover:bg-slate-50">
              <td className="py-3 px-2 text-slate-400 font-medium">{i + 1}</td>
              <td className="py-3 px-2">
                <Link href={`/barrios/${d.slug}`} className="font-medium text-slate-800 hover:text-emerald-600">
                  {d.nombre}
                </Link>
              </td>
              <td className="py-3 px-2 text-right font-bold text-slate-900">
                {d.precioMedio != null ? d.precioMedio.toLocaleString('es-ES') : '—'}
              </td>
              <td className="py-3 px-2 text-right">
                <PriceBadge variacion={d.variacionAnual} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
