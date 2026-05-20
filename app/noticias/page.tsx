import type { Metadata } from 'next'
import { getNoticias } from '@/lib/noticias'
import { NoticiaCard } from '@/components/data/NoticiaCard'
import { FiltroDistritoChips } from '@/components/data/FiltroDistritoChips'

export const metadata: Metadata = {
  title: 'Noticias',
  description: 'Actualidad del mercado inmobiliario de Madrid: precios, normativa y movimientos por distrito.',
}

export default function NoticiasPage() {
  const noticias = getNoticias()

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-black text-slate-900 mb-2">Noticias</h1>
        <p className="text-slate-500">
          Actualidad del mercado inmobiliario de Madrid, cruzada con los datos del radar.
        </p>
      </header>

      <FiltroDistritoChips />

      {noticias.length === 0 ? (
        <p className="text-slate-400">No hay noticias publicadas todavía.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {noticias.map((n) => (
            <NoticiaCard key={n.slug} noticia={n} />
          ))}
        </div>
      )}
    </div>
  )
}
