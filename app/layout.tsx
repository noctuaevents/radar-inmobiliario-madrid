import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://radar-inmobiliario-madrid.vercel.app'
  ),
  title: {
    default: 'Radar Inmobiliario Madrid',
    template: '%s · Radar Inmobiliario Madrid',
  },
  description:
    'Inteligencia inmobiliaria sobre Madrid. Precios por distrito y barrio, rankings y análisis de mercado.',
  openGraph: {
    siteName: 'Radar Inmobiliario Madrid',
    locale: 'es_ES',
    type: 'website',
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
