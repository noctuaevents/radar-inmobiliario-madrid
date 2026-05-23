import Link from 'next/link'
import type { NoticiaMeta } from '@/types/noticias'
import { detalleAccent, formatFechaCorta } from '@/lib/noticiaDetalleView'

interface NoticiaPrevNextProps {
  prev?: NoticiaMeta
  next?: NoticiaMeta
}

/**
 * Two-cell footer at the bottom of a noticia detail page.
 *   left  = "Anterior" (older, in publication order)
 *   right = "Siguiente" (newer)
 *
 * Renders nothing if both are missing. Renders a single cell if only one
 * side has a noticia (don't render an awkward empty slot).
 */
export function NoticiaPrevNext({ prev, next }: NoticiaPrevNextProps) {
  if (!prev && !next) return null

  return (
    <div className="border-t border-slate-200 bg-stone-50">
      <div
        className={
          'max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-10 grid gap-px bg-slate-200 ' +
          (prev && next ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1')
        }
      >
        {prev && <PrevNextCell side="prev" noticia={prev} />}
        {next && <PrevNextCell side="next" noticia={next} />}
      </div>
    </div>
  )
}

function PrevNextCell({
  side,
  noticia,
}: {
  side: 'prev' | 'next'
  noticia: NoticiaMeta
}) {
  const accent = detalleAccent(noticia)
  const isPrev = side === 'prev'
  return (
    <Link
      href={`/noticias/${noticia.slug}`}
      className={
        'bg-stone-50 hover:bg-white px-6 sm:px-8 py-7 group transition-colors ' +
        (isPrev ? '' : 'text-right')
      }
    >
      <p
        className={
          'text-[10px] uppercase tracking-[0.22em] text-slate-400 font-bold mb-2 flex items-center gap-2 ' +
          (isPrev ? '' : 'justify-end')
        }
      >
        {isPrev ? (
          <>
            <span className="text-slate-500">←</span> Anterior
          </>
        ) : (
          <>
            Siguiente <span className="text-slate-500">→</span>
          </>
        )}
      </p>
      <p
        className={
          'text-[10px] uppercase tracking-[0.15em] font-bold mb-1 ' + accent.text
        }
      >
        {noticia.distritos[0] ? `${capitalCategoria(noticia)} · ${prettyDistrito(noticia.distritos[0])}` : capitalCategoria(noticia)}
      </p>
      <h3
        className="text-[17px] font-bold text-slate-900 tracking-tight leading-snug group-hover:text-emerald-700 transition-colors"
        style={{ textWrap: 'balance' }}
      >
        {noticia.title}
      </h3>
      <p className="text-[11px] text-slate-500 mt-2 font-mono tabular-nums">
        {formatFechaCorta(noticia.fecha)}
        {noticia.fuente?.nombre ? ` · ${noticia.fuente.nombre}` : ''}
      </p>
    </Link>
  )
}

// ── Tiny helpers (keep PrevNext self-contained) ─────────────────────

function capitalCategoria(n: NoticiaMeta): string {
  // Use the first urbanism-flavoured tag as a label if present, otherwise
  // fall back to the broad categoria. Keeps the eyebrow specific.
  const tag = (n.tags ?? []).find((t) =>
    /(urbanism|obras|infraestruct|regulaci|movilidad|fiscal|macro|euribor|tipos|demand|transacc)/i.test(t),
  )
  if (tag) return cap(tag.split('-')[0])
  return n.categoria === 'mercado' ? 'Mercado' : 'Profesional'
}

function prettyDistrito(slug: string): string {
  return slug
    .split('-')
    .map(cap)
    .join(' ')
    .replace(/\bEl\b/g, 'el')
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
