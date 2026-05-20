import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDistritos, getDistritoBySlug } from '@/lib/data'
import { getNoticiasByDistrito } from '@/lib/noticias'
import { NoticiaCard } from '@/components/data/NoticiaCard'
import { FiltroDistritoChips } from '@/components/data/FiltroDistritoChips'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getDistritos().map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const d = getDistritoBySlug(slug)
  if (!d) return {}
  return {
    title: `Noticias de ${d.nombre}`,
    description: `Actualidad inmobiliaria del distrito de ${d.nombre} en Madrid.`,
  }
}

export default async function NoticiasPorDistritoPage({ params }: Props) {
  const { slug } = await params
  const distrito = getDistritoBySlug(slug)
  if (!distrito) notFound()
  const noticias = getNoticiasByDistrito(slug)

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-black text-slate-900 mb-2">
          Noticias · {distrito.nombre}
        </h1>
        <p className="text-slate-500">
          Actualidad inmobiliaria que afecta a {distrito.nombre}.
        </p>
      </header>

      <FiltroDistritoChips selected={slug} />

      {noticias.length === 0 ? (
        <p className="text-slate-400">Aún no hay noticias para este distrito.</p>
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
