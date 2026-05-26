'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Info, Search } from 'lucide-react'
import type { Distrito } from '@/types'

type SortCol =
  | 'ranking'
  | 'precioMedio'
  | 'variacionAnual'
  | 'alquilerM2'
  | 'rentabilidadBrutaPct'
  | 'transaccionesUltimoAno'
type SortDir = 'asc' | 'desc'

interface DistritosTableProps {
  distritos: Distrito[]
}

export function DistritosTable({ distritos }: DistritosTableProps) {
  const [sort, setSort] = useState<{ col: SortCol; dir: SortDir }>({
    col: 'precioMedio',
    dir: 'desc',
  })
  const [query, setQuery] = useState('')

  // Madrid averages (excluding null cells per metric)
  const avg = useMemo(() => {
    const mean = (key: keyof Distrito) => {
      const vals = distritos
        .map((d) => d[key])
        .filter((v): v is number => typeof v === 'number')
      return vals.length === 0 ? 0 : vals.reduce((a, b) => a + b, 0) / vals.length
    }
    const sum = (key: keyof Distrito) =>
      distritos
        .map((d) => d[key])
        .filter((v): v is number => typeof v === 'number')
        .reduce((a, b) => a + b, 0)

    return {
      precio: mean('precioMedio'),
      var: mean('variacionAnual'),
      rent: mean('rentabilidadBrutaPct'),
      tx: sum('transaccionesUltimoAno'),
    }
  }, [distritos])

  // Heat tint range
  const { minVar, maxVar } = useMemo(() => {
    const vs = distritos
      .map((d) => d.variacionAnual)
      .filter((v): v is number => typeof v === 'number')
    return {
      minVar: vs.length ? Math.min(...vs) : 0,
      maxVar: vs.length ? Math.max(...vs) : 0,
    }
  }, [distritos])

  const heatBg = (v: number | null) => {
    if (v === null || maxVar === minVar) return 'transparent'
    const t = (v - minVar) / (maxVar - minVar)
    // slate-50 (#f8fafc) → emerald-200 (#a7f3d0)
    const r = Math.round(248 + (167 - 248) * t)
    const g = Math.round(250 + (243 - 250) * t)
    const b = Math.round(252 + (208 - 252) * t)
    return `rgb(${r},${g},${b})`
  }

  // Sort + filter
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = q
      ? distritos.filter((d) => d.nombre.toLowerCase().includes(q))
      : distritos
    const dir = sort.dir === 'desc' ? -1 : 1
    return [...filtered].sort((a, b) => {
      const av = a[sort.col]
      const bv = b[sort.col]
      const an = typeof av === 'number' ? av : sort.dir === 'desc' ? -Infinity : Infinity
      const bn = typeof bv === 'number' ? bv : sort.dir === 'desc' ? -Infinity : Infinity
      return (an - bn) * dir
    })
  }, [distritos, sort, query])

  const handleSort = (col: SortCol) => {
    setSort((prev) =>
      prev.col === col
        ? { col, dir: prev.dir === 'desc' ? 'asc' : 'desc' }
        : { col, dir: 'desc' }
    )
  }

  return (
    <>
      {/* SUMMARY STRIP */}
      <div className="bg-stone-50 border-y border-slate-200 -mx-4 sm:mx-0 sm:rounded-2xl">
        <div className="px-4 sm:px-8 py-6 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
          <SummaryCell label="Precio medio Madrid" value={`${Math.round(avg.precio).toLocaleString('es-ES')} €/m²`} />
          <SummaryCell label="Variación media 12m" value={`${avg.var >= 0 ? '+' : ''}${avg.var.toFixed(1)} %`} tone={avg.var >= 0 ? 'up' : 'down'} />
          <SummaryCell label="Rentabilidad media" value={`${avg.rent.toFixed(2)} %`} />
          <SummaryCell label="Transacciones 12m" value={avg.tx.toLocaleString('es-ES')} />
        </div>
      </div>

      {/* CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3 flex-1">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar distrito…"
              className="w-full bg-white border border-slate-200 text-slate-900 placeholder-slate-400 rounded-lg pl-9 pr-3 py-2 text-sm focus:border-slate-400 focus:ring-0 outline-none"
              aria-label="Buscar distrito por nombre"
            />
          </div>
          <span className="text-xs text-slate-400 whitespace-nowrap">
            {rows.length} de {distritos.length}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 uppercase tracking-[0.15em] font-bold text-[10px]">
            Heat-tint
          </span>
          <span className="inline-block w-4 h-3 rounded-sm border border-slate-200" style={{ background: heatBg(minVar) }} />
          <span className="text-slate-500 tabular-nums">{minVar >= 0 ? '+' : ''}{minVar.toFixed(0)}%</span>
          <span
            className="inline-block w-16 h-3 rounded-sm"
            style={{ background: `linear-gradient(to right, ${heatBg(minVar)}, ${heatBg(maxVar)})` }}
          />
          <span className="text-slate-500 tabular-nums">+{maxVar.toFixed(0)}%</span>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-slate-200">
              <Th className="w-12 text-slate-400">#</Th>
              <Th col="ranking" sort={sort} onSort={handleSort} className="w-[28%]">
                Distrito
              </Th>
              <Th col="precioMedio" sort={sort} onSort={handleSort} align="right">
                Precio €/m²
              </Th>
              <Th col="variacionAnual" sort={sort} onSort={handleSort} align="right">
                Var 12m
              </Th>
              <Th col="alquilerM2" sort={sort} onSort={handleSort} align="right">
                <span className="inline-flex items-center gap-1">
                  Alquiler
                  <span
                    title="Precio de alquiler mensual (€/m²) según anuncios activos en Idealista. Refleja el mercado libre; puede ser superior a la media oficial del Ayuntamiento, que incluye contratos antiguos y vivienda protegida."
                    className="cursor-help"
                  >
                    <Info className="w-3 h-3 text-slate-400 shrink-0" />
                  </span>
                </span>
              </Th>
              <Th col="rentabilidadBrutaPct" sort={sort} onSort={handleSort} align="right">
                Rent. bruta
              </Th>
              <Th col="transaccionesUltimoAno" sort={sort} onSort={handleSort} align="right">
                Trans. 12m
              </Th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {rows.map((d, i) => {
              const diff =
                typeof d.precioMedio === 'number' ? d.precioMedio - avg.precio : null
              return (
                <tr
                  key={d.slug}
                  className="border-b border-slate-100 hover:bg-emerald-50/40 transition-colors group"
                >
                  <td className="py-3.5 text-xs text-slate-400 tabular-nums">
                    {(i + 1).toString().padStart(2, '0')}
                  </td>
                  <td className="py-3.5">
                    <Link
                      href={`/distritos/${d.slug}`}
                      className="block group/link"
                    >
                      <div className="font-semibold text-slate-900 group-hover/link:text-emerald-700 transition-colors">
                        {d.nombre}
                      </div>
                      {diff !== null && (
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          {diff > 0 ? '+' : ''}
                          {Math.round(diff).toLocaleString('es-ES')} € vs media
                        </div>
                      )}
                    </Link>
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="font-bold text-slate-900 tabular-nums">
                      {fmtNum(d.precioMedio)}
                    </div>
                  </td>
                  <td
                    className="py-3.5 text-right tabular-nums font-semibold"
                    style={{ background: heatBg(d.variacionAnual) }}
                  >
                    {d.variacionAnual === null ? (
                      <span className="text-slate-300">—</span>
                    ) : (
                      <span className={d.variacionAnual >= 0 ? 'text-emerald-800' : 'text-rose-700'}>
                        {d.variacionAnual >= 0 ? '+' : ''}
                        {d.variacionAnual.toFixed(1)} %
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-right text-slate-700 tabular-nums">
                    {d.alquilerM2 === null ? <span className="text-slate-300">—</span> : `${d.alquilerM2.toFixed(1)} €`}
                  </td>
                  <td className="py-3.5 text-right tabular-nums text-slate-700">
                    {d.rentabilidadBrutaPct === null ? <span className="text-slate-300">—</span> : `${d.rentabilidadBrutaPct.toFixed(2)} %`}
                  </td>
                  <td className="py-3.5 text-right text-slate-500 tabular-nums">
                    {fmtNum(d.transaccionesUltimoAno)}
                  </td>
                  <td className="py-3.5 text-right">
                    <Link
                      href={`/distritos/${d.slug}`}
                      className="text-slate-300 group-hover:text-emerald-600 inline-block"
                      aria-label={`Ver detalle de ${d.nombre}`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              )
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-sm text-slate-400">
                  No hay distritos que coincidan con &ldquo;{query}&rdquo;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}

// ──────────────────────────────────────────────────────────────────────
// Subcomponents
// ──────────────────────────────────────────────────────────────────────

function SummaryCell({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: 'up' | 'down'
}) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-bold mb-2">
        {label}
      </p>
      <p
        className={`text-xl sm:text-2xl font-bold tabular-nums ${
          tone === 'up'
            ? 'text-emerald-700'
            : tone === 'down'
              ? 'text-rose-700'
              : 'text-slate-900'
        }`}
      >
        {value}
      </p>
    </div>
  )
}

function Th({
  children,
  col,
  sort,
  onSort,
  align,
  className = '',
}: {
  children: React.ReactNode
  col?: SortCol
  sort?: { col: SortCol; dir: SortDir }
  onSort?: (col: SortCol) => void
  align?: 'right' | 'left'
  className?: string
}) {
  const active = col && sort && sort.col === col
  return (
    <th
      onClick={col && onSort ? () => onSort(col) : undefined}
      className={`py-3 text-[10px] uppercase tracking-[0.15em] font-bold ${
        active ? 'text-slate-900' : 'text-slate-500'
      } ${col ? 'cursor-pointer hover:text-slate-900 select-none' : ''} ${
        align === 'right' ? 'text-right' : ''
      } ${className}`}
      aria-sort={
        active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : undefined
      }
    >
      <span className={`inline-flex items-center gap-1 ${align === 'right' ? 'justify-end' : ''}`}>
        {children}
        {col && (
          <span className={`text-[8px] ${active ? 'opacity-100' : 'opacity-30'}`}>
            {active && sort!.dir === 'asc' ? '▲' : '▼'}
          </span>
        )}
      </span>
    </th>
  )
}

// ──────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────

function fmtNum(n: number | null): string {
  if (n === null) return '—'
  return n.toLocaleString('es-ES')
}
