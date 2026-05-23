import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://radarinmobiliario.es'
  ),
  title: {
    default: 'Radar Inmobiliario',
    template: '%s · Radar Inmobiliario',
  },
  description:
    'Inteligencia de mercado para el inversor inmobiliario. Precios €/m², rentabilidad y tendencias por distrito y barrio.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    siteName: 'Radar Inmobiliario',
    locale: 'es_ES',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@RadarInmobiliario',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-white text-slate-900 antialiased`}>
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
