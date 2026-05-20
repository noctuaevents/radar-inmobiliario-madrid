'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X, ChevronDown } from 'lucide-react'

const rankings = [
  { href: '/ranking/mas-caros', label: 'Más caros' },
  { href: '/ranking/mas-suben', label: 'Más suben' },
  { href: '/ranking/mas-baratos', label: 'Más baratos' },
]

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [rankingOpen, setRankingOpen] = useState(false)

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="text-emerald-600 text-xl">●</span>
          <span className="text-sm sm:text-base">Radar Inmobiliario</span>
          <span className="text-emerald-600 hidden sm:inline">Madrid</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
          <Link href="/distritos" className="hover:text-emerald-600 transition-colors">
            Distritos
          </Link>

          <Link href="/noticias" className="hover:text-emerald-600 transition-colors">
            Noticias
          </Link>

          <Link href="/comparar" className="hover:text-emerald-600 transition-colors">
            Comparar
          </Link>

          <Link href="/herramientas/rentabilidad" className="hover:text-emerald-600 transition-colors">
            Calculadora
          </Link>

          <div className="relative">
            <button
              onClick={() => setRankingOpen((v) => !v)}
              className="flex items-center gap-1 hover:text-emerald-600 transition-colors"
            >
              Rankings <ChevronDown className="w-4 h-4" />
            </button>
            {rankingOpen && (
              <div
                className="absolute top-full mt-2 right-0 w-40 bg-white border border-slate-200 rounded-lg shadow-lg py-1"
                onMouseLeave={() => setRankingOpen(false)}
              >
                {rankings.map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                    onClick={() => setRankingOpen(false)}
                  >
                    {r.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/articulos" className="hover:text-emerald-600 transition-colors">
            Artículos
          </Link>
          <Link
            href="/newsletter"
            className="bg-emerald-600 text-white px-3 py-1.5 rounded-md hover:bg-emerald-700 transition-colors"
          >
            Newsletter
          </Link>
        </nav>

        <button
          className="md:hidden text-slate-600"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Abrir menú"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <nav className="flex flex-col px-4 py-3 gap-3 text-sm text-slate-700">
            <Link href="/distritos" onClick={() => setMobileOpen(false)}>Distritos</Link>
            <Link href="/noticias" onClick={() => setMobileOpen(false)}>Noticias</Link>
            <Link href="/comparar" onClick={() => setMobileOpen(false)}>Comparar</Link>
            <Link href="/herramientas/rentabilidad" onClick={() => setMobileOpen(false)}>Calculadora</Link>
            {rankings.map((r) => (
              <Link key={r.href} href={r.href} onClick={() => setMobileOpen(false)} className="pl-4 text-slate-500">
                {r.label}
              </Link>
            ))}
            <Link href="/articulos" onClick={() => setMobileOpen(false)}>Artículos</Link>
            <Link href="/newsletter" onClick={() => setMobileOpen(false)}>Newsletter</Link>
          </nav>
        </div>
      )}
    </header>
  )
}
