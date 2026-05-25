import type { Metadata } from 'next'
import { getRankingMasSuben } from '@/lib/data'
import { RankingTable } from '@/components/data/RankingTable'

export const metadata: Metadata = {
  title: 'Distritos que más suben en Madrid 2026: Variación anual del precio',
  description: 'Ranking de los distritos de Madrid con mayor subida de precios inmobiliarios en el último año. Datos de variación anual verificados a mayo 2026.',
}

export default function MasSubenPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-2">Distritos que más suben en Madrid</h1>
      <p className="text-slate-500 mb-8">Ranking por variación interanual del precio del m².</p>
      <RankingTable distritos={getRankingMasSuben()} />
    </div>
  )
}
