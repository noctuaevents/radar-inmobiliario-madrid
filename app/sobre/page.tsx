import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sobre el proyecto',
  description: 'Qué es Radar Inmobiliario, qué fuentes usa y cómo se actualizan los datos de los 21 distritos y 337 barrios de Madrid.',
}

export default function SobrePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 prose prose-slate">
      <h1>Sobre Radar Inmobiliario</h1>
      <p>
        Radar Inmobiliario es una herramienta de inteligencia de mercado para el inversor
        inmobiliario en Madrid. Agrega, en un solo lugar, los indicadores clave —precio
        de venta, precio de alquiler, variación anual y transacciones registrales— para
        los 21 distritos y 337 barrios de la capital.
      </p>
      <p>
        El portal no está pensado para el comprador de primera vivienda que busca su
        hogar, sino para quien analiza activos: comparar zonas, estimar rentabilidad
        bruta y seguir la evolución del mercado con datos verificables.
      </p>

      <h2>Fuentes de datos</h2>
      <p>Cada indicador procede de una fuente específica y documentada:</p>
      <ul>
        <li>
          <strong>Precios de venta (€/m²):</strong> Idealista. Son precios de oferta
          —lo que pide el vendedor en el momento de la publicación—, no precios de
          cierre. El precio real de transacción suele ser inferior, con descuentos que
          en Madrid oscilan habitualmente entre el 3 % y el 10 % según la zona y la
          coyuntura. Tenerlo en cuenta es imprescindible para no sobrevalorar un activo.
        </li>
        <li>
          <strong>Precios de alquiler (€/m²/mes):</strong> Idealista.
        </li>
        <li>
          <strong>Variación anual de precios:</strong> Fotocasa.
        </li>
        <li>
          <strong>Transacciones registrales:</strong> Ayuntamiento de Madrid, estadística
          de compraventas inscritas en el Registro de la Propiedad.
        </li>
      </ul>

      <h2>Frecuencia de actualización</h2>
      <p>
        Los datos se actualizan de forma trimestral, coincidiendo con la publicación de
        los informes de las fuentes anteriores. Cada página indica la fecha de la última
        revisión de los datos que muestra.
      </p>

      <h2>Cobertura</h2>
      <p>
        El portal cubre los 21 distritos municipales de Madrid capital y los 337 barrios
        que los integran según la división administrativa oficial del Ayuntamiento.
      </p>

      <h2>Contacto</h2>
      <p>
        Para consultas, correcciones o sugerencias sobre los datos, escribe a{' '}
        <a href="mailto:zaro.glezz@gmail.com">zaro.glezz@gmail.com</a>.
      </p>
    </div>
  )
}
