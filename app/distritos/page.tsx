import type { Metadata } from 'next'
import { getDistritos } from '@/lib/data'
import { DistritosTable } from '@/components/data/DistritosTable'

export const metadata: Metadata = {
  title: 'Precio m² por Distritos Madrid 2026',
  description:
    'Precios de vivienda por distrito en Madrid: precio m², alquiler, rentabilidad y variación anual. Los 21 distritos con datos verificados de 2026.',
}

export default function DistritosPage() {
  const distritos = getDistritos()
  const ordenados = [...distritos].sort(
    (a, b) => (b.precioMedio ?? 0) - (a.precioMedio ?? 0),
  )

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <header className="pb-8 mb-2 border-b border-slate-200">
        <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400 font-bold mb-3">
          Catálogo · {distritos.length} distritos
        </p>
        <h1
          className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-[1.05] mb-3"
          style={{ textWrap: 'balance' }}
        >
          Los {distritos.length} distritos de Madrid, comparados.
        </h1>
        <p className="text-slate-500 text-base max-w-2xl">
          Precio €/m², variación interanual, alquiler, rentabilidad bruta y transacciones del último año.
          Ordena por cualquier columna, busca por nombre.
        </p>
      </header>

      <DistritosTable distritos={ordenados} />

      <p className="mt-6 text-xs text-slate-400 flex items-center justify-between">
        <span>
          {distritos.length} distritos · datos de <code className="font-mono text-slate-500">data/distritos.json</code>
        </span>
      </p>
    </main>
  )
}
