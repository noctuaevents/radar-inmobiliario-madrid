import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <p className="font-bold text-slate-900 mb-3 flex items-center gap-1">
              <span className="text-emerald-600">●</span> Radar Madrid
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Inteligencia inmobiliaria sobre Madrid.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Explorar</p>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/distritos" className="hover:text-emerald-600">Distritos</Link></li>
              <li><Link href="/ranking/mas-caros" className="hover:text-emerald-600">Más caros</Link></li>
              <li><Link href="/ranking/mas-suben" className="hover:text-emerald-600">Más suben</Link></li>
              <li><Link href="/ranking/mas-baratos" className="hover:text-emerald-600">Más baratos</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Contenido</p>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/articulos" className="hover:text-emerald-600">Artículos</Link></li>
              <li><Link href="/newsletter" className="hover:text-emerald-600">Newsletter</Link></li>
              <li><Link href="/sobre" className="hover:text-emerald-600">Sobre el proyecto</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Legal</p>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/aviso-legal" className="hover:text-emerald-600">Aviso legal</Link></li>
              <li><Link href="/privacidad" className="hover:text-emerald-600">Privacidad</Link></li>
              <li><Link href="/cookies" className="hover:text-emerald-600">Cookies</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row justify-between gap-3 text-xs text-slate-400">
          <p>
            Los datos son orientativos y no constituyen asesoramiento financiero ni inmobiliario.
          </p>
          <p>© {new Date().getFullYear()} Radar Inmobiliario Madrid</p>
        </div>
      </div>
    </footer>
  )
}
