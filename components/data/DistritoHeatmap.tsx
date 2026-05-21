import Link from 'next/link'
import type { Distrito } from '@/types'

interface DistritoHeatmapProps {
  distritos: Distrito[]
}

function heatColor(v: number | null): string {
  if (v == null) return '#f1f5f9'
  if (v < 0) return '#fee2e2'
  const t = Math.min(1, v / 35)
  const c1 = [241, 245, 249]
  const c2 = [5, 150, 105]
  const r = Math.round(c1[0] + (c2[0] - c1[0]) * t)
  const g = Math.round(c1[1] + (c2[1] - c1[1]) * t)
  const b = Math.round(c1[2] + (c2[2] - c1[2]) * t)
  return `rgb(${r},${g},${b})`
}

export function DistritoHeatmap({ distritos }: DistritoHeatmapProps) {
  const sorted = [...distritos].sort(
    (a, b) => (b.variacionAnual ?? 0) - (a.variacionAnual ?? 0),
  )
  const varValues = sorted.map((d) => d.variacionAnual ?? 0).filter((v) => v != null)
  const max = Math.max(...varValues, 1)
  const avg = varValues.reduce((s, v) => s + v, 0) / varValues.length

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2">
        {sorted.map((d, i) => {
          const v = d.variacionAnual ?? 0
          const w = Math.max(0, (v / max) * 100)
          return (
            <Link
              key={d.slug}
              href={`/distritos/${d.slug}`}
              className="flex items-center gap-3 group"
            >
              <span className="text-[10px] tabular-nums text-slate-300 font-bold w-5 flex-shrink-0">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-sm font-semibold text-slate-800 w-44 flex-shrink-0 truncate group-hover:text-emerald-700 transition-colors">
                {d.nombre}
              </span>
              <div className="flex-1 h-7 bg-slate-50 rounded relative overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 rounded transition-all"
                  style={{ width: `${w}%`, background: heatColor(v) }}
                />
                <div
                  className="absolute inset-y-0 border-l border-slate-400 border-dashed"
                  style={{ left: `${(avg / max) * 100}%` }}
                />
              </div>
              <span className="text-sm font-bold tabular-nums w-16 text-right text-emerald-700">
                {v >= 0 ? '+' : ''}
                {v.toFixed(1)}%
              </span>
            </Link>
          )
        })}
      </div>
      <div className="mt-6 flex items-center justify-end text-[10px] text-slate-500 font-mono">
        <span className="flex items-center gap-2">
          <span className="w-px h-3 border-l border-slate-400 border-dashed" />
          Promedio Madrid {avg >= 0 ? '+' : ''}
          {avg.toFixed(1)}%
        </span>
      </div>
    </div>
  )
}
