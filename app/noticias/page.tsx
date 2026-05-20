import type { Metadata } from 'next'
import { getNoticias, getNoticiasByCategoria } from '@/lib/noticias'
import type { NoticiaCategoria } from '@/types/noticias'
import { NoticiaCard } from '@/components/data/NoticiaCard'
import { FiltroDistritoChips } from '@/components/data/FiltroDistritoChips'
import { FiltroCategoriaChips } from '@/components/data/FiltroCategoriaChips'

export const metadata: Metadata = {
  title: 'Noticias',
  description: 'Actualidad del mercado inmobiliario de Madrid: precios, normativa y movimientos por distrito.',
}

interface Props {
  searchParams: Promise<{ categoria?: string }>
}

const VALID_CATEGORIAS: Set<string> = new Set(['mercado', 'profesional'])

export default async function NoticiasPage({ searchParams }: Props) {
  const { categoria } = await searchParams
  const categoriaFiltro =
    categoria && VALID_CATEGORIAS.has(categoria) ? (categoria as NoticiaCategoria) : undefined

  const noticias = categoriaFiltro
    ? getNoticiasByCategoria(categoriaFiltro)
    : getNoticias()

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-black text-slate-900 mb-2">Noticias</h1>
        <p className="text-slate-500">
          Actualidad del mercado inmobiliario de Madrid, cruzada con los datos del radar.
        </p>
      </header>

      <FiltroDistritoChips />
      <FiltroCategoriaChips selected={categoriaFiltro} />

      {noticias.length === 0 ? (
        <p className="text-slate-400">No hay noticias para este filtro.</p>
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
