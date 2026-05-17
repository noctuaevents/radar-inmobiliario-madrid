import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Aviso legal' }

export default function AvisoLegalPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 prose prose-slate">
      <h1>Aviso legal</h1>
      <p>
        En cumplimiento de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la
        Información y Comercio Electrónico, se informa que el titular de este sitio web es Radar
        Inmobiliario Madrid.
      </p>
      <h2>Responsabilidad</h2>
      <p>
        Los datos publicados en este sitio tienen carácter informativo y orientativo. No constituyen
        asesoramiento financiero, fiscal ni inmobiliario. El usuario asume la responsabilidad
        derivada del uso de la información.
      </p>
      <h2>Propiedad intelectual</h2>
      <p>
        Los contenidos, análisis y elaboraciones propias de este sitio están protegidos por derechos
        de autor. Se permite la reproducción parcial citando la fuente.
      </p>
    </div>
  )
}
