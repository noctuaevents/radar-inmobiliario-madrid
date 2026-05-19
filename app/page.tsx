import type { Metadata } from 'next'
import { ArrowDown } from 'lucide-react'
import { getDistritos } from '@/lib/data'
import { MapaMadrid } from '@/components/map/MapaMadrid'
import { NoticiasDestacadas } from '@/components/data/NoticiasDestacadas'
import { NewsletterForm } from '@/components/data/NewsletterForm'
import barriosRaw from '@/data/barrios-detalle.json'
import type { BarrioDetalle } from '@/types/barrio'

const barrios = barriosRaw as BarrioDetalle[]

const TOP = 10
const conPrecio = barrios.filter((b) => b.precio_m2_actual != null)
const conVar    = barrios.filter((b) => b.variacion_anual_pct != null)

const masCaros   = [...conPrecio].sort((a, b) => b.precio_m2_actual - a.precio_m2_actual).slice(0, TOP)
const masSuben   = [...conVar].sort((a, b) => b.variacion_anual_pct - a.variacion_anual_pct).slice(0, TOP)
const masBaratos = [...conPrecio].sort((a, b) => a.precio_m2_actual - b.precio_m2_actual).slice(0, TOP)

export const metadata: Metadata = {
  title: 'Inicio',
  description:
    'El radar del mercado inmobiliario en Madrid. Precios, tendencias y análisis por barrio. Sin humo, sin intermediarios.',
}

// ── Ranking block ──────────────────────────────────────────────────────────

type RankingColor = 'amber' | 'emerald' | 'sky'

const COLOR: Record<RankingColor, { header: string; label: string; dot: string; accent: string }> = {
  amber:   { header: 'bg-amber-50 border-amber-100',   label: 'text-amber-700',   dot: 'bg-amber-400',   accent: 'text-amber-600' },
  emerald: { header: 'bg-emerald-50 border-emerald-100', label: 'text-emerald-700', dot: 'bg-emerald-500', accent: 'text-emerald-600' },
  sky:     { header: 'bg-sky-50 border-sky-100',       label: 'text-sky-700',     dot: 'bg-sky-400',     accent: 'text-sky-600' },
}

function RankingBlock({
  title,
  subtitle,
  color,
  items,
  metric,
}: {
  title: string
  subtitle: string
  color: RankingColor
  items: BarrioDetalle[]
  metric: (b: BarrioDetalle) => string
}) {
  const c = COLOR[color]
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
      <div className={`px-5 py-4 border-b ${c.header} flex items-center gap-2`}>
        <span className={`w-2 h-2 rounded-full ${c.dot}`} />
        <div>
          <p className={`text-sm font-semibold ${c.label}`}>{title}</p>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>
      <ul className="divide-y divide-slate-50">
        {items.map((b, i) => {
          const pos = i + 1
          const varPct = b.variacion_anual_pct
          const positivo = (varPct ?? 0) >= 0
          return (
            <li key={b.slug} className="flex items-center gap-3 px-5 py-3.5">
              <span className="w-5 text-center text-xs font-bold text-slate-300 tabular-nums">
                {pos}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{b.nombre}</p>
                <p className={`text-xs font-semibold tabular-nums ${positivo ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {varPct != null ? `${positivo ? '+' : ''}${varPct.toFixed(1)}% interanual` : '— sin datos'}
                </p>
              </div>
              <p className={`text-sm font-bold tabular-nums ${c.accent}`}>
                {metric(b)}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function HomePage() {
  const distritos = getDistritos()
  const precioMedio = Math.round(
    distritos.reduce((s, d) => s + d.precioMedio, 0) / distritos.length,
  )
  const variacionMedia = (
    distritos.reduce((s, d) => s + d.variacionAnual, 0) / distritos.length
  ).toFixed(1)

  return (
    <>
      {/* ── HERO ──────────────────────────────────────────────────────── */}
      <section className="bg-slate-900">
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-28">

          <div className="inline-flex items-center gap-2 bg-emerald-900/50 border border-emerald-800 text-emerald-400 text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-full mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Datos · Madrid · 2026
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-bold text-white tracking-tight max-w-3xl leading-tight mb-5">
            El radar del mercado<br />
            <span className="text-emerald-400">inmobiliario</span> en Madrid
          </h1>

          <p className="text-slate-400 text-lg max-w-lg mb-10 leading-relaxed">
            Precios por barrio, tendencias reales y análisis de mercado.
            Sin humo, sin intermediarios.
          </p>

          {/* KPI strip */}
          <div className="grid grid-cols-3 gap-3 max-w-sm mb-12">
            {[
              { value: `${precioMedio.toLocaleString('es-ES')} €`, label: '€/m² medio', color: 'text-white' },
              { value: `+${variacionMedia}%`, label: 'Var. anual', color: 'text-emerald-400' },
              { value: String(distritos.length), label: 'Distritos', color: 'text-white' },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-center"
              >
                <p className={`text-xl font-bold tabular-nums tracking-tight ${kpi.color}`}>
                  {kpi.value}
                </p>
                <p className="text-slate-500 text-xs mt-1">{kpi.label}</p>
              </div>
            ))}
          </div>

          <a
            href="#newsletter"
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-lg transition-colors text-sm"
          >
            Suscribirse al radar
            <ArrowDown className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* ── MAPA DEL MERCADO ──────────────────────────────────────────── */}
      <section className="bg-stone-50 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="mb-10">
            <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2">
              Radar en vivo
            </p>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Cómo se mueve cada distrito
            </h2>
            <p className="text-slate-500 mt-2 text-base">
              Variación anual de precio €/m² por zona. Pasa el ratón sobre un distrito para ver el detalle.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <MapaMadrid distritos={distritos} />
            </div>
            <div className="lg:col-span-1">
              <NoticiasDestacadas />
            </div>
          </div>
        </div>
      </section>

      {/* ── RANKINGS RÁPIDOS ──────────────────────────────────────────── */}
      <section className="bg-white py-20 border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4">
          <div className="mb-10">
            <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2">
              Por categoría
            </p>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Rankings rápidos
            </h2>
            <p className="text-slate-500 mt-2 text-base">
              Los mismos barrios, tres lecturas distintas del mercado.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <RankingBlock
              title="Más caros"
              subtitle="Por precio actual €/m²"
              color="amber"
              items={masCaros}
              metric={(b) => `${b.precio_m2_actual.toLocaleString('es-ES')} €`}
            />
            <RankingBlock
              title="Mayor subida"
              subtitle="Por variación interanual"
              color="emerald"
              items={masSuben}
              metric={(b) => b.variacion_anual_pct != null ? `${b.variacion_anual_pct > 0 ? '+' : ''}${b.variacion_anual_pct.toFixed(1)}%` : '—'}
            />
            <RankingBlock
              title="Más baratos"
              subtitle="Mayor accesibilidad"
              color="sky"
              items={masBaratos}
              metric={(b) => `${b.precio_m2_actual.toLocaleString('es-ES')} €`}
            />
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ────────────────────────────────────────────────── */}
      <section id="newsletter" className="bg-slate-900 py-24">
        <div className="max-w-xl mx-auto px-4 text-center">
          <p className="text-xs text-emerald-400 uppercase tracking-widest font-semibold mb-4">
            Newsletter
          </p>
          <h2 className="text-3xl font-bold text-white tracking-tight mb-4">
            El pulso del mercado, cada mes
          </h2>
          <p className="text-slate-400 text-base mb-10 leading-relaxed">
            Precios actualizados, barrios emergentes y análisis de tendencias.
            Directo a tu bandeja, sin ruido.
          </p>

          {/* Override input colors for dark background */}
          <div className="[&_input]:bg-slate-800 [&_input]:border-slate-700 [&_input]:text-white [&_input::placeholder]:text-slate-500 [&_input:focus]:ring-emerald-500 [&_input:focus]:border-transparent">
            <NewsletterForm />
          </div>

          <p className="text-slate-600 text-xs mt-6">
            Sin spam. Puedes cancelar cuando quieras.
          </p>
        </div>
      </section>
    </>
  )
}
