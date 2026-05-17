import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sobre el proyecto',
  description: 'Qué es Radar Inmobiliario Madrid y cómo se elaboran los datos.',
}

export default function SobrePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 prose prose-slate">
      <h1>Sobre Radar Inmobiliario Madrid</h1>
      <p>
        Radar Inmobiliario Madrid es un proyecto de inteligencia inmobiliaria independiente que
        analiza los precios del mercado de compraventa en la ciudad de Madrid.
      </p>
      <h2>Metodología</h2>
      <p>
        Los datos se obtienen de fuentes públicas y portales inmobiliarios. Los precios representan
        el valor medio de cierre por metro cuadrado en cada zona durante el período de referencia
        indicado.
      </p>
      <h2>Contacto</h2>
      <p>
        Para consultas, colaboraciones o correcciones, escríbenos a{' '}
        <a href="mailto:hola@radar-madrid.es">hola@radar-madrid.es</a>.
      </p>
    </div>
  )
}
