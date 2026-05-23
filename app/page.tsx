import type { Metadata } from 'next'
import Link from 'next/link'
import { getDistritos } from '@/lib/data'
import { HeroPortada } from '@/components/layout/HeroPortada'
import { MapaMadridHero } from '@/components/map/MapaMadridHero'
import { MacroTicker } from '@/components/data/MacroTicker'
import { DistritoHeatmap } from '@/components/data/DistritoHeatmap'
import { MoverSpotlightCard } from '@/components/data/MoverSpotlightCard'
import { NoticiasDestacadas } from '@/components/data/NoticiasDestacadas'
import { NewsletterForm } from '@/components/data/NewsletterForm'
import barriosRaw from '@/data/barrios-detalle.json'
import type { BarrioDetalle } from '@/types/barrio'

const barrios = barriosRaw as BarrioDetalle[]

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Radar Inmobiliario',
  url: 'https://radarinmobiliario.es',
  description:
    'Inteligencia de mercado para el inversor inmobiliario. Precios €/m², rentabilidad y tendencias por distrito y barrio.',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://radarinmobiliario.es/distritos/{search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
}
const conPrecioB = barrios.filter((b) => b.precio_m2_actual != null)
const conVarB = barrios.filter((b) => b.variacion_anual_pct != null)

const masSuben = [...conVarB]
  .sort((a, b) => (b.variacion_anual_pct ?? 0) - (a.variacion_anual_pct ?? 0))
  .slice(0, 5)
const masBaratos = [...conPrecioB]
  .sort((a, b) => (a.precio_m2_actual ?? 0) - (b.precio_m2_actual ?? 0))
  .slice(0, 5)

export const metadata: Metadata = {
  title: 'Radar Inmobiliario — Precio m² por Distrito y Barrio Madrid 2026',
  description: 'Precios de vivienda y alquiler en Madrid por distrito y barrio. Rankings, comparador y análisis del mercado inmobiliario. Datos verificados abril 2026.',
}

const PINNED_SPOTLIGHT_SLUG = 'san-blas-canillejas'

export default function HomePage() {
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />

      {/* ── HERO PORTADA ─────────────────────────────────────────────── */}
      <HeroPortada numDistritos={distritos.length} numBarrios={barrios.length} />

      {/* ── TICKER MACRO ─────────────────────────────────────────────── */}
      <div id="contenido">
        <MacroTicker />
      </div>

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
                <div style={{ height: 580 }}>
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
