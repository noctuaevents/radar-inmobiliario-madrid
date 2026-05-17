import type { Metadata } from 'next'
import { getArticulos } from '@/lib/mdx'
import { ArticuloCard } from '@/components/data/ArticuloCard'

export const metadata: Metadata = {
  title: 'Artículos',
  description:
    'Análisis del mercado inmobiliario de Madrid: precios, tendencias y barrios emergentes.',
}

export default function ArticulosPage() {
  const articulos = getArticulos()

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-2">Análisis y artículos</h1>
      <p className="text-slate-500 mb-8">
        Inteligencia inmobiliaria sobre Madrid: datos, tendencias y contexto.
      </p>
      {articulos.length === 0 ? (
        <p className="text-slate-400">No hay artículos publicados todavía.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articulos.map((a) => (
            <ArticuloCard key={a.slug} articulo={a} />
          ))}
        </div>
      )}
    </div>
  )
}
