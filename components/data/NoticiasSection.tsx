import Link from 'next/link'
import { ArrowUpRight, GitCompareArrows, Bell, Calculator } from 'lucide-react'
import { getNoticias } from '@/lib/noticias'
import { getDistritos } from '@/lib/data'
import {
  pickDestacada,
  pickRecientes,
  pickResto,
  tagColor,
  derivarMetricasDistrito,
  agregarFuentesMes,
  formatFechaCorta,
  type TagColor,
} from '@/lib/noticiasView'
import { NoticiasMercadoPrediccion } from './NoticiasMercadoPrediccion'

export function NoticiasSection() {
  const todas = getNoticias()
  const distritos = getDistritos()

  if (todas.length === 0) {
    return (
      <section className="bg-white py-24 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4">
          <p className="text-slate-400">Aún no hay noticias publicadas.</p>
        </div>
      </section>
    )
  }

  const destacada = pickDestacada(todas)
  const recientes = pickRecientes(todas, 4)
  const resto = pickResto(todas, 4)
  const fuentes = agregarFuentesMes(todas, 30)
  const heroMetricas = derivarMetricasDistrito(destacada, distritos)

  return (
    <section className="bg-white">
      {/* SECTION HEADER */}
      <div className="max-w-6xl mx-auto px-4 pt-16 pb-6">
        <div className="flex items-end justify-between border-b border-slate-200 pb-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400 font-bold mb-2">
              Pulso del mercado
            </p>
            <h2
              className="text-4xl font-bold text-slate-900 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Lo que hoy mueve precios en Madrid.
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Actualizado {formatFechaCorta(todas[0].fecha)}
          </p>
        </div>
      </div>

      {/* HERO — destacada */}
      <div className="max-w-6xl mx-auto px-4 mt-2">
        <NoticiaHeroCard noticia={destacada} metricas={heroMetricas} />
      </div>

      {/* CARDS GRID 2x2 + SIDE PANEL */}
      <div className="max-w-6xl mx-auto px-4 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-semibold text-slate-700 tracking-tight">
                Desarrollos recientes
              </h3>
              <p className="text-xs text-slate-400">
                Actualizado {formatFechaCorta(todas[0].fecha)}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {recientes.map((n) => (
                <NoticiaCardV2 key={n.slug} noticia={n} />
              ))}
            </div>
          </div>

          {/* SIDE PANEL */}
          <div className="lg:col-span-4">
            <div className="space-y-5 lg:sticky lg:top-6">
              <NoticiasMercadoPrediccion />
              <PanelFuentes fuentes={fuentes} />
            </div>
          </div>
        </div>
      </div>

      {/* HERRAMIENTAS (Spaces) */}
      <div className="max-w-6xl mx-auto px-4 mt-16">
        <h3 className="text-sm font-semibold text-slate-700 tracking-tight mb-5">
          Herramientas de investigación
        </h3>
        <PanelHerramientas />
      </div>

      {/* MÁS ESTA SEMANA — compact list */}
      <div className="max-w-6xl mx-auto px-4 mt-16 pb-20">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-slate-700 tracking-tight">
            Más esta semana
          </h3>
          <Link
            href="/noticias"
            className="text-xs font-semibold text-emerald-700 hover:underline underline-offset-4"
          >
            Todas las noticias →
          </Link>
        </div>
        <ul className="border-t border-slate-200">
          {resto.map((n) => {
            const color = tagColor(n)
            return (
              <li
                key={n.slug}
                className="border-b border-slate-200 py-4 flex items-baseline gap-5 group"
              >
                <span className="text-[11px] font-mono tabular-nums text-slate-400 w-12 flex-shrink-0">
                  {formatFechaCorta(n.fecha)}
                </span>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-[10px] uppercase tracking-[0.18em] font-bold mb-1 ${color.text}`}
                  >
                    {labelCategoria(n.categoria)}
                    {n.distritos[0] ? ` · ${n.distritos[0]}` : ''}
                  </p>
                  <Link
                    href={`/noticias/${n.slug}`}
                    className="text-[15px] font-semibold text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors"
                    style={{ textWrap: 'balance' }}
                  >
                    {n.title}
                  </Link>
                </div>
                <span className="text-[12px] text-slate-400 w-32 text-right flex-shrink-0 hidden sm:inline">
                  {n.fuente.nombre}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

// ── HERO CARD ─────────────────────────────────────────────────────────
function NoticiaHeroCard({
  noticia,
  metricas,
}: {
  noticia: ReturnType<typeof pickDestacada>
  metricas: ReturnType<typeof derivarMetricasDistrito>
}) {
  const color = tagColor(noticia)
  return (
    <article className="relative bg-stone-50 border border-slate-200 rounded-3xl overflow-hidden">
      <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${color.bar}`} />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 p-10 pl-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="inline-block w-6 h-px bg-slate-900" />
            <span className="text-[10px] uppercase tracking-[0.28em] font-bold text-slate-900">
              Destacada hoy
            </span>
            <span className="text-slate-300 text-[10px]">·</span>
            <span className={`text-[10px] uppercase tracking-[0.18em] ${color.text} font-bold`}>
              {labelCategoria(noticia.categoria)}
            </span>
            {noticia.distritos[0] && (
              <>
                <span className="text-slate-300 text-[10px]">·</span>
                <span className="text-[10px] uppercase tracking-[0.12em] text-slate-500 font-semibold">
                  {noticia.distritos[0]}
                </span>
              </>
            )}
          </div>

          <h3
            className="text-[2.6rem] font-bold text-slate-900 tracking-[-0.02em] leading-[1.05] mb-6"
            style={{ textWrap: 'balance' }}
          >
            {noticia.title}
          </h3>

          <p className="text-slate-600 text-[15.5px] leading-relaxed max-w-xl">
            {noticia.resumen}
          </p>

          <div className="flex flex-wrap items-center gap-5 mt-8">
            <Link
              href={`/noticias/${noticia.slug}`}
              className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-5 py-2.5 rounded-lg text-sm inline-flex items-center gap-2"
            >
              Leer cobertura completa
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-3 text-[12px] text-slate-500">
              <span className="font-semibold text-slate-700">{noticia.fuente.nombre}</span>
              <span className="text-slate-300">·</span>
              <span className="font-mono tabular-nums">{formatFechaCorta(noticia.fecha)}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-center">
          <p className="text-[10px] uppercase tracking-[0.22em] text-slate-400 font-bold mb-4">
            Impacto en el distrito
          </p>
          <div className="space-y-2.5">
            {metricas.map((m, i) => (
              <div
                key={i}
                className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex items-center justify-between relative overflow-hidden"
              >
                <span className={`absolute left-0 top-0 bottom-0 w-0.5 ${color.barAccent}`} />
                <span className="text-[12px] text-slate-500">{m.label}</span>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-lg font-bold text-slate-900 tabular-nums">{m.valor}</span>
                  {m.delta && (
                    <span
                      className={`text-[12px] font-bold tabular-nums ${
                        m.up ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {m.delta}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}

// ── CARD ──────────────────────────────────────────────────────────────
function NoticiaCardV2({ noticia }: { noticia: ReturnType<typeof pickDestacada> }) {
  const color = tagColor(noticia)
  return (
    <Link
      href={`/noticias/${noticia.slug}`}
      className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-emerald-400 hover:shadow-sm transition-all group block"
    >
      <div className="flex items-center gap-2.5 mb-4">
        <span
          className={`inline-block text-[10px] uppercase tracking-[0.15em] font-bold px-2 py-0.5 rounded border ${color.chip}`}
        >
          {labelCategoria(noticia.categoria)}
        </span>
        <span className="text-[11px] text-slate-400 font-mono tabular-nums">
          {formatFechaCorta(noticia.fecha)}
        </span>
      </div>

      <h4
        className="text-[17px] font-bold text-slate-900 tracking-tight leading-snug mb-3 group-hover:text-emerald-700 transition-colors"
        style={{ textWrap: 'balance' }}
      >
        {noticia.title}
      </h4>

      <p
        className="text-[13.5px] text-slate-600 leading-relaxed mb-5"
        style={{
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {noticia.resumen}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <div>
          <p className="text-[10px] uppercase tracking-[0.15em] text-slate-400 font-semibold">
            Distrito
          </p>
          <p className="text-sm font-bold text-slate-900 mt-0.5 truncate max-w-[160px]">
            {noticia.distritos[0] ?? 'Madrid'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-[0.15em] text-slate-400 font-semibold">
            Fuente
          </p>
          <p className="text-[12px] font-semibold text-slate-700 mt-0.5 truncate max-w-[120px]">
            {noticia.fuente.nombre}
          </p>
        </div>
      </div>
    </Link>
  )
}

// ── SIDE PANEL: Fuentes ───────────────────────────────────────────────
function PanelFuentes({
  fuentes,
}: {
  fuentes: ReturnType<typeof agregarFuentesMes>
}) {
  if (fuentes.length === 0) return null
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold mb-4">
        Fuentes este mes
      </p>
      <div className="space-y-2.5">
        {fuentes.map((f) => (
          <div key={f.nombre} className="flex items-center gap-3">
            <span className={`w-2 h-2 rounded-full ${f.hue}`} />
            <span className="text-[13px] text-slate-700 flex-1 truncate">{f.nombre}</span>
            <span className="text-[12px] font-mono tabular-nums text-slate-400">{f.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── HERRAMIENTAS ──────────────────────────────────────────────────────
function PanelHerramientas() {
  const items = [
    {
      icon: <GitCompareArrows className="w-5 h-5 text-emerald-700" />,
      bg: 'bg-emerald-50 border-emerald-100',
      titulo: 'Comparador de distritos',
      descripcion:
        'Cruza precio, rentabilidad, transacciones y obra nueva entre cualquier par de distritos.',
      cta: 'Comparar ahora',
      href: '/comparar',
    },
    {
      icon: <Bell className="w-5 h-5 text-amber-700" />,
      bg: 'bg-amber-50 border-amber-100',
      titulo: 'Alertas de barrio',
      descripcion:
        'Recibe un aviso cuando un barrio cambie de tendencia o aparezca en una noticia.',
      cta: 'Crear alerta',
      href: '/newsletter',
    },
    {
      icon: <Calculator className="w-5 h-5 text-sky-700" />,
      bg: 'bg-sky-50 border-sky-100',
      titulo: 'Simulador de rentabilidad',
      descripcion:
        'Calcula cuota, esfuerzo familiar y rentabilidad bruta por distrito con el Euríbor en directo.',
      cta: 'Calcular',
      href: '/herramientas/rentabilidad',
    },
  ]

  return (
    <div className="bg-stone-50 border border-slate-200 rounded-2xl divide-y divide-slate-200">
      {items.map((h) => (
        <div
          key={h.titulo}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 py-5"
        >
          <div className="flex items-center gap-5">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 border ${h.bg}`}
            >
              {h.icon}
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900 tracking-tight">{h.titulo}</p>
              <p className="text-sm text-slate-500 leading-relaxed mt-0.5 max-w-md">
                {h.descripcion}
              </p>
            </div>
          </div>
          <Link
            href={h.href}
            className="bg-white border border-slate-300 text-slate-700 hover:border-emerald-500 hover:text-emerald-700 font-semibold px-4 py-2 rounded-lg text-sm whitespace-nowrap self-end sm:self-auto"
          >
            {h.cta}
          </Link>
        </div>
      ))}
    </div>
  )
}

// ── helpers ───────────────────────────────────────────────────────────
function labelCategoria(c: string): string {
  if (c === 'mercado') return 'Mercado'
  if (c === 'profesional') return 'Profesional'
  return c.charAt(0).toUpperCase() + c.slice(1)
}
