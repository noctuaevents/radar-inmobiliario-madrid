import type { Metadata } from 'next'
import { getDistritoBySlug, getDistritos } from '@/lib/data'
import type { Distrito } from '@/types'
import { ComparadorSelector } from '@/components/comparar/ComparadorSelector'
import { ComparadorTabla } from '@/components/comparar/ComparadorTabla'

interface Props {
  searchParams: Promise<{ a?: string; b?: string; c?: string; d?: string }>
}

export const metadata: Metadata = {
  title: 'Comparador de distritos · Madrid',
  description:
    'Compara hasta 4 distritos de Madrid lado a lado: precio €/m², variación anual y ranking.',
}

export default async function ComparadorPage({ searchParams }: Props) {
  const params = await searchParams
  const slugs = [params.a, params.b, params.c, params.d].filter(Boolean) as string[]
  const distritos = slugs
    .map((slug) => getDistritoBySlug(slug))
    .filter((d): d is Distrito => Boolean(d))

  return (
    <div className="bg-stone-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-1">
          Comparador de distritos
        </h1>
        <p className="text-slate-500 text-sm mb-2">
          Selecciona hasta 4 distritos para comparar precio, variación anual y ranking.
        </p>
        <ComparadorSelector
          distritos={getDistritos()}
          seleccion={[params.a, params.b, params.c, params.d]}
        />
        {distritos.length >= 2 ? (
          <ComparadorTabla distritos={distritos} />
        ) : (
          <div className="mt-16 text-center space-y-2">
            <p className="text-lg font-medium text-slate-600">
              Elige al menos 2 distritos para comparar.
            </p>
            <p className="text-sm text-slate-400">
              Usa los desplegables de arriba para seleccionar los distritos.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
