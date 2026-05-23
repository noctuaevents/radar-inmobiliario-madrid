'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from 'recharts'
import type { BarrioDetalle, Tendencia, NivelDemanda } from '@/types/barrio'

interface FichaBarrioProps {
  barrio: BarrioDetalle
}

const TENDENCIA_CONFIG: Record<Tendencia, { label: string; className: string }> = {
  alcista: { label: '↑ Alcista', className: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  estable: { label: '→ Estable', className: 'bg-slate-100 text-slate-600 border border-slate-200' },
  bajista: { label: '↓ Bajista', className: 'bg-red-50 text-red-700 border border-red-200' },
}

const DEMANDA_CONFIG: Record<NivelDemanda, { label: string; className: string }> = {
  alta:  { label: 'Demanda alta',  className: 'bg-emerald-50 text-emerald-700' },
  media: { label: 'Demanda media', className: 'bg-amber-50  text-amber-700' },
  baja:  { label: 'Demanda baja',  className: 'bg-slate-100 text-slate-500' },
}

function formatPrice(v: number) {
  return v.toLocaleString('es-ES') + ' €/m²'
}

function formatDate(iso: string) {
  const [y, m] = iso.split('-')
  const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
  return `${months[Number(m) - 1]} ${y}`
}

export function FichaBarrio({ barrio }: FichaBarrioProps) {
  const tendencia = barrio.tendencia ? TENDENCIA_CONFIG[barrio.tendencia] : null
  const demanda   = barrio.demanda_alquiler ? DEMANDA_CONFIG[barrio.demanda_alquiler] : null

  const evolucion = [
    { año: '2021', precio: barrio.precio_m2_hace_5_anios },
    { año: '2025', precio: barrio.precio_m2_hace_1_anio },
    { año: '2026', precio: barrio.precio_m2_actual },
  ]

  const variacionPositiva = (barrio.variacion_anual_pct ?? 0) >= 0

  return (
    <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 shadow-sm">

      {/* ── Cabecera ── */}
      <div className="px-6 py-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-medium mb-1">
            {barrio.distrito}
          </p>
          <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">
            {barrio.nombre}
          </h2>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          {tendencia && (
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${tendencia.className}`}>
              {tendencia.label}
            </span>
          )}
          {demanda && (
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${demanda.className}`}>
              {demanda.label}
            </span>
          )}
        </div>
      </div>

      {/* ── Precio destacado ── */}
      <div className="px-6 py-5 flex items-end gap-6">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-medium mb-1">
            Precio actual
          </p>
          <p className="text-4xl font-bold text-slate-900 tabular-nums tracking-tight">
            {barrio.precio_m2_actual != null ? barrio.precio_m2_actual.toLocaleString('es-ES') : '—'}
            <span className="text-lg font-normal text-slate-400 ml-1">€/m²</span>
          </p>
        </div>
        <div className="mb-1">
          <p className="text-xs text-slate-400 uppercase tracking-widest font-medium mb-1">
            Var. anual
          </p>
          <p className={`text-xl font-semibold tabular-nums ${variacionPositiva ? 'text-emerald-600' : 'text-red-600'}`}>
            {barrio.variacion_anual_pct != null ? `${variacionPositiva ? '+' : ''}${barrio.variacion_anual_pct.toFixed(1)}%` : '—'}
          </p>
        </div>
        {barrio.ultima_actualizacion && (
          <p className="mb-1 ml-auto text-xs text-slate-400">
            Datos: {formatDate(barrio.ultima_actualizacion)}
          </p>
        )}
      </div>

      {/* ── Perfil de zona ── */}
      {barrio.perfil_zona && (
        <div className="px-6 py-5">
          <p className="text-xs text-slate-400 uppercase tracking-widest font-medium mb-2">
            Perfil de zona
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            {barrio.perfil_zona}
          </p>
        </div>
      )}

      {/* ── Gráfico de evolución ── */}
      <div className="px-6 py-5">
        <p className="text-xs text-slate-400 uppercase tracking-widest font-medium mb-4">
          Evolución del precio
        </p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={evolucion} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis
              dataKey="año"
              tick={{ fontSize: 12, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${(v / 1000).toFixed(1)}k`}
              width={38}
              domain={['auto', 'auto']}
            />
            <Tooltip
              formatter={(value) => [formatPrice(Number(value)), 'Precio']}
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: 'none' }}
              cursor={{ stroke: '#e2e8f0' }}
            />
            <Line
              type="monotone"
              dataKey="precio"
              stroke="#059669"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#059669', strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
            {barrio.precio_m2_actual != null && (
              <ReferenceDot
                x="2026"
                y={barrio.precio_m2_actual}
                r={5}
                fill="#059669"
                stroke="#fff"
                strokeWidth={2}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ── Obras e infraestructuras ── */}
      <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-medium mb-3">
            Obras previstas
          </p>
          {barrio.obras_previstas.length === 0 ? (
            <p className="text-sm text-slate-400">Sin obras registradas</p>
          ) : (
            <ul className="space-y-2">
              {barrio.obras_previstas.map((obra, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-600">
                  <span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-amber-400" />
                  {obra}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-medium mb-3">
            Infraestructuras previstas
          </p>
          {barrio.infraestructuras_previstas.length === 0 ? (
            <p className="text-sm text-slate-400">Sin actuaciones registradas</p>
          ) : (
            <ul className="space-y-2">
              {barrio.infraestructuras_previstas.map((item, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-600">
                  <span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-sky-400" />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* ── Oportunidad y riesgos ── */}
      {(barrio.oportunidad || barrio.riesgos) && (
        <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {barrio.oportunidad && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-4">
              <p className="text-xs text-emerald-700 uppercase tracking-widest font-semibold mb-2">
                Oportunidad
              </p>
              <p className="text-sm text-emerald-900 leading-relaxed">
                {barrio.oportunidad}
              </p>
            </div>
          )}
          {barrio.riesgos && (
            <div className="rounded-lg bg-amber-50 border border-amber-100 p-4">
              <p className="text-xs text-amber-700 uppercase tracking-widest font-semibold mb-2">
                Riesgos
              </p>
              <p className="text-sm text-amber-900 leading-relaxed">
                {barrio.riesgos}
              </p>
            </div>
          )}
        </div>
      )}

    </div>
  )
}
