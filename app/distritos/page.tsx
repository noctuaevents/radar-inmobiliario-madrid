import type { Metadata } from 'next'
import { getDistritos } from '@/lib/data'
import { DistritoCard } from '@/components/data/DistritoCard'

export const metadata: Metadata = {
  title: 'Distritos',
  description: 'Precio medio del m² en los 21 distritos de Madrid con variación interanual.',
}

export default function DistritosPage() {
  const distritos = getDistritos()

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-2">Los 21 distritos de Madrid</h1>
      <p className="text-slate-500 mb-8">
        Precio medio de la vivienda en compraventa por distrito, con variación interanual.
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {distritos.map((d) => (
          <DistritoCard key={d.slug} distrito={d} />
        ))}
      </div>
    </div>
  )
}
