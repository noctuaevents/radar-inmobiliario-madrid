import Link from 'next/link'
import Image from 'next/image'
import { MDXRemote } from 'next-mdx-remote/rsc'
import rehypeSlug from 'rehype-slug'
import type { Noticia, NoticiaMeta } from '@/types/noticias'
import { getNoticias } from '@/lib/noticias'
import { getDistritos, getDistritoBySlug } from '@/lib/data'
import {
  detalleAccent,
  pickPrevNext,
  deriveMetricasBand,
  formatFechaLarga,
  estimarTiempoLectura,
} from '@/lib/noticiaDetalleView'
import { Sparkline, makeSparkline } from './Sparkline'
import { FuenteBadge } from './FuenteBadge'
import { NoticiaReadingProgress } from './NoticiaReadingProgress'
import { NoticiaToc } from './NoticiaToc'
import { NoticiaPrevNext } from './NoticiaPrevNext'

interface NoticiaArticleProps {
  noticia: Noticia
}

/**
 * Magazine long-form rebuild of the noticia detail page (variant ND3).
 *
 * Layout (top → bottom):
 *   ┌─ Cover (dark slate-900, optional Image, title + breadcrumb overlay)
 *   │   └─ Métricas band (4 cells, overlapping cover -mt-8)
 *   │
 *   ├─ Body 8/4 grid
 *   │   ┌─ Left (8): byline + MDX article + source CTA + tags
 *   │   └─ Right (4) sticky: TOC + Distrito en vivo (sparkline) + Tools
 *   │
 *   ├─ Cobertura del proyecto (3 related cards)
 *   └─ Prev / next footer
 *
 * Sticky reading-progress bar lives in <NoticiaReadingProgress />.
 *
 * Optional MDX frontmatter the component uses if present (all OPTIONAL,
 * the page works without any of these):
 *   imagen:                "/img/noticias/<slug>.jpg"     // cover photo
 *   metricasDestacadas:                                   // 4 cells under
 *     - label: "Viviendas (fase 1)"                       // the cover
 *       valor: "741"
 *       sub: "Las Tablas Oeste"
 *       accent: true                                       // softer bg
 */
export async function NoticiaArticle({ noticia }: NoticiaArticleProps) {
  const { meta, content } = noticia
  const todas = getNoticias()
  const distritos = getDistritos()
  const accent = detalleAccent(meta)
  const { prev, next } = pickPrevNext(todas, meta.slug)

  const distritoPrincipal = meta.distritos[0]
    ? getDistritoBySlug(meta.distritos[0])
    : undefined
  const distritoSecundario = meta.distritos[1]
    ? getDistritoBySlug(meta.distritos[1])
    : undefined

  // Métricas band: prefer explicit frontmatter, else derive from distrito.
  // (Frontmatter passthrough happens at the page level — we accept already-
  // parsed values here. The Noticia object only carries the typed meta, so
  // anything custom must be read separately; in practice the page passes
  // them via a thin wrapper. See README §"MDX frontmatter".)
  const metricas = deriveMetricasBand(meta, distritos, meta.metricasDestacadas)

  // Related: prefer same-distrito noticias, fallback to same-tag, else
  // most-recent siblings — always 3.
  const relacionadas = pickRelacionadas(todas, meta, 3)

  // Cobertura original
  const tiempoLectura = estimarTiempoLectura(content)
  const fechaLarga = formatFechaLarga(meta.fecha)

  // Cover image (optional — frontmatter field `imagen`)
  const imagen = meta.imagen

  return (
    <div className="bg-white">
      {/* Reading-progress bar (client, fixed top of viewport — mount ONCE) */}
      <NoticiaReadingProgress accentBar={accent.bar} />

      {/* ── COVER ─────────────────────────────────────────────────── */}
      <div className="relative">
        <div className="relative h-[460px] overflow-hidden bg-slate-900">
          {imagen && (
            <Image
              src={imagen}
              alt={meta.title ?? 'Imagen de portada de la noticia'}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          )}

          {/* Vignette for title legibility */}
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden
            style={{
              background:
                'linear-gradient(180deg, rgba(15,23,42,0.55) 0%, rgba(15,23,42,0.15) 35%, rgba(15,23,42,0.35) 60%, rgba(15,23,42,0.85) 100%)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden
            style={{
              background: `radial-gradient(ellipse at 25% 70%, ${accent.glow} 0%, transparent 55%)`,
            }}
          />

          {/* Top chrome */}
          <div className="absolute top-6 left-4 right-4 sm:left-6 sm:right-6 lg:left-10 lg:right-10 flex items-center justify-between">
            <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-stone-300 font-semibold">
              <Link href="/noticias" className="text-stone-400 hover:text-white">
                ← Noticias
              </Link>
              <span className="text-stone-500">·</span>
              <span className={accent.textOnDark}>
                {prettyCategoria(meta)}
              </span>
            </nav>
            <div className="hidden sm:block text-[10px] uppercase tracking-[0.22em] text-stone-400 font-mono tabular-nums">
              {formatHeaderDate(meta.fecha)} · madrid
            </div>
          </div>

          {/* Title block */}
          <div className="absolute inset-0 flex items-end">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pb-12 sm:pb-16 w-full">
              <div className="flex flex-wrap items-center gap-3 mb-5 sm:mb-6">
                <span className={`inline-block w-10 h-[3px] ${accent.bar}`} />
                <span
                  className={`text-[11px] uppercase tracking-[0.32em] font-bold ${accent.textOnDark}`}
                >
                  {prettyCategoria(meta)}
                </span>
                <span className="text-stone-500 text-[10px]">·</span>
                <span className="text-[11px] uppercase tracking-[0.15em] text-stone-300 font-semibold">
                  Reportaje
                </span>
                {distritoPrincipal && (
                  <>
                    <span className="text-stone-500 text-[10px]">·</span>
                    <span className="text-[11px] uppercase tracking-[0.15em] text-stone-300 font-semibold">
                      {distritoPrincipal.nombre}
                    </span>
                  </>
                )}
              </div>
              <h1
                className="text-[2.4rem] sm:text-[2.8rem] lg:text-[3.4rem] font-bold text-white tracking-[-0.025em] leading-[1.04] max-w-4xl drop-shadow-sm"
                style={{ textWrap: 'balance' }}
              >
                {meta.title}
              </h1>
              {meta.resumen && (
                <p className="text-[15px] sm:text-[16px] lg:text-[17px] text-stone-100 leading-relaxed max-w-2xl mt-5 sm:mt-6">
                  {meta.resumen}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Métricas band */}
        {metricas.length > 1 && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 -mt-8 relative z-10">
            <div
              className={
                'grid gap-px bg-slate-200 border border-slate-200 rounded-2xl overflow-hidden shadow-sm ' +
                gridCols(metricas.length)
              }
            >
              {metricas.map((m, i) => (
                <div
                  key={i}
                  className={
                    'px-5 sm:px-6 py-5 ' + (m.accent ? accent.soft : 'bg-white')
                  }
                >
                  <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500 font-bold">
                    {m.label}
                  </p>
                  <p
                    className={
                      'text-xl sm:text-2xl font-bold mt-1.5 tabular-nums ' +
                      (m.accent ? accent.text : 'text-slate-900')
                    }
                  >
                    {m.valor}
                  </p>
                  {m.sub && (
                    <p className="text-[11px] text-slate-500 mt-0.5">{m.sub}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── BODY + SIDEBAR ───────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <article
          data-noticia-article
          className="lg:col-span-8"
        >
          <p className="text-[12px] uppercase tracking-[0.22em] text-slate-400 font-bold mb-3">
            Por la redacción de Radar · {tiempoLectura} de lectura · {fechaLarga}
          </p>

          <div className="article-mdx">
            <MDXRemote
              source={content}
              options={{
                mdxOptions: {
                  rehypePlugins: [rehypeSlug],
                },
              }}
              components={{
                h2: ({ children, id, ...props }) => (
                  <h2
                    id={id}
                    {...props}
                    className="text-[1.6rem] sm:text-[1.8rem] font-bold text-slate-900 tracking-tight mt-12 mb-5 scroll-mt-24 flex items-center gap-3"
                  >
                    <span
                      className={`inline-block w-1.5 h-7 ${accent.bar} rounded-full`}
                    />
                    {children}
                  </h2>
                ),
                h3: ({ children, id, ...props }) => (
                  <h3
                    id={id}
                    {...props}
                    className="text-[1.2rem] font-bold text-slate-900 tracking-tight mt-8 mb-3 scroll-mt-24"
                  >
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="text-[16px] sm:text-[17px] text-slate-700 leading-[1.72] mb-5">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-6 mb-5 text-[16px] sm:text-[17px] text-slate-700 leading-[1.72] marker:text-slate-300">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-6 mb-5 text-[16px] sm:text-[17px] text-slate-700 leading-[1.72] marker:text-slate-400">
                    {children}
                  </ol>
                ),
                a: ({ href, children, ...props }) => (
                  <a
                    href={href}
                    {...props}
                    className="text-emerald-700 hover:underline underline-offset-4 font-medium"
                  >
                    {children}
                  </a>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="my-10 py-6 border-y border-slate-200">
                    <span
                      className={`inline-block ${accent.text} text-4xl leading-none align-top mr-2 font-serif`}
                    >
                      “
                    </span>
                    <span
                      className="text-[1.4rem] sm:text-[1.55rem] font-bold text-slate-900 leading-[1.3] tracking-[-0.01em]"
                      style={{ textWrap: 'balance' }}
                    >
                      {children}
                    </span>
                  </blockquote>
                ),
                strong: ({ children }) => (
                  <strong className="font-bold text-slate-900">{children}</strong>
                ),
              }}
            />
          </div>

          {/* Cobertura original */}
          <div className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold">
                Cobertura original
              </p>
              <p className="text-[14px] text-slate-700 mt-1">
                Publicado por{' '}
                <span className="font-semibold">{meta.fuente?.nombre}</span> · {fechaLarga}
              </p>
            </div>
            {meta.fuente?.url && (
              <a
                href={meta.fuente.url}
                target="_blank"
                rel="nofollow noopener"
                className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-5 py-2.5 rounded-lg text-sm self-start sm:self-auto"
              >
                Leer en {meta.fuente.nombre} ↗
              </a>
            )}
          </div>

          {/* Tags */}
          {meta.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-1.5">
              {meta.tags.map((t) => (
                <span
                  key={t}
                  className="text-[11px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </article>

        {/* ── SIDEBAR ─────────────────────────────────────────────── */}
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-6 space-y-5">
            {/* Sticky TOC — auto-extracts H2[id]s from rendered MDX */}
            <NoticiaToc
              accentBar={accent.bar}
              accentText={accent.text}
              accentGlow={accent.glow}
            />

            {/* Distrito en vivo */}
            {distritoPrincipal && (
              <div className="bg-stone-50 border border-slate-200 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold">
                    Distrito en vivo
                  </p>
                  <span className="text-[10px] text-emerald-700 font-bold tracking-wider">
                    ● ACTUALIZADO
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {distritoPrincipal.nombre}
                </h3>
                <div className="flex items-baseline gap-2 mt-3">
                  <span className="text-2xl font-bold text-slate-900 tabular-nums">
                    {(distritoPrincipal.precioMedio ?? 0).toLocaleString('es-ES')} €/m²
                  </span>
                  <span
                    className={
                      'text-[12px] font-bold tabular-nums ' +
                      ((distritoPrincipal.variacionAnual ?? 0) >= 0
                        ? 'text-emerald-700'
                        : 'text-rose-600')
                    }
                  >
                    {fmtPct(distritoPrincipal.variacionAnual)}
                  </span>
                </div>
                <div className={accent.text + ' mt-1'}>
                  <Sparkline
                    values={makeSparkline(
                      distritoPrincipal.precioMedio ?? 0,
                      distritoPrincipal.variacionAnual ?? 0,
                      24,
                    )}
                    width={290}
                    height={56}
                    stroke="currentColor"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-200">
                  <div>
                    <p className="text-[10px] uppercase text-slate-400 font-semibold">
                      Transacciones
                    </p>
                    <p className="text-sm font-bold text-slate-900 tabular-nums">
                      {(distritoPrincipal.transaccionesUltimoAno ?? 0).toLocaleString('es-ES')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-slate-400 font-semibold">
                      Rentabilidad
                    </p>
                    <p className="text-sm font-bold text-slate-900 tabular-nums">
                      {(distritoPrincipal.rentabilidadBrutaPct ?? 0).toFixed(1)} %
                    </p>
                  </div>
                </div>
                <Link
                  href={`/distritos/${distritoPrincipal.slug}`}
                  className="block mt-4 text-[12px] font-semibold text-emerald-700 hover:underline underline-offset-4"
                >
                  Ficha completa →
                </Link>
              </div>
            )}

            {/* También mencionado */}
            {distritoSecundario && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold mb-3">
                  También mencionado
                </p>
                <Link
                  href={`/distritos/${distritoSecundario.slug}`}
                  className="flex items-center justify-between group"
                >
                  <span className="text-[14px] font-semibold text-slate-800 group-hover:text-emerald-700">
                    {distritoSecundario.nombre}
                  </span>
                  <span
                    className={
                      'text-[12px] font-bold tabular-nums ' +
                      ((distritoSecundario.variacionAnual ?? 0) >= 0
                        ? 'text-emerald-700'
                        : 'text-rose-600')
                    }
                  >
                    {fmtPct(distritoSecundario.variacionAnual)}
                  </span>
                </Link>
              </div>
            )}

            {/* Herramientas compactas */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold mb-3">
                Herramientas
              </p>
              <div className="space-y-1">
                {distritoPrincipal && distritoSecundario && (
                  <Link
                    href={`/comparar?a=${distritoPrincipal.slug}&b=${distritoSecundario.slug}`}
                    className="flex items-center justify-between text-[13px] text-slate-700 hover:text-emerald-700 py-1"
                  >
                    <span>
                      Comparar {distritoPrincipal.nombre} vs {distritoSecundario.nombre}
                    </span>
                    <span className="text-slate-400">→</span>
                  </Link>
                )}
                <Link
                  href="/newsletter"
                  className="flex items-center justify-between text-[13px] text-slate-700 hover:text-emerald-700 py-1"
                >
                  <span>Alertas de precio por distrito</span>
                  <span className="text-slate-400">→</span>
                </Link>
                <Link
                  href="/herramientas/rentabilidad"
                  className="flex items-center justify-between text-[13px] text-slate-700 hover:text-emerald-700 py-1"
                >
                  <span>Simular rentabilidad de compra</span>
                  <span className="text-slate-400">→</span>
                </Link>
              </div>
            </div>

            {/* Fuente badge */}
            {meta.fuente?.nombre && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold mb-3">
                  Fuente
                </p>
                <FuenteBadge nombre={meta.fuente.nombre} url={meta.fuente.url ?? ''} />
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* ── COBERTURA DEL PROYECTO ─────────────────────────────── */}
      {relacionadas.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 mt-20 pb-20">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-6 border-b border-slate-200 pb-4 gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400 font-bold mb-1">
                Cobertura relacionada
              </p>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                Más sobre {coberturaTema(meta, distritoPrincipal?.nombre)}.
              </h2>
            </div>
            <Link
              href="/noticias"
              className="text-[12px] font-semibold text-emerald-700 hover:underline underline-offset-4"
            >
              Ver todas las noticias →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relacionadas.map((r) => {
              const c = detalleAccent(r)
              return (
                <Link
                  key={r.slug}
                  href={`/noticias/${r.slug}`}
                  className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-emerald-400 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-center gap-2.5 mb-3">
                    <span
                      className={`text-[10px] uppercase tracking-[0.15em] font-bold px-2 py-0.5 rounded border ${c.soft} ${c.text} ${c.softBorder}`}
                    >
                      {prettyCategoria(r)}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                      {new Date(r.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <h3
                    className="text-[16px] font-bold text-slate-900 tracking-tight leading-snug mb-2 group-hover:text-emerald-700 transition-colors"
                    style={{ textWrap: 'balance' }}
                  >
                    {r.title}
                  </h3>
                  <p
                    className="text-[13px] text-slate-600 leading-relaxed mb-4"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {r.resumen}
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <span className="text-[12px] font-semibold text-slate-700">
                      {r.fuente?.nombre}
                    </span>
                    {r.distritos[0] && (
                      <span className={`text-[12px] font-bold ${c.text}`}>
                        {prettyDistritoSlug(r.distritos[0])}
                      </span>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* ── PREV / NEXT ─────────────────────────────────────────── */}
      <NoticiaPrevNext prev={prev} next={next} />
    </div>
  )
}

// ── Helpers ─────────────────────────────────────────────────────────

function gridCols(n: number): string {
  if (n === 1) return 'grid-cols-1'
  if (n === 2) return 'grid-cols-2'
  if (n === 3) return 'grid-cols-1 sm:grid-cols-3'
  return 'grid-cols-2 lg:grid-cols-4'
}

function fmtPct(v: number | null | undefined): string {
  const n = v ?? 0
  return `${n >= 0 ? '+' : ''}${n.toFixed(1).replace('.', ',')} %`
}

function prettyCategoria(n: NoticiaMeta): string {
  const tag = (n.tags ?? []).find((t) =>
    /(urbanism|obras|infraestruct|regulaci|movilidad|fiscal|macro|euribor|tipos|demand|transacc|alquiler)/i.test(t),
  )
  if (tag) {
    const head = tag.split('-')[0]
    return head.charAt(0).toUpperCase() + head.slice(1)
  }
  return n.categoria === 'mercado' ? 'Mercado' : 'Profesional'
}

function prettyDistritoSlug(slug: string): string {
  return slug
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ')
    .replace(/\bEl\b/g, 'el')
}

function formatHeaderDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`
}

function coberturaTema(meta: NoticiaMeta, distritoNombre?: string): string {
  if (distritoNombre) return distritoNombre
  if (meta.tags?.[0]) return meta.tags[0].replace(/-/g, ' ')
  return 'esta historia'
}

/**
 * Pick 3 related noticias. Priority order:
 *   1. Same distrito (excluding current).
 *   2. Shared tag (most overlap first).
 *   3. Same categoria (fallback).
 * Always returns up to `n` items.
 */
function pickRelacionadas(
  todas: NoticiaMeta[],
  current: NoticiaMeta,
  n = 3,
): NoticiaMeta[] {
  const sinActual = todas.filter((x) => x.slug !== current.slug)

  const sameDistrito = sinActual.filter((x) =>
    x.distritos.some((d) => current.distritos.includes(d)),
  )

  const sharedTag = sinActual
    .map((x) => ({
      n: x,
      overlap: x.tags.filter((t) => current.tags.includes(t)).length,
    }))
    .filter((x) => x.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap)
    .map((x) => x.n)

  const sameCategoria = sinActual.filter((x) => x.categoria === current.categoria)

  const seen = new Set<string>()
  const out: NoticiaMeta[] = []
  for (const arr of [sameDistrito, sharedTag, sameCategoria, sinActual]) {
    for (const item of arr) {
      if (seen.has(item.slug)) continue
      seen.add(item.slug)
      out.push(item)
      if (out.length >= n) return out
    }
  }
  return out
}
