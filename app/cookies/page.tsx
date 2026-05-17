import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Política de cookies' }

export default function CookiesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 prose prose-slate">
      <h1>Política de cookies</h1>
      <p>
        Este sitio web no utiliza cookies de terceros ni de seguimiento. Las únicas cookies
        presentes son las técnicas estrictamente necesarias para el funcionamiento del sitio (sesión
        Next.js).
      </p>
      <h2>Cookies técnicas</h2>
      <p>
        Son necesarias para la navegación y no requieren consentimiento. No recogen datos personales
        con finalidad comercial.
      </p>
    </div>
  )
}
