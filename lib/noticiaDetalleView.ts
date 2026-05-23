import type { NoticiaMeta } from '@/types/noticias'
import type { Distrito } from '@/types'

// ──────────────────────────────────────────────────────────────────────
// Detail-page accent (reuses the same paleta as noticiasView.ts but with
// a couple of extra bits the detail page needs: hex stroke for inline
// SVGs and a "soft" background for callouts/active TOC dots).
// ──────────────────────────────────────────────────────────────────────

export interface DetalleAccent {
  /** Tailwind class for the solid accent bar (left-rule, dot, etc.) */
  bar: string
  /** Tailwind text colour */
  text: string
  /** Tailwind soft background (callouts, hero métricas band accent cell) */
  soft: string
  /** Tailwind border for soft bg */
  softBorder: string
  /** Hex stroke for inline SVGs (Sparkline) */
  hex: string
  /** rgba(...) for the radial-gradient glow over the cover */
  glow: string
  /** Tailwind text colour for the cover (lighter — readable on dark bg) */
  textOnDark: string
}

const ACCENTS: Record<string, DetalleAccent> = {
  amber: {
    bar: 'bg-amber-500',
    text: 'text-amber-700',
    soft: 'bg-amber-50',
    softBorder: 'border-amber-200',
    hex: '#b45309',
    glow: 'rgba(245,158,11,0.18)',
    textOnDark: 'text-amber-300',
  },
  rose: {
    bar: 'bg-rose-500',
    text: 'text-rose-700',
    soft: 'bg-rose-50',
    softBorder: 'border-rose-200',
    hex: '#be123c',
    glow: 'rgba(244,63,94,0.18)',
    textOnDark: 'text-rose-300',
  },
  emerald: {
    bar: 'bg-emerald-500',
    text: 'text-emerald-700',
    soft: 'bg-emerald-50',
    softBorder: 'border-emerald-200',
    hex: '#047857',
    glow: 'rgba(16,185,129,0.18)',
    textOnDark: 'text-emerald-300',
  },
  sky: {
    bar: 'bg-sky-500',
    text: 'text-sky-700',
    soft: 'bg-sky-50',
    softBorder: 'border-sky-200',
    hex: '#0369a1',
    glow: 'rgba(14,165,233,0.18)',
    textOnDark: 'text-sky-300',
  },
  violet: {
    bar: 'bg-violet-500',
    text: 'text-violet-700',
    soft: 'bg-violet-50',
    softBorder: 'border-violet-200',
    hex: '#6d28d9',
    glow: 'rgba(139,92,246,0.18)',
    textOnDark: 'text-violet-300',
  },
}

export function detalleAccent(n: NoticiaMeta): DetalleAccent {
  const all = (n.tags ?? []).map((t) => t.toLowerCase())
  if (all.some((t) => /(urbanism|obras|infraestruct|nuevo-norte|metro)/.test(t))) return ACCENTS.amber
  if (all.some((t) => /(regulaci|tensionad|ley|fiscal|impuest)/.test(t))) return ACCENTS.rose
  if (all.some((t) => /(movilidad|cercan|transporte|bus)/.test(t))) return ACCENTS.sky
  if (all.some((t) => /(macro|euribor|bce|tipos|hipoteca)/.test(t))) return ACCENTS.violet
  if (all.some((t) => /(demand|transacc|venta|alquil)/.test(t))) return ACCENTS.emerald
  return n.categoria === 'mercado' ? ACCENTS.emerald : ACCENTS.sky
}

// ──────────────────────────────────────────────────────────────────────
// Prev / next navigation
// Returns the previous (older) and next (newer) noticia in publication
// order — getNoticias() is already sorted desc by date.
// ──────────────────────────────────────────────────────────────────────

export interface PrevNext {
  prev?: NoticiaMeta
  next?: NoticiaMeta
}

export function pickPrevNext(todas: NoticiaMeta[], currentSlug: string): PrevNext {
  const idx = todas.findIndex((n) => n.slug === currentSlug)
  if (idx === -1) return {}
  // todas is sorted desc → newer first.
  // "next" in reading order = the newer one (idx - 1).
  // "prev" = the older one (idx + 1).
  return {
    prev: todas[idx + 1],
    next: todas[idx - 1],
  }
}

// ──────────────────────────────────────────────────────────────────────
// Métricas band — 4 cells beneath the cover.
//
// Strategy:
//   1. If the MDX frontmatter ships an explicit `metricasDestacadas` array
//      use it as-is (label/valor/sub/accent).
//   2. Otherwise derive 4 cells from the first known distrito:
//      precio medio, variación anual, transacciones, rentabilidad.
//   3. If no known distrito either, fall back to a single "publicada" cell
//      plus 3 blanks (won't usually happen in practice).
// ──────────────────────────────────────────────────────────────────────

export interface MetricaBand {
  label: string
  valor: string
  sub?: string
  /** When true, the cell paints with the accent soft bg + text */
  accent?: boolean
}

export function deriveMetricasBand(
  noticia: NoticiaMeta,
  distritos: Distrito[],
  fromFrontmatter?: MetricaBand[],
): MetricaBand[] {
  if (fromFrontmatter && fromFrontmatter.length >= 1) {
    return fromFrontmatter.slice(0, 4)
  }
  const slug = noticia.distritos[0]
  const d = slug ? distritos.find((x) => x.slug === slug) : undefined
  if (!d) {
    return [
      { label: 'Publicada', valor: formatFechaCorta(noticia.fecha), sub: noticia.fuente?.nombre },
    ]
  }
  const v = d.variacionAnual ?? 0
  return [
    {
      label: 'Precio medio',
      valor: `${(d.precioMedio ?? 0).toLocaleString('es-ES')} €/m²`,
      sub: d.nombre,
    },
    {
      label: 'Variación 12 m',
      valor: `${v >= 0 ? '+' : ''}${v.toFixed(1).replace('.', ',')} %`,
      sub: 'interanual',
      accent: true,
    },
    {
      label: 'Transacciones 12 m',
      valor: (d.transaccionesUltimoAno ?? 0).toLocaleString('es-ES'),
      sub: 'ventas registradas',
    },
    {
      label: 'Rentabilidad bruta',
      valor: `${(d.rentabilidadBrutaPct ?? 0).toFixed(1).replace('.', ',')} %`,
      sub: 'alquiler / compra',
    },
  ]
}

// ──────────────────────────────────────────────────────────────────────
// Fecha formatting helpers
// ──────────────────────────────────────────────────────────────────────

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MESES_LARGOS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

export function formatFechaCorta(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return `${d.getDate()} ${MESES[d.getMonth()]}`
}

export function formatFechaLarga(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return `${d.getDate()} de ${MESES_LARGOS[d.getMonth()]} de ${d.getFullYear()}`
}

/** Returns "hace 3 días" / "hace 2 h" / "hoy" — best-effort, rounded. */
export function tiempoRelativo(iso: string, now: Date = new Date()): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const diffMs = now.getTime() - d.getTime()
  const dias = Math.floor(diffMs / 86400000)
  if (dias <= 0) return 'hoy'
  if (dias === 1) return 'ayer'
  if (dias < 7) return `hace ${dias} días`
  if (dias < 30) return `hace ${Math.floor(dias / 7)} semanas`
  return formatFechaCorta(iso)
}

// ──────────────────────────────────────────────────────────────────────
// Tiempo de lectura (very rough estimate)
// ──────────────────────────────────────────────────────────────────────

const WPM = 220

export function estimarTiempoLectura(content: string): string {
  if (!content) return '1 min'
  const words = content.trim().split(/\s+/).length
  const mins = Math.max(1, Math.round(words / WPM))
  return `${mins} min`
}
