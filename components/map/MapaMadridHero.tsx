'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ComposableMap, Geographies, Geography } from 'react-simple-maps'
import type { Distrito } from '@/types'

const GEO_URL = '/madrid-distritos.geojson'

interface MapaMadridHeroProps {
  distritos: Distrito[]
  highlightSlug?: string | null
}

interface TooltipData {
  nombre: string
  precio: number | null
  variacion: number | null
}

function getColor(variacion: number | null): string {
  if (variacion == null) return '#e2e8f0'
  if (variacion < 0) return '#fb7185'
  const t = Math.min(1, variacion / 35)
  const c1 = [241, 245, 249]
  const c2 = [5, 150, 105]
  const r = Math.round(c1[0] + (c2[0] - c1[0]) * t)
  const g = Math.round(c1[1] + (c2[1] - c1[1]) * t)
  const b = Math.round(c1[2] + (c2[2] - c1[2]) * t)
  return `rgb(${r},${g},${b})`
}

function normalizeStr(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[-\s]+/g, '-')
}

const GEO_ALIAS: Record<string, string> = {
  'san-blas': 'san-blas-canillejas',
}

export function MapaMadridHero({
  distritos,
  highlightSlug = null,
}: MapaMadridHeroProps) {
  const router = useRouter()
  const [tooltip, setTooltip] = useState<TooltipData | null>(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  function findDistrito(geoName: string): Distrito | undefined {
    const norm = normalizeStr(geoName)
    const aliased = GEO_ALIAS[norm] ?? norm
    return distritos.find(
      (d) => d.slug === aliased || normalizeStr(d.nombre) === aliased,
    )
  }

  return (
    <div className="relative w-full h-full select-none">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 90000, center: [-3.7038, 40.4368] }}
        style={{ width: '100%', height: '100%' }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const name: string = geo.properties.NOMBRE ?? geo.properties.name ?? ''
              const distrito = findDistrito(name)
              const color = distrito ? getColor(distrito.variacionAnual) : '#e2e8f0'
              const isHi = !!(distrito && distrito.slug === highlightSlug)

              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth={isHi ? 2.4 : 1.2}
                  style={{
                    default: { outline: 'none', cursor: distrito ? 'pointer' : 'default' },
                    hover: { outline: 'none', opacity: 0.82 },
                    pressed: { outline: 'none' },
                  }}
                  onMouseEnter={(e) => {
                    if (distrito) {
                      setTooltip({
                        nombre: distrito.nombre,
                        precio: distrito.precioMedio,
                        variacion: distrito.variacionAnual,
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
          {tooltip.precio != null && (
            <p className="text-slate-600 tabular-nums">
              {tooltip.precio.toLocaleString('es-ES')} €/m²
            </p>
          )}
          {tooltip.variacion != null && (
            <p
              className={`font-semibold tabular-nums ${
                tooltip.variacion >= 0 ? 'text-emerald-600' : 'text-rose-500'
              }`}
            >
              {tooltip.variacion >= 0 ? '+' : ''}
              {tooltip.variacion.toFixed(1)}% interanual
            </p>
          )}
        </div>
      )}
    </div>
  )
}
