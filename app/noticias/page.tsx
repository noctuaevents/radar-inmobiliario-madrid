import type { Metadata } from 'next'
import { NoticiasSection } from '@/components/data/NoticiasSection'

export const metadata: Metadata = {
  title: 'Noticias — Radar Inmobiliario',
  description: 'Noticias del mercado inmobiliario de Madrid: precios, urbanismo, nuevas promociones y normativa. Actualizado semanalmente con fuentes verificadas.',
}

export default function NoticiasPage() {
  return <NoticiasSection />
}
