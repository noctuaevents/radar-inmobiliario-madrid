import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, TrendingUp, TrendingDown, Minus, AlertCircle } from 'lucide-react'
import {
  getDistritos,
  getDistritoBySlug,
  getBarriosByDistrito,
  generateMockHistorial,
} from '@/lib/data'
import { mesAnio } from '@/lib/format'
import { PriceChart } from '@/components/data/PriceChart'
import { CalculadoraRentabilidad } from '@/components/herramientas/CalculadoraRentabilidad'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getDistritos().map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const distrito = getDistritoBySlug(slug)
  if (!distrito) return {}
  return {
    title: `${distrito.nombre} · Análisis del distrito`,
    description: `Análisis del mercado inmobiliario en ${distrito.nombre}: ${distrito.precioMedio.toLocaleString('es-ES')} €/m² con variación del ${distrito.variacionAnual > 0 ? '+' : ''}${distrito.variacionAnual}% interanual.`,
  }
}

function clasificacionMercado(variacion: number): string {
  if (variacion >= 5)  return 'en fuerte expansión'
  if (variacion >= 2)  return 'al alza'
  if (variacion >= -1) return 'estable'
  if (variacion >= -3) return 'en ligera corrección'
  return 'en corrección significativa'
}

// Placeholder de noticias por distrito — sustituir por datos reales cuando estén disponibles
function noticiasPlaceholder(nombreDistrito: string) {
  return [
    { categoria: 'Mercado',    titulo: `Evolución del precio €/m² en ${nombreDistrito} durante el último trimestre`, fecha: 'Próximamente' },
    { categoria: 'Urbanismo',  titulo: `Proyectos urbanísticos previstos en ${nombreDistrito} para 2026-2027`,        fecha: 'Próximamente' },
    { categoria: 'Inversión',  titulo: `Perfil del comprador y oportunidades de inversión en ${nombreDistrito}`,       fecha: 'Próximamente' },
    { categoria: 'Movilidad',  titulo: `Cambios en transporte público e infraestructuras en ${nombreDistrito}`,        fecha: 'Próximamente' },
  ]
}

const CAT_STYLES: Record<string, string> = {
  Mercado:   'bg-emerald-50 text-emerald-700 border-emerald-100',
  Urbanismo: 'bg-amber-50 text-amber-700 border-amber-100',
  Inversión: 'bg-violet-50 text-violet-700 border-violet-100',
  Movilidad: 'bg-sky-50 text-sky-700 border-sky-100',
}

export default async function DistritoPage({ params }: Props) {
  const { slug } = await params
  const distrito = getDistritoBySlug(slug)
  if (!distrito) notFound()

  const barrios = getBarriosByDistrito(slug)
  const historial = distrito.precioMedio != null && distrito.variacionAnual != null
    ? generateMockHistorial(distrito.precioMedio, distrito.variacionAnual)
    : []
  const variacion = distrito.variacionAnual ?? 0
  const positiva = variacion >= 2
  const negativa = variacion <= -1
  const TrendIcon = positiva ? TrendingUp : negativa ? TrendingDown : Minus
  const trendColor = positiva
    ? 'text-emerald-600'
    : negativa
      ? 'text-rose-500'
      : 'text-slate-500'
  const trendBg = positiva
    ? 'bg-emerald-50 border-emerald-100'
    : negativa
      ? 'bg-rose-50 border-rose-100'
      : 'bg-slate-50 border-slate-100'

  const noticias = noticiasPlaceholder(distrito.nombre)

  return (
    <div className="bg-stone-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
        {/* Breadcrumb */}
        <nav className="text-xs text-slate-400 mb-6 flex items-center gap-1.5">
          <Link href="/" className="hover:text-emerald-600 inline-flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            Inicio
          </Link>
          <span>/</span>
          <Link href="/distritos" className="hover:text-emerald-600">
            Distritos
          </Link>
          <span>/</span>
          <span className="text-slate-600">{distrito.nombre}</span>
        </nav>

        {/* Banner datos pendientes */}
        {!distrito.ultimaActualizacion && (
          <div className="mb-6 flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm">
            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <div className="text-amber-800">
              <strong>Datos pendientes de revisión.</strong> Los precios y la variación
              anual de este distrito aún no se han contrastado con la última ronda de fuentes públicas
              (Idealista, Fotocasa, prensa sectorial). Se actualizarán próximamente.
            </div>
          </div>
        )}

        {/* Hero */}
        <header className="mb-10">
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2">
            Distrito · Madrid
          </p>
          <div className="flex flex-wrap items-end gap-4 justify-between">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
              {distrito.nombre}
            </h1>
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${trendBg}`}>
              <TrendIcon className={`w-4 h-4 ${trendColor}`} />
              <span className={`text-sm font-semibold tabular-nums ${trendColor}`}>
                {variacion > 0 ? '+' : ''}
                {variacion.toFixed(1)}% interanual
              </span>
            </div>
          </div>
          <p className="text-slate-500 mt-4 text-base max-w-2xl">
            Mercado <strong className="text-slate-700">{clasificacionMercado(variacion)}</strong>.
            {distrito.nombre} ocupa el puesto #{distrito.ranking} en precio medio €/m² de Madrid,
            con {distrito.barrios.length} {distrito.barrios.length === 1 ? 'barrio' : 'barrios'} catalogados.
          </p>
        </header>

        {/* KPIs */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { value: `${distrito.precioMedio.toLocaleString('es-ES')} €`, label: '€/m² medio' },
            {
              value: `${variacion > 0 ? '+' : ''}${variacion.toFixed(1)}%`,
              label: 'Variación anual',
              accent: trendColor,
            },
            { value: `#${distrito.ranking}`, label: 'Ranking €/m²' },
            { value: String(distrito.barrios.length), label: 'Barrios' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >
              <p className={`text-2xl font-bold tabular-nums tracking-tight ${kpi.accent ?? 'text-slate-900'}`}>
                {kpi.value}
              </p>
              <p className="text-slate-500 text-xs mt-1 uppercase tracking-wider">{kpi.label}</p>
            </div>
          ))}
        </section>

        {/* Grid principal: análisis + noticias */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Análisis del distrito (2/3) */}
          <section className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                Evolución del precio €/m²
              </h2>
              <PriceChart data={historial} nombre={distrito.nombre} />
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex items-baseline justify-between gap-4 mb-3">
                <h2 className="text-lg font-bold text-slate-900">
                  Análisis del distrito
                </h2>
                {distrito.ultimaActualizacion && (
                  <p className="text-xs text-slate-400 tabular-nums shrink-0">
                    Datos {mesAnio(distrito.ultimaActualizacion)}
                  </p>
                )}
              </div>
              <div className="space-y-3 text-slate-600 leading-relaxed text-sm">
                <p>
                  El distrito de <strong>{distrito.nombre}</strong> presenta actualmente un precio
                  medio de <strong className="tabular-nums">{distrito.precioMedio.toLocaleString('es-ES')} €/m²</strong>,
                  situándose en la posición #{distrito.ranking} del ranking de Madrid por precio.
                </p>
                {distrito.perfil ? (
                  <p>{distrito.perfil}</p>
                ) : (
                  <p className="text-slate-400 italic">
                    Análisis pormenorizado del distrito en preparación: perfil de zona, demanda de alquiler,
                    obras previstas, infraestructuras en desarrollo y valoración de oportunidades de inversión.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Sidebar noticias (1/3) */}
          <aside className="lg:col-span-1">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden sticky top-6">
              <div className="px-5 py-4 border-b border-slate-100">
                <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
                  Noticias del distrito
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Contenido pendiente de publicación
                </p>
              </div>
              <ul className="divide-y divide-slate-100">
                {noticias.map((n, i) => (
                  <li key={i} className="px-5 py-4 opacity-90">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`inline-flex items-center text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full border ${CAT_STYLES[n.categoria]}`}
                      >
                        {n.categoria}
                      </span>
                      <span className="text-xs text-slate-300 ml-auto tabular-nums">
                        {n.fecha}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 leading-snug">{n.titulo}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Calculadora de rentabilidad */}
        {/* precioInicial: precioMedio (€/m²) × 80 m² = precio total de piso tipo */}
        <section className="mb-12">
          <CalculadoraRentabilidad
            precioInicial={distrito.precioMedio * 80}
            contexto={distrito.nombre}
          />
        </section>

        {/* Barrios del distrito */}
        {barrios.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-5 tracking-tight">
              Barrios de {distrito.nombre}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {barrios.map((b) => {
                const subiendo = (b.variacionAnual ?? 0) >= 0
                return (
                  <Link
                    key={b.slug}
                    href={`/barrios/${b.slug}`}
                    className="bg-white border border-slate-200 rounded-xl p-4 hover:border-emerald-300 hover:shadow-sm transition-all group"
                  >
                    <p className="font-semibold text-slate-900 text-sm mb-1.5 group-hover:text-emerald-700">
                      {b.nombre}
                    </p>
                    <p className="text-lg font-bold text-slate-900 tabular-nums">
                      {b.precioMedio != null ? b.precioMedio.toLocaleString('es-ES') : '—'}
                      <span className="text-xs font-normal text-slate-400 ml-0.5">€/m²</span>
                    </p>
                    <p className={`text-xs font-semibold tabular-nums mt-1 ${subiendo ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {b.variacionAnual != null ? `${subiendo ? '+' : ''}${b.variacionAnual.toFixed(1)}%` : '—'}
                    </p>
                  </Link>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
