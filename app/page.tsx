import type { Metadata } from 'next'
import { getDistritos } from '@/lib/data'
import { getArticulos as getArticulosMdx } from '@/lib/mdx'
import { MapaMadrid } from '@/components/map/MapaMadrid'
import { PriceBadge } from '@/components/data/PriceBadge'
import { ArticuloCard } from '@/components/data/ArticuloCard'
import { NewsletterForm } from '@/components/data/NewsletterForm'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Inicio',
  description:
    'Inteligencia inmobiliaria sobre Madrid. Precios, rankings y análisis por distrito y barrio.',
}

export default function HomePage() {
  const distritos = getDistritos()
  const articulos = getArticulosMdx().slice(0, 3)

  const masCaros = [...distritos].sort((a, b) => b.precioMedio - a.precioMedio).slice(0, 3)
  const masSuben = [...distritos].sort((a, b) => b.variacionAnual - a.variacionAnual).slice(0, 3)
  const masBaratos = [...distritos].sort((a, b) => a.precioMedio - b.precioMedio).slice(0, 3)

  const precioMedio = Math.round(
    distritos.reduce((sum, d) => sum + d.precioMedio, 0) / distritos.length
  )
  const variacionMedia = (
    distritos.reduce((sum, d) => sum + d.variacionAnual, 0) / distritos.length
  ).toFixed(1)

  return (
    <>
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-10 pb-6">
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-2">
          Inteligencia inmobiliaria sobre <span className="text-emerald-600">Madrid</span>
        </h1>
        <p className="text-slate-500 text-lg mb-8 max-w-xl">
          Precios, tendencias y análisis por distrito y barrio. Datos actualizados.
        </p>

        {/* KPI strip */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: '€/m² medio Madrid', value: precioMedio.toLocaleString('es-ES') + ' €' },
            { label: 'Variación interanual', value: `+${variacionMedia}%` },
            { label: 'Distritos analizados', value: distritos.length.toString() },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-emerald-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-black text-slate-900">{kpi.value}</p>
              <p className="text-xs text-slate-500 mt-1">{kpi.label}</p>
            </div>
          ))}
        </div>

        {/* Split: map left, rankings right */}
        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <MapaMadrid distritos={distritos} />
          </div>

          <div className="space-y-8">
            {[
              { title: '💰 Más caros', href: '/ranking/mas-caros', items: masCaros },
              { title: '📈 Más suben', href: '/ranking/mas-suben', items: masSuben },
              { title: '🏷️ Más baratos', href: '/ranking/mas-baratos', items: masBaratos },
            ].map((group) => (
              <div key={group.title}>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="font-bold text-slate-900 text-sm">{group.title}</h2>
                  <Link href={group.href} className="text-xs text-emerald-600 hover:underline">
                    Ver ranking completo →
                  </Link>
                </div>
                <div className="space-y-1">
                  {group.items.map((d, i) => (
                    <Link
                      key={d.slug}
                      href={`/barrios/${d.slug}`}
                      className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-lg hover:bg-emerald-50 transition-colors"
                    >
                      <span className="text-sm text-slate-600">
                        <span className="text-slate-400 mr-2">{i + 1}.</span>
                        {d.nombre}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {d.precioMedio.toLocaleString('es-ES')} €
                        </span>
                        <PriceBadge variacion={d.variacionAnual} />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="bg-emerald-50 border-y border-emerald-100 py-12 mt-10">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Recibe el pulso del mercado cada mes
          </h2>
          <p className="text-slate-500 text-sm mb-6">
            Análisis de precios, barrios emergentes y tendencias en tu bandeja de entrada.
          </p>
          <NewsletterForm />
        </div>
      </section>

      {/* Latest articles */}
      {articulos.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Últimos análisis</h2>
            <Link href="/articulos" className="text-sm text-emerald-600 hover:underline">
              Ver todos →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {articulos.map((a) => (
              <ArticuloCard key={a.slug} articulo={a} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
