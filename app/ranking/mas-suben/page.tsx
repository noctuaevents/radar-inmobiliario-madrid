import type { Metadata } from 'next'
import { getRankingMasSuben } from '@/lib/data'
import { RankingTable } from '@/components/data/RankingTable'

export const metadata: Metadata = {
  title: 'Distritos que más suben',
  description: 'Ranking de los distritos de Madrid con mayor variación interanual del precio.',
}

export default function MasSubenPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-2">Distritos que más suben</h1>
      <p className="text-slate-500 mb-8">Ranking por variación interanual del precio del m².</p>
      <RankingTable distritos={getRankingMasSuben()} />
    </div>
  )
}
