'use client'

import { useState } from 'react'
import { ComposableMap, Geographies, Geography } from 'react-simple-maps'
import { useRouter } from 'next/navigation'
import type { Distrito } from '@/types'

const GEO_URL = '/madrid-distritos.geojson'

interface MapaMadridProps {
  distritos: Distrito[]
}

function getPriceColor(precio: number, min: number, max: number): string {
  const ratio = (precio - min) / (max - min)
  if (ratio < 0.2) return '#d1fae5'
  if (ratio < 0.4) return '#6ee7b7'
  if (ratio < 0.6) return '#f59e0b'
  if (ratio < 0.8) return '#f97316'
  return '#ef4444'
}

function normalizeStr(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[-\s]+/g, '-')
}

export function MapaMadrid({ distritos }: MapaMadridProps) {
  const router = useRouter()
  const [tooltip, setTooltip] = useState<{ nombre: string; precio: number } | null>(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  const precios = distritos.map((d) => d.precioMedio)
  const minPrecio = Math.min(...precios)
  const maxPrecio = Math.max(...precios)

  function findDistrito(geoName: string): Distrito | undefined {
    const normGeo = normalizeStr(geoName)
    return distritos.find(
      (d) => d.slug === normGeo || normalizeStr(d.nombre) === normalizeStr(geoName)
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
              const color = distrito
                ? getPriceColor(distrito.precioMedio, minPrecio, maxPrecio)
                : '#e2e8f0'

              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth={0.5}
                  style={{
                    default: { outline: 'none', cursor: 'pointer' },
                    hover: { outline: 'none', opacity: 0.8 },
                    pressed: { outline: 'none' },
                  }}
                  onMouseEnter={(e) => {
                    if (distrito) {
                      setTooltip({ nombre: distrito.nombre, precio: distrito.precioMedio })
                      setTooltipPos({ x: e.clientX, y: e.clientY })
                    }
                  }}
                  onMouseMove={(e) => setTooltipPos({ x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setTooltip(null)}
                  onClick={() => distrito && router.push(`/barrios/${distrito.slug}`)}
                />
              )
            })
          }
        </Geographies>
      </ComposableMap>

      {tooltip && (
        <div
          className="fixed z-50 bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-sm pointer-events-none"
          style={{ left: tooltipPos.x + 12, top: tooltipPos.y - 40 }}
        >
          <p className="font-bold text-slate-900">{tooltip.nombre}</p>
          <p className="text-emerald-600 font-semibold">
            {tooltip.precio.toLocaleString('es-ES')} €/m²
          </p>
        </div>
      )}

      <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
        <span>{minPrecio.toLocaleString('es-ES')} €</span>
        <div className="flex-1 h-2 rounded-full bg-gradient-to-r from-emerald-200 via-amber-400 to-red-500" />
        <span>{maxPrecio.toLocaleString('es-ES')} €</span>
      </div>
    </div>
  )
}
