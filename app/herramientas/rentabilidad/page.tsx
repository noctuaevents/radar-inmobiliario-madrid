import type { Metadata } from 'next'
import { CalculadoraRentabilidad } from '@/components/herramientas/CalculadoraRentabilidad'

export const metadata: Metadata = {
  title: 'Calculadora de rentabilidad por alquiler',
  description:
    'Calcula la rentabilidad bruta de cualquier inmueble en Madrid. Introduce precio de compra y alquiler estimado y obtén el rendimiento anual en segundos.',
}

export default function RentabilidadPage() {
  return (
    <div className="bg-stone-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-10 md:py-14">
        <header className="mb-8">
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2">
            Herramientas
          </p>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-3">
            Calculadora de rentabilidad
          </h1>
          <p className="text-slate-500 text-base max-w-2xl">
            Calcula la rentabilidad estimada de una inversión inmobiliaria con datos de Madrid 2026.
          </p>
        </header>
        <CalculadoraRentabilidad />
      </div>
    </div>
  )
}
