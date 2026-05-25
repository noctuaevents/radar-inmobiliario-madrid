import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  getDistritos,
  getDistritoBySlug,
  getBarrioBySlug,
  getBarriosByDistrito,
  generateMockHistorial,
} from '@/lib/data'
import { PriceBadge } from '@/components/data/PriceBadge'
import { PriceChart } from '@/components/data/PriceChart'
import { UltimasNoticias } from '@/components/data/UltimasNoticias'
import Link from 'next/link'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getDistritos().flatMap((d) => [d.slug, ...d.barrios].map((slug) => ({ slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const barrio = getBarrioBySlug(slug)
  const distrito = getDistritoBySlug(slug)
  const entidad = barrio ?? distrito
  if (!entidad) return {}
  const precioText = entidad.precioMedio != null ? entidad.precioMedio.toLocaleString('es-ES') : '—'
  const variacionText = entidad.variacionAnual != null ? `${entidad.variacionAnual > 0 ? '+' : ''}${entidad.variacionAnual}%` : '—'
  const tipo = barrio ? 'Barrio' : 'Distrito'
  const title = `${entidad.nombre} Madrid: Precio m² 2026`
  const description = `${tipo} ${entidad.nombre}: ${precioText} €/m² con variación del ${variacionText} interanual. Datos reales mayo 2026.`
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://radarinmobiliario.es/${barrio ? 'barrios' : 'distritos'}/${slug}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

export default async function BarrioPage({ params }: Props) {
  const { slug } = await params
  const barrio = getBarrioBySlug(slug)
  const distrito = getDistritoBySlug(slug)
  const entidad = barrio ?? distrito
  if (!entidad) notFound()

  const historial = entidad.precioMedio != null && entidad.variacionAnual != null
    ? generateMockHistorial(entidad.precioMedio, entidad.variacionAnual)
    : []
  const distritoParent = barrio ? getDistritoBySlug(barrio.distrito) : null
  const barriosDelDistrito = distrito ? getBarriosByDistrito(slug).slice(0, 6) : []

  const breadcrumbItems: Array<{ '@type': string; position: number; name: string; item: string }> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Inicio',
      item: 'https://radarinmobiliario.es',
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Distritos',
      item: 'https://radarinmobiliario.es/distritos',
    },
  ]

  if (distritoParent) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: distritoParent.nombre,
      item: `https://radarinmobiliario.es/distritos/${distritoParent.slug}`,
    })
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 4,
      name: entidad.nombre,
      item: `https://radarinmobiliario.es/barrios/${slug}`,
    })
  } else {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: entidad.nombre,
      item: `https://radarinmobiliario.es/barrios/${slug}`,
    })
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-slate-400 mb-6 flex items-center gap-1">
        <Link href="/distritos" className="hover:text-emerald-600">
          Distritos
        </Link>
        {distritoParent && (
          <>
            <span>/</span>
            <Link href={`/barrios/${distritoParent.slug}`} className="hover:text-emerald-600">
              {distritoParent.nombre}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-slate-600">{entidad.nombre}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium mb-1">
            {barrio ? 'Barrio' : 'Distrito'}
          </p>
          <h1 className="text-4xl font-black text-slate-900">{entidad.nombre}</h1>
        </div>
        <PriceBadge variacion={entidad.variacionAnual} className="text-sm px-3 py-1" />
      </div>

      {/* Price highlight */}
      <div className="bg-emerald-50 rounded-2xl p-6 mb-8 flex gap-8">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Precio medio</p>
          <p className="text-4xl font-black text-slate-900">
            {entidad.precioMedio?.toLocaleString('es-ES') ?? '—'}
            <span className="text-lg font-normal text-slate-400 ml-1">€/m²</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Variación anual</p>
          <p className="text-4xl font-black text-emerald-600">
            {entidad.variacionAnual != null ? `${entidad.variacionAnual > 0 ? '+' : ''}${entidad.variacionAnual}%` : '—'}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="border border-slate-200 rounded-2xl p-6 mb-8">
        <PriceChart data={historial} nombre={entidad.nombre} />
      </div>

      {/* Description */}
      {barrio && (
        <div className="mb-8">
          <h2 className="font-bold text-slate-900 mb-2">Sobre {barrio.nombre}</h2>
          <p className="text-slate-600 leading-relaxed">{barrio.descripcion}</p>
        </div>
      )}

      {/* Barrios del distrito (when viewing a district) */}
      {barriosDelDistrito.length > 0 && (
        <div>
          <h2 className="font-bold text-slate-900 mb-4">Barrios de {entidad.nombre}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {barriosDelDistrito.map((b) => (
              <Link
                key={b.slug}
                href={`/barrios/${b.slug}`}
                className="border border-slate-200 rounded-xl p-4 hover:border-emerald-300 hover:bg-emerald-50 transition-all"
              >
                <p className="font-semibold text-slate-900 text-sm mb-1">{b.nombre}</p>
                <p className="text-lg font-bold text-slate-900">
                  {b.precioMedio != null ? `${b.precioMedio.toLocaleString('es-ES')} €` : '—'}
                </p>
                <PriceBadge variacion={b.variacionAnual} className="mt-1" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <section className="mt-10">
        <UltimasNoticias
          distritoSlug={barrio ? barrio.distrito : distrito?.slug}
          barrioSlug={barrio?.slug}
          limit={5}
        />
      </section>
      </div>
    </>
  )
}
