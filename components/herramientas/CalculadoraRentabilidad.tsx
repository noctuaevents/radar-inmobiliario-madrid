'use client'

import { useState } from 'react'
import { calcularAlquilerSugerido, calcularOutputs } from '@/lib/rentabilidad'
import { cn } from '@/lib/utils'

interface Props {
  precioInicial?: number
  contexto?: string
}

function yieldColor(y: number | null): string {
  if (y === null) return 'text-slate-400'
  if (y >= 5) return 'text-emerald-600'
  if (y >= 3) return 'text-amber-500'
  return 'text-rose-500'
}

function formatEuros(n: number): string {
  return n.toLocaleString('es-ES') + ' €'
}

export function CalculadoraRentabilidad({ precioInicial, contexto }: Props) {
  const defaultPrecio = precioInicial ?? 350_000

  // precioInicial is treated as an initializer only — not reactive after mount
  const [precio, setPrecio] = useState(defaultPrecio)
  const [alquiler, setAlquiler] = useState(calcularAlquilerSugerido(defaultPrecio))
  const [alquilerEditado, setAlquilerEditado] = useState(false)
  const [gastos, setGastos] = useState(1_200)
  const [costes, setCostes] = useState(12)

  function handlePrecioChange(val: number) {
    const p = Math.max(0, val)
    setPrecio(p)
    if (!alquilerEditado) {
      setAlquiler(calcularAlquilerSugerido(p))
    }
  }

  function handleAlquilerChange(val: number) {
    setAlquiler(Math.max(0, val))
    setAlquilerEditado(true)
  }

  function resetAlquiler() {
    setAlquilerEditado(false)
    setAlquiler(calcularAlquilerSugerido(precio))
  }

  const out = calcularOutputs(precio, alquiler, gastos, costes)

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <h2 className="text-lg font-bold text-slate-900 mb-1">
        {contexto ? `Rentabilidad estimada en ${contexto}` : 'Calculadora de rentabilidad'}
      </h2>
      {!contexto && (
        <p className="text-sm text-slate-500 mb-5">
          Calcula la rentabilidad estimada de una inversión inmobiliaria con datos de Madrid 2026.
        </p>
      )}

      <div className={cn('grid grid-cols-1 md:grid-cols-2 gap-8', contexto && 'mt-4')}>
        {/* Columna inputs */}
        <div className="space-y-5">
          {/* Precio compra */}
          <div>
            <label
              htmlFor="precio"
              className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1"
            >
              Precio compra
            </label>
            <div className="flex items-center gap-2">
              <input
                id="precio"
                aria-label="Precio compra"
                type="number"
                inputMode="decimal"
                min="0"
                step="1000"
                value={precio}
                onChange={(e) => handlePrecioChange(Number(e.target.value))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <span className="text-slate-400 text-sm shrink-0">€</span>
            </div>
          </div>

          {/* Alquiler mensual */}
          <div>
            <div className="flex items-baseline justify-between mb-1">
              <label
                htmlFor="alquiler"
                className="block text-xs font-semibold text-slate-500 uppercase tracking-wider"
              >
                Alquiler mensual
              </label>
              {alquilerEditado && (
                <button
                  type="button"
                  onClick={resetAlquiler}
                  className="text-[11px] text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  ↺ sugerencia automática
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                id="alquiler"
                aria-label="Alquiler mensual"
                type="number"
                inputMode="decimal"
                min="0"
                step="50"
                value={alquiler}
                onChange={(e) => handleAlquilerChange(Number(e.target.value))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <span className="text-slate-400 text-sm shrink-0">€/mes</span>
            </div>
            {!alquilerEditado && (
              <p className="text-[11px] text-slate-400 mt-1">Sugerencia automática (yield 5,5%)</p>
            )}
          </div>

          {/* Gastos anuales */}
          <div>
            <label
              htmlFor="gastos"
              className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1"
            >
              Gastos anuales
            </label>
            <div className="flex items-center gap-2">
              <input
                id="gastos"
                aria-label="Gastos anuales"
                type="number"
                inputMode="decimal"
                min="0"
                step="100"
                value={gastos}
                onChange={(e) => setGastos(Math.max(0, Number(e.target.value)))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <span className="text-slate-400 text-sm shrink-0">€</span>
            </div>
          </div>

          {/* Costes de compra */}
          <div>
            <label
              htmlFor="costes"
              className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1"
            >
              Costes de compra
            </label>
            <div className="flex items-center gap-2">
              <input
                id="costes"
                aria-label="Costes de compra"
                type="number"
                inputMode="decimal"
                min="0"
                step="1"
                value={costes}
                onChange={(e) => setCostes(Math.max(0, Number(e.target.value)))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <span className="text-slate-400 text-sm shrink-0">%</span>
            </div>
            {costes > 100 && (
              <p className="text-[11px] text-amber-600 mt-1">Valor inusualmente alto</p>
            )}
          </div>
        </div>

        {/* Columna outputs */}
        <div className="grid grid-cols-2 gap-3 content-start">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Yield bruto
            </p>
            <p className={cn('text-3xl font-bold tabular-nums', yieldColor(out.yieldBruto))}>
              {out.yieldBruto === null ? '—' : `${out.yieldBruto.toFixed(2)} %`}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Yield neto
            </p>
            <p className={cn('text-3xl font-bold tabular-nums', yieldColor(out.yieldNeto))}>
              {out.yieldNeto === null ? '—' : `${out.yieldNeto.toFixed(2)} %`}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 col-span-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Capital invertido
            </p>
            <p className="text-3xl font-bold tabular-nums text-slate-700">
              {formatEuros(out.capitalInvertido)}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 col-span-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Beneficio anual neto
            </p>
            <p
              className={cn(
                'text-3xl font-bold tabular-nums',
                out.beneficioAnualNeto >= 0 ? 'text-emerald-600' : 'text-rose-500',
              )}
            >
              {formatEuros(out.beneficioAnualNeto)}
            </p>
          </div>
        </div>
      </div>

      {precio === 0 && (
        <p className="text-xs text-slate-400 mt-4">Introduce un precio válido para ver los resultados.</p>
      )}
    </div>
  )
}
