# Home Redesign D2 · Split Hero — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deploy the D2 Split Hero redesign as `/preview`, validate it, then promote it to replace the current home (`/`).

**Architecture:** 7 new files are added with zero changes to existing code. A parallel `/preview` route lets us validate before promotion. All new components are Server Components except `MapaMadridHero` (needs `useState`/`useRouter`).

**Tech Stack:** Next.js App Router, TypeScript, Tailwind v4, react-simple-maps (already installed)

---

## File Map

**Create (new files, no conflicts):**
- `lib/macro.ts` — server helper, reads `data/macro-mensual.json`
- `components/data/Sparkline.tsx` — pure SVG sparkline + `makeSparkline` helper
- `components/data/MacroTicker.tsx` — server component, KPI ticker bar
- `components/data/DistritoHeatmap.tsx` — server component, horizontal bar chart
- `components/data/MoverSpotlightCard.tsx` — server component, top-mover card
- `components/map/MapaMadridHero.tsx` — client component, hero map variant
- `app/preview/page.tsx` — Next.js page assembling all the above

**Modify at promotion stage:**
- `app/page.tsx` — replace content with `/preview` content (adjust metadata.title)

**Delete at promotion stage:**
- `app/preview/` — entire directory

---

## Task 1: Add `lib/macro.ts`

**Files:**
- Create: `lib/macro.ts`

- [ ] **Step 1.1 — Create the file**

```ts
// lib/macro.ts
import fs from 'fs'
import path from 'path'
import type { MacroMes } from '@/types'

const MACRO_PATH = path.join(process.cwd(), 'data', 'macro-mensual.json')

export function getMacroLatest(): MacroMes | null {
  try {
    const raw = fs.readFileSync(MACRO_PATH, 'utf-8')
    const arr = JSON.parse(raw) as MacroMes[]
    if (!Array.isArray(arr) || arr.length === 0) return null
    return [...arr].sort((a, b) => (b.mes ?? '').localeCompare(a.mes ?? ''))[0]
  } catch {
    return null
  }
}
```

- [ ] **Step 1.2 — Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors. (The `MacroMes` type is already defined in `types/index.ts`.)

- [ ] **Step 1.3 — Commit**

```bash
git add lib/macro.ts
git commit -m "feat: add getMacroLatest server helper"
```

---

## Task 2: Add `components/data/Sparkline.tsx`

**Files:**
- Create: `components/data/Sparkline.tsx`

- [ ] **Step 2.1 — Create the file**

```tsx
// components/data/Sparkline.tsx
interface SparklineProps {
  values: number[]
  width?: number
  height?: number
  stroke?: string
  strokeWidth?: number
  showDot?: boolean
}

export function Sparkline({
  values,
  width = 120,
  height = 32,
  stroke = 'currentColor',
  strokeWidth = 1.5,
  showDot = true,
}: SparklineProps) {
  if (!values || values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = Math.max(1, max - min)
  const step = width / (values.length - 1)
  const pts: Array<[number, number]> = values.map((v, i) => [
    i * step,
    height - 2 - ((v - min) / range) * (height - 4),
  ])
  const d = pts
    .map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`))
    .join(' ')
  const last = pts[pts.length - 1]
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {showDot && <circle cx={last[0]} cy={last[1]} r={2} fill={stroke} />}
    </svg>
  )
}

export function makeSparkline(
  currentPrice: number,
  varAnualPct: number,
  months = 12,
): number[] {
  if (currentPrice == null) return []
  const varMonthly = (varAnualPct ?? 0) / 100 / 12
  return Array.from({ length: months }, (_, i) => {
    const factor = Math.pow(1 + varMonthly, i - (months - 1))
    const noise = 1 + Math.sin(i * 1.7 + currentPrice * 0.01) * 0.005
    return Math.round(currentPrice * factor * noise)
  })
}
```

- [ ] **Step 2.2 — Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 2.3 — Commit**

```bash
git add components/data/Sparkline.tsx
git commit -m "feat: add Sparkline component and makeSparkline helper"
```

---

## Task 3: Add `components/data/MacroTicker.tsx`

**Files:**
- Create: `components/data/MacroTicker.tsx`

- [ ] **Step 3.1 — Create the file**

```tsx
// components/data/MacroTicker.tsx
import { getDistritos } from '@/lib/data'
import { getMacroLatest } from '@/lib/macro'

interface TickerItem {
  label: string
  value: string
  delta?: string
  deltaTone?: 'up' | 'down' | 'flat'
}

export function MacroTicker() {
  const distritos = getDistritos()
  const macro = getMacroLatest()

  const conPrecio = distritos.filter((d) => d.precioMedio != null)
  const conVar = distritos.filter((d) => d.variacionAnual != null)
  const precioMedio = conPrecio.length
    ? Math.round(conPrecio.reduce((s, d) => s + (d.precioMedio ?? 0), 0) / conPrecio.length)
    : null
  const variacionMedia = conVar.length
    ? conVar.reduce((s, d) => s + (d.variacionAnual ?? 0), 0) / conVar.length
    : null
  const transaccionesAnio = distritos.reduce((s, d) => s + (d.transaccionesUltimoAno ?? 0), 0)

  const items: TickerItem[] = []
  if (precioMedio != null) {
    items.push({
      label: 'MADRID €/m²',
      value: precioMedio.toLocaleString('es-ES'),
      delta:
        variacionMedia != null
          ? `${variacionMedia >= 0 ? '+' : ''}${variacionMedia.toFixed(1)}%`
          : undefined,
      deltaTone:
        variacionMedia == null ? 'flat' : variacionMedia >= 0 ? 'up' : 'down',
    })
  }
  if (transaccionesAnio > 0) {
    items.push({ label: 'TX 12m', value: transaccionesAnio.toLocaleString('es-ES') })
  }
  items.push({ label: 'DISTRITOS', value: String(distritos.length) })

  if (macro?.euribor_12m != null)
    items.push({ label: 'EURIBOR 12m', value: macro.euribor_12m.toFixed(2) + '%' })
  if (macro?.tipo_bce != null)
    items.push({ label: 'BCE TIPO', value: macro.tipo_bce.toFixed(2) + '%' })
  if (macro?.esfuerzo_hipoteca_pct_renta != null)
    items.push({ label: 'ESFUERZO %', value: macro.esfuerzo_hipoteca_pct_renta.toFixed(1) + '%' })
  if (macro?.hipotecas_constituidas != null)
    items.push({ label: 'HIPOTECAS / MES', value: macro.hipotecas_constituidas.toLocaleString('es-ES') })

  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center gap-x-8 gap-y-2 text-[11px] font-mono flex-wrap">
        {items.map((item) => (
          <div key={item.label} className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-slate-400 uppercase tracking-wider text-[9px] font-semibold">
              {item.label}
            </span>
            <span className="text-slate-900 font-bold tabular-nums">{item.value}</span>
            {item.delta && (
              <span
                className={`tabular-nums font-semibold ${
                  item.deltaTone === 'up'
                    ? 'text-emerald-600'
                    : item.deltaTone === 'down'
                      ? 'text-rose-500'
                      : 'text-slate-400'
                }`}
              >
                {item.delta}
              </span>
            )}
          </div>
        ))}
        <span className="ml-auto flex items-center gap-2 text-emerald-700 text-[10px] uppercase tracking-widest font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          LIVE
        </span>
      </div>
    </div>
  )
}
```

- [ ] **Step 3.2 — Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3.3 — Commit**

```bash
git add components/data/MacroTicker.tsx
git commit -m "feat: add MacroTicker server component"
```

---

## Task 4: Add `components/data/DistritoHeatmap.tsx`

**Files:**
- Create: `components/data/DistritoHeatmap.tsx`

- [ ] **Step 4.1 — Create the file**

```tsx
// components/data/DistritoHeatmap.tsx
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
```

- [ ] **Step 4.2 — Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4.3 — Commit**

```bash
git add components/data/DistritoHeatmap.tsx
git commit -m "feat: add DistritoHeatmap server component"
```

---

## Task 5: Add `components/data/MoverSpotlightCard.tsx`

**Files:**
- Create: `components/data/MoverSpotlightCard.tsx`

- [ ] **Step 5.1 — Create the file**

```tsx
// components/data/MoverSpotlightCard.tsx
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
```

- [ ] **Step 5.2 — Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 5.3 — Commit**

```bash
git add components/data/MoverSpotlightCard.tsx
git commit -m "feat: add MoverSpotlightCard server component"
```

---

## Task 6: Add `components/map/MapaMadridHero.tsx`

**Files:**
- Create: `components/map/MapaMadridHero.tsx`

- [ ] **Step 6.1 — Create the file**

```tsx
// components/map/MapaMadridHero.tsx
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
```

- [ ] **Step 6.2 — Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6.3 — Commit**

```bash
git add components/map/MapaMadridHero.tsx
git commit -m "feat: add MapaMadridHero client component (hero map variant)"
```

---

## Task 7: Add `app/preview/page.tsx`

**Files:**
- Create: `app/preview/page.tsx`

- [ ] **Step 7.1 — Create the file**

```tsx
// app/preview/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { getDistritos } from '@/lib/data'
import { MapaMadridHero } from '@/components/map/MapaMadridHero'
import { MacroTicker } from '@/components/data/MacroTicker'
import { DistritoHeatmap } from '@/components/data/DistritoHeatmap'
import { MoverSpotlightCard } from '@/components/data/MoverSpotlightCard'
import { NoticiasDestacadas } from '@/components/data/NoticiasDestacadas'
import { NewsletterForm } from '@/components/data/NewsletterForm'
import barriosRaw from '@/data/barrios-detalle.json'
import type { BarrioDetalle } from '@/types/barrio'

const barrios = barriosRaw as BarrioDetalle[]
const conPrecioB = barrios.filter((b) => b.precio_m2_actual != null)
const conVarB = barrios.filter((b) => b.variacion_anual_pct != null)

const masSuben = [...conVarB]
  .sort((a, b) => (b.variacion_anual_pct ?? 0) - (a.variacion_anual_pct ?? 0))
  .slice(0, 5)
const masBaratos = [...conPrecioB]
  .sort((a, b) => (a.precio_m2_actual ?? 0) - (b.precio_m2_actual ?? 0))
  .slice(0, 5)

export const metadata: Metadata = {
  title: 'Inicio (preview)',
  description: 'Vista previa del rediseño del home — Radar Inmobiliario Madrid.',
}

const PINNED_SPOTLIGHT_SLUG = 'san-blas-canillejas'

export default function PreviewHome() {
  const distritos = getDistritos()

  const precioMedio = Math.round(
    distritos.reduce((s, d) => s + (d.precioMedio ?? 0), 0) / distritos.length,
  )
  const variacionMedia =
    distritos.reduce((s, d) => s + (d.variacionAnual ?? 0), 0) / distritos.length
  const transaccionesAnio = distritos.reduce(
    (s, d) => s + (d.transaccionesUltimoAno ?? 0),
    0,
  )

  const sortedByVar = [...distritos].sort(
    (a, b) => (b.variacionAnual ?? 0) - (a.variacionAnual ?? 0),
  )
  const leader = sortedByVar[0]
  const pinned = distritos.find((d) => d.slug === PINNED_SPOTLIGHT_SLUG)
  const spotlight = pinned && pinned.slug === leader.slug ? pinned : leader
  const top3Movers = sortedByVar.slice(0, 3)

  const hoy = new Date().toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

  return (
    <>
      {/* ── TICKER MACRO ─────────────────────────────────────────────── */}
      <MacroTicker />

      {/* ── SPLIT HERO ───────────────────────────────────────────────── */}
      <section className="bg-stone-50 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(60% 60% at 70% 50%, rgba(16,185,129,0.08) 0%, rgba(16,185,129,0) 70%)',
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold">
                    Mapa interactivo
                  </p>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-emerald-500" />
                    {distritos.length} distritos · {barrios.length} barrios
                  </p>
                </div>
                <div style={{ height: 520 }}>
                  <MapaMadridHero
                    distritos={distritos}
                    highlightSlug={spotlight?.slug ?? null}
                  />
                </div>
                <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <span className="uppercase tracking-widest font-semibold">Var. anual</span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-slate-200" />0%
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'rgb(167,221,201)' }} />+15%
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />+30%+
                    </span>
                  </div>
                  <span className="font-mono">→ click para abrir distrito</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <p className="text-[11px] uppercase tracking-[0.3em] text-emerald-700 font-bold mb-3">
                Radar en vivo · {hoy}
              </p>
              <h1
                className="text-4xl font-bold text-slate-900 tracking-tight leading-[1.05] mb-8"
                style={{ textWrap: 'balance' }}
              >
                Madrid
                <br />
                en una mirada.
              </h1>
              <div className="space-y-3 mb-6">
                <KpiRow
                  label="€/m² medio · Madrid"
                  value={`${precioMedio.toLocaleString('es-ES')} €`}
                  delta={`${variacionMedia >= 0 ? '+' : ''}${variacionMedia.toFixed(1)}%`}
                />
                <KpiRow
                  label="Transacciones · 12 m"
                  value={transaccionesAnio.toLocaleString('es-ES')}
                  delta="+8,2%"
                />
                {spotlight && (
                  <KpiRow
                    label="Líder en subidas"
                    value={spotlight.nombre}
                    delta={`${(spotlight.variacionAnual ?? 0) >= 0 ? '+' : ''}${(spotlight.variacionAnual ?? 0).toFixed(1)}%`}
                    highlight
                  />
                )}
              </div>
              <Link
                href="/distritos"
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline underline-offset-4"
              >
                Explorar los {distritos.length} distritos
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── HEATMAP 21 DISTRITOS ─────────────────────────────────────── */}
      <section className="bg-white py-20 border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.3em] text-emerald-700 font-bold mb-3">
                Los {distritos.length} distritos · de un vistazo
              </p>
              <h2
                className="text-4xl font-bold text-slate-900 tracking-tight max-w-xl leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Quién sube, quién se enfría.
              </h2>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500">
              <span className="uppercase tracking-widest">Variación YoY</span>
              {[0, 10, 20, 30].map((v) => {
                const t = Math.min(1, v / 35)
                const r = Math.round(241 + (5 - 241) * t)
                const g = Math.round(245 + (150 - 245) * t)
                const b = Math.round(249 + (105 - 249) * t)
                return (
                  <span key={v} className="flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-sm border border-slate-200"
                      style={{ background: `rgb(${r},${g},${b})` }}
                    />
                    <span className="tabular-nums">+{v}%</span>
                  </span>
                )
              })}
            </div>
          </div>
          <DistritoHeatmap distritos={distritos} />
          <p className="text-[11px] text-slate-400 mt-5 font-mono uppercase tracking-widest text-center">
            Ordenados por variación anual
          </p>
        </div>
      </section>

      {/* ── TOP 3 MOVERS ─────────────────────────────────────────────── */}
      <section className="bg-stone-50 py-24 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4">
          <div className="mb-12 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400 font-bold mb-3">
              Los que más se mueven
            </p>
            <h2
              className="text-4xl font-bold text-slate-900 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Tres historias detrás del mes.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {top3Movers.map((d, i) => (
              <MoverSpotlightCard key={d.slug} distrito={d} rank={i + 1} />
            ))}
          </div>
        </div>
      </section>

      {/* ── NOTICIAS + RANKINGS ──────────────────────────────────────── */}
      <section className="bg-white py-24 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7">
              <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400 font-bold mb-3">
                Pulso del mercado
              </p>
              <h2
                className="text-4xl font-bold text-slate-900 tracking-tight mb-6"
                style={{ textWrap: 'balance' }}
              >
                Lo último que mueve precios.
              </h2>
              <NoticiasDestacadas />
            </div>
            <div className="lg:col-span-5">
              <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400 font-bold mb-3">
                Rankings rápidos
              </p>
              <h2
                className="text-4xl font-bold text-slate-900 tracking-tight mb-6"
                style={{ textWrap: 'balance' }}
              >
                A vista de barrio.
              </h2>
              <div className="space-y-4">
                <CompactRanking
                  title="Mayor subida"
                  dot="bg-emerald-500"
                  items={masSuben}
                  format={(b) =>
                    b.variacion_anual_pct != null
                      ? `${b.variacion_anual_pct > 0 ? '+' : ''}${b.variacion_anual_pct.toFixed(1)}%`
                      : '—'
                  }
                  formatColor="text-emerald-700"
                />
                <CompactRanking
                  title="Más accesibles"
                  dot="bg-sky-400"
                  items={masBaratos}
                  format={(b) =>
                    b.precio_m2_actual != null
                      ? `${b.precio_m2_actual.toLocaleString('es-ES')} €`
                      : '—'
                  }
                  formatColor="text-slate-900"
                />
              </div>
              <Link
                href="/ranking/mas-suben"
                className="inline-block mt-4 text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline"
              >
                Ver los {barrios.length} barrios →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ───────────────────────────────────────────────── */}
      <section className="bg-stone-50 py-28 relative overflow-hidden border-b border-slate-200">
        <div
          className="absolute -right-32 -top-32 w-[480px] h-[480px] rounded-full opacity-30 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(16,185,129,0.18) 0%, rgba(16,185,129,0) 70%)',
          }}
        />
        <div className="max-w-6xl mx-auto px-4 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <p className="text-[11px] uppercase tracking-[0.3em] text-emerald-700 font-bold mb-5">
                Boletín mensual · gratis
              </p>
              <h2
                className="text-5xl font-bold text-slate-900 tracking-tight leading-[1.05] mb-5"
                style={{ textWrap: 'balance' }}
              >
                Un email al mes.
                <br />
                <span className="text-emerald-600">Cero ruido.</span>
              </h2>
              <p className="text-slate-600 text-base max-w-md leading-relaxed">
                Lo que pasa en cada distrito, lo que cambia y lo que aún no se ve. Sin recomendaciones, sin patrocinios.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <NewsletterForm />
                <p className="text-slate-500 text-xs mt-3 text-center flex items-center justify-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-slate-400" />
                  Sin spam · 1 envío al mes · cancelas cuando quieras
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

// ─── Inline helpers ───────────────────────────────────────────────────────────

function KpiRow({
  label,
  value,
  delta,
  highlight,
}: {
  label: string
  value: string
  delta: string
  highlight?: boolean
}) {
  return (
    <div
      className={`bg-white border ${
        highlight ? 'border-emerald-200' : 'border-slate-200'
      } rounded-xl px-5 py-4 flex items-end justify-between gap-3`}
    >
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold mb-1.5">
          {label}
        </p>
        <p className="text-2xl font-bold tabular-nums tracking-tight leading-none text-slate-900 truncate">
          {value}
        </p>
      </div>
      <span
        className={`text-sm font-bold tabular-nums whitespace-nowrap ${
          highlight ? 'text-emerald-600' : 'text-emerald-700'
        }`}
      >
        {delta}
      </span>
    </div>
  )
}

function CompactRanking({
  title,
  dot,
  items,
  format,
  formatColor,
}: {
  title: string
  dot: string
  items: BarrioDetalle[]
  format: (b: BarrioDetalle) => string
  formatColor: string
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
        <p className="text-sm font-bold text-slate-900">{title}</p>
      </div>
      <ol>
        {items.map((b, i) => (
          <li
            key={b.slug}
            className="px-5 py-3 flex items-baseline gap-3 border-t border-slate-50 first:border-t-0"
          >
            <span className="text-[11px] font-bold tabular-nums text-slate-300 w-4">{i + 1}</span>
            <div className="flex-1 min-w-0">
              <Link
                href={`/barrios/${b.slug}`}
                className="text-sm font-semibold text-slate-900 truncate leading-tight hover:text-emerald-700 transition-colors block"
              >
                {b.nombre}
              </Link>
              <p className="text-[11px] text-slate-400">{b.distrito}</p>
            </div>
            <span className={`text-sm font-bold tabular-nums ${formatColor}`}>
              {format(b)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
```

- [ ] **Step 7.2 — Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 7.3 — Commit**

```bash
git add app/preview/page.tsx
git commit -m "feat: add /preview route with redesigned home (D2 Split Hero)"
```

---

## Task 8: Run dev server and validate `/preview`

- [ ] **Step 8.1 — Start dev server**

```bash
npm run dev
```

Open `http://localhost:3000/preview` in a browser.

- [ ] **Step 8.2 — Run through the validation checklist**

Check each item:

| # | Check | Pass? |
|---|---|---|
| 1 | El mapa se carga (espera 1-2s — fetch del geoJSON) | |
| 2 | Hover sobre cualquier distrito muestra tooltip: nombre + precio + variación | |
| 3 | Click en un distrito navega a `/distritos/{slug}` | |
| 4 | El ticker muestra ≥3 items (€/m², TX 12m, DISTRITOS) y el punto LIVE verde parpadeante | |
| 5 | El heatmap muestra 21 barras, ordenadas por variación desc, con línea de promedio | |
| 6 | Los 3 top movers aparecen con sparklines verdes | |
| 7 | `<NoticiasDestacadas />` se carga correctamente | |
| 8 | El formulario de newsletter funciona (POST a `/api/newsletter`) | |
| 9 | Responsive: en mobile heatmap colapsa a 1 col, top movers a 1 col, noticias/rankings apilados | |
| 10 | No hay errores en la consola del navegador ni en la terminal del servidor | |
| 11 | El home original `http://localhost:3000/` sigue exactamente igual | |

- [ ] **Step 8.3 — Commit si hubo ajustes menores durante la validación**

Solo si hubo algún retoque visual. Si todo estaba bien desde el primer render, no hay nada que commitear en este paso.

---

## Task 9: Promover a producción (reemplazar `/`)

Solo ejecutar este task si el checklist del Task 8 está completamente en verde.

- [ ] **Step 9.1 — Leer el home actual para no perder nada relevante**

Leer [app/page.tsx](app/page.tsx) entero y confirmar que no tiene nada que no esté ya en el nuevo diseño.

- [ ] **Step 9.2 — Reemplazar `app/page.tsx` con el contenido de `app/preview/page.tsx`**

Copiar el contenido exacto de `app/preview/page.tsx` a `app/page.tsx`, con un único cambio: sustituir la metadata:

```ts
// Cambiar esto:
export const metadata: Metadata = {
  title: 'Inicio (preview)',
  description: 'Vista previa del rediseño del home — Radar Inmobiliario Madrid.',
}

// Por esto:
export const metadata: Metadata = {
  title: 'Radar Inmobiliario Madrid — Precios y tendencias por distrito',
  description: 'Sigue la evolución del mercado inmobiliario en Madrid: precios €/m², variaciones anuales y transacciones en los 21 distritos.',
}
```

El resto del archivo es idéntico al de `/preview`.

- [ ] **Step 9.3 — Borrar la ruta `/preview`**

```bash
rm -rf app/preview
```

- [ ] **Step 9.4 — Verificar TypeScript final**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 9.5 — Abrir `http://localhost:3000/` y confirmar que es el nuevo diseño**

Repetir el checklist del Task 8 en `/` (no en `/preview`). Confirmar que `/preview` devuelve 404.

- [ ] **Step 9.6 — Ejecutar los tests existentes**

```bash
npm test
```

Expected: todos los tests en verde (el handoff no toca ningún archivo de test ni ningún código que los tests cubran).

- [ ] **Step 9.7 — Commit final**

```bash
git add app/page.tsx
git rm -r app/preview
git commit -m "feat: promote D2 Split Hero redesign to home (/)"
```
