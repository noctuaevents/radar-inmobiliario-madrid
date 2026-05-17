import type { Metadata } from 'next'
import { NewsletterForm } from '@/components/data/NewsletterForm'

export const metadata: Metadata = {
  title: 'Newsletter',
  description: 'Suscríbete para recibir el análisis mensual del mercado inmobiliario de Madrid.',
}

export default function NewsletterPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <p className="text-emerald-600 font-semibold text-sm uppercase tracking-wider mb-3">
        Newsletter mensual
      </p>
      <h1 className="text-4xl font-black text-slate-900 mb-4">
        El pulso del mercado, en tu email
      </h1>
      <p className="text-slate-500 text-lg mb-8 max-w-md mx-auto">
        Cada mes: análisis de precios, barrios emergentes y tendencias que mueven el mercado
        madrileño.
      </p>
      <NewsletterForm />
      <p className="text-xs text-slate-400 mt-4">Sin spam. Sin publicidad. Cancelación inmediata.</p>
    </div>
  )
}
