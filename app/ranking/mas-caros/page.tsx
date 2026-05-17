import type { Metadata } from 'next'
import { getRankingMasCaros } from '@/lib/data'
import { RankingTable } from '@/components/data/RankingTable'

export const metadata: Metadata = {
  title: 'Distritos más caros',
  description: 'Ranking de los distritos de Madrid con mayor precio por metro cuadrado.',
}

export default function MasCarosPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-2">Distritos más caros</h1>
      <p className="text-slate-500 mb-8">Ranking por precio medio de compraventa en €/m².</p>
      <RankingTable distritos={getRankingMasCaros()} />
    </div>
  )
}
