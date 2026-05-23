import Link from 'next/link'
import type { Distrito } from '@/types'
import { mesAnio } from '@/lib/format'

interface Props {
  distritos: Distrito[]
}

export function ComparadorTabla({ distritos }: Props) {
  return (
    <div className="overflow-x-auto mt-8 rounded-2xl border border-slate-200 bg-white">
      <table className="w-full text-sm" aria-label="Comparación de distritos de Madrid">
        <thead>
          <tr className="border-b border-slate-100">
            <th scope="col" className="py-3 px-5 text-left text-slate-400 font-medium w-44"></th>
            {distritos.map((d) => (
              <th key={d.slug} scope="col" className="py-3 px-5 text-left">
                <p className="font-bold text-slate-900 text-base">{d.nombre}</p>
                <Link
                  href={`/distritos/${d.slug}`}
                  className="text-xs text-emerald-600 hover:underline font-normal"
                >
                  Ver detalle →
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-slate-50">
            <td className="py-3 px-5 text-slate-500 font-medium">Precio €/m²</td>
            {distritos.map((d) => (
              <td key={d.slug} className="py-3 px-5 font-bold text-slate-900 tabular-nums">
                {d.precioMedio != null ? d.precioMedio.toLocaleString('es-ES') : '—'} €
              </td>
            ))}
          </tr>
          <tr className="border-b border-slate-50 bg-slate-50/50">
            <td className="py-3 px-5 text-slate-500 font-medium">Variación anual</td>
            {distritos.map((d) => (
              <td
                key={d.slug}
                className={`py-3 px-5 font-semibold tabular-nums ${
                  (d.variacionAnual ?? 0) >= 0 ? 'text-emerald-600' : 'text-rose-500'
                }`}
              >
                {d.variacionAnual != null ? `${d.variacionAnual >= 0 ? '+' : ''}${d.variacionAnual.toFixed(1)}%` : '—'}
              </td>
            ))}
          </tr>
          <tr className="border-b border-slate-50">
            <td className="py-3 px-5 text-slate-500 font-medium">Ranking</td>
            {distritos.map((d) => (
              <td key={d.slug} className="py-3 px-5 font-bold text-slate-900">
                #{d.ranking}
              </td>
            ))}
          </tr>
          <tr className="border-b border-slate-50 bg-slate-50/50">
            <td className="py-3 px-5 text-slate-500 font-medium">Nº barrios</td>
            {distritos.map((d) => (
              <td key={d.slug} className="py-3 px-5 text-slate-900">
                {d.barrios.length}
              </td>
            ))}
          </tr>
          <tr>
            <td className="py-3 px-5 text-slate-500 font-medium">Datos</td>
            {distritos.map((d) => (
              <td key={d.slug} className="py-3 px-5">
                {d.ultimaActualizacion ? (
                  <span className="text-slate-600 tabular-nums">
                    {mesAnio(d.ultimaActualizacion)}
                  </span>
                ) : (
                  <span className="text-amber-600">Pendientes</span>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
