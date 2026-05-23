'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ComposableMap, Geographies, Geography } from 'react-simple-maps'
import type { Distrito } from '@/types'

const GEO_URL = '/madrid-distritos.geojson'

interface MapaMadridProps {
  distritos: Distrito[]
}

interface TooltipData {
  nombre: string
  precio: number | null
  variacion: number | null
  pendiente: boolean
}

function getVariacionColor(variacion: number): string {
  if (variacion >= 5)  return '#059669' // emerald-600  · fuerte subida
  if (variacion >= 2)  return '#10b981' // emerald-500  · subida
  if (variacion >= -1) return '#94a3b8' // slate-400    · estable
  if (variacion >= -3) return '#fb7185' // rose-400     · ligera bajada
  return '#e11d48'                       // rose-600    · fuerte bajada
}

function normalizeStr(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[-\s]+/g, '-')
}

// GeoJSON name → distritos.json nombre (cuando difieren por fusiones administrativas)
const GEO_ALIAS: Record<string, string> = {
  'san-blas': 'san-blas-canillejas',
}

const LEYENDA = [
  { color: '#e11d48', label: '≤ −3%' },
  { color: '#fb7185', label: '−3 a −1%' },
  { color: '#94a3b8', label: 'estable' },
  { color: '#10b981', label: '+2 a +5%' },
  { color: '#059669', label: '≥ +5%' },
]

export function MapaMadrid({ distritos }: MapaMadridProps) {
  const router = useRouter()
  const [tooltip, setTooltip] = useState<TooltipData | null>(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  function findDistrito(geoName: string): Distrito | undefined {
    const normGeo = normalizeStr(geoName)
    const aliased = GEO_ALIAS[normGeo] ?? normGeo
    return distritos.find(
      (d) => d.slug === aliased || normalizeStr(d.nombre) === aliased,
    )
  }

  return (
    <div className="relative w-full select-none">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 50000, center: [-3.7038, 40.4168] }}
        style={{ width: '100%', height: 'auto' }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const name: string = geo.properties.NOMBRE ?? geo.properties.name ?? ''
              const distrito = findDistrito(name)
              const color = distrito && distrito.variacionAnual != null
                ? getVariacionColor(distrito.variacionAnual)
                : '#e2e8f0'
              const pendiente = distrito ? !distrito.ultimaActualizacion : false

              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={color}
                  fillOpacity={pendiente ? 0.45 : 1}
                  stroke="#ffffff"
                  strokeWidth={0.5}
                  style={{
                    default: { outline: 'none', cursor: distrito ? 'pointer' : 'default' },
                    hover: { outline: 'none', opacity: 0.85 },
                    pressed: { outline: 'none' },
                  }}
                  onMouseEnter={(e) => {
                    if (distrito) {
                      setTooltip({
                        nombre: distrito.nombre,
                        precio: distrito.precioMedio,
                        variacion: distrito.variacionAnual,
                        pendiente,
                      })
                      setTooltipPos({ x: e.clientX, y: e.clientY })
                    }
                  }}
                  onMouseMove={(e) => setTooltipPos({ x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setTooltip(null)}
                  onClick={() => distrito && router.push(`/distritos/${distrito.slug}`)}
                />
              )
            })
          }
        </Geographies>
      </ComposableMap>

      {tooltip && (
        <div
          className="fixed z-50 bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-sm pointer-events-none"
          style={{ left: tooltipPos.x + 12, top: tooltipPos.y - 56 }}
        >
          <p className="font-bold text-slate-900">{tooltip.nombre}</p>
          <p className="text-slate-600 tabular-nums">
            {tooltip.precio != null ? `${tooltip.precio.toLocaleString('es-ES')} €/m²` : '—'}
          </p>
          {tooltip.variacion != null ? (
            <p
              className={`font-semibold tabular-nums ${
                tooltip.variacion >= 0 ? 'text-emerald-600' : 'text-rose-500'
              }`}
            >
              {tooltip.variacion >= 0 ? '+' : ''}
              {tooltip.variacion.toFixed(1)}% interanual
            </p>
          ) : (
            <p className="text-slate-400 text-xs">Sin variación anual</p>
          )}
          {tooltip.pendiente && (
            <p className="text-[10px] text-amber-600 mt-1 uppercase tracking-wider">
              Datos pendientes de revisión
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500">
        {LEYENDA.map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: l.color }}
            />
            <span className="tabular-nums">{l.label}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-400">
        Tono apagado = datos pendientes de revisión
      </p>
    </div>
  )
}
