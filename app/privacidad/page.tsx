import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Política de privacidad' }

export default function PrivacidadPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 prose prose-slate">
      <h1>Política de privacidad</h1>
      <p>
        En cumplimiento del Reglamento (UE) 2016/679 (RGPD), informamos sobre el tratamiento de
        datos personales en este sitio.
      </p>
      <h2>Datos recogidos</h2>
      <p>
        Únicamente recogemos la dirección de correo electrónico cuando el usuario se suscribe
        voluntariamente a la newsletter.
      </p>
      <h2>Finalidad</h2>
      <p>
        El email se utiliza exclusivamente para el envío de la newsletter informativa. No se cede a
        terceros ni se usa con fines comerciales.
      </p>
      <h2>Derechos</h2>
      <p>
        El usuario puede ejercer sus derechos de acceso, rectificación, supresión y oposición
        escribiendo a hola@radarinmobiliario.es.
      </p>
    </div>
  )
}
