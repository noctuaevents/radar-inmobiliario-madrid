import type { NoticiaMeta } from '@/types/noticias'
import type { Distrito } from '@/types'

// ──────────────────────────────────────────────────────────────────────
// Tag colours
// ──────────────────────────────────────────────────────────────────────

export interface TagColor {
  bar: string
  barAccent: string
  text: string
  chip: string
}

const COLORS: Record<string, TagColor> = {
  amber: {
    bar: 'bg-amber-500',
    barAccent: 'bg-amber-400',
    text: 'text-amber-700',
    chip: 'bg-amber-100 text-amber-700 border-amber-200',
  },
  rose: {
    bar: 'bg-rose-500',
    barAccent: 'bg-rose-400',
    text: 'text-rose-700',
    chip: 'bg-rose-100 text-rose-700 border-rose-200',
  },
  emerald: {
    bar: 'bg-emerald-500',
    barAccent: 'bg-emerald-400',
    text: 'text-emerald-700',
    chip: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  },
  sky: {
    bar: 'bg-sky-500',
    barAccent: 'bg-sky-400',
    text: 'text-sky-700',
    chip: 'bg-sky-100 text-sky-700 border-sky-200',
  },
  violet: {
    bar: 'bg-violet-500',
    barAccent: 'bg-violet-400',
    text: 'text-violet-700',
    chip: 'bg-violet-100 text-violet-700 border-violet-200',
  },
}

export function tagColor(n: NoticiaMeta): TagColor {
  const all = (n.tags ?? []).map((t) => t.toLowerCase())

  if (all.some((t) => /(urbanism|obras|infraestruct|nuevo-norte|metro)/.test(t))) return COLORS.amber
  if (all.some((t) => /(regulaci|tensionad|ley|fiscal|impuest)/.test(t))) return COLORS.rose
  if (all.some((t) => /(movilidad|cercan|transporte|bus)/.test(t))) return COLORS.sky
  if (all.some((t) => /(macro|euribor|bce|tipos|hipoteca)/.test(t))) return COLORS.violet
  if (all.some((t) => /(demand|transacc|venta|alquil)/.test(t))) return COLORS.emerald
  return n.categoria === 'mercado' ? COLORS.emerald : COLORS.sky
}

// ──────────────────────────────────────────────────────────────────────
// Pickers
// ──────────────────────────────────────────────────────────────────────

export function pickDestacada(todas: NoticiaMeta[]): NoticiaMeta {
  const manual = todas.find((n) => (n.tags ?? []).includes('destacada'))
  if (manual) return manual
  const mercado = todas.find((n) => n.categoria === 'mercado' && n.resumen?.trim())
  if (mercado) return mercado
  return todas[0]
}

export function pickRecientes(todas: NoticiaMeta[], n = 4): NoticiaMeta[] {
  const dest = pickDestacada(todas)
  return todas.filter((x) => x.slug !== dest.slug).slice(0, n)
}

export function pickResto(todas: NoticiaMeta[], skipAfterDestacada = 4): NoticiaMeta[] {
  const dest = pickDestacada(todas)
  const sinDest = todas.filter((x) => x.slug !== dest.slug)
  return sinDest.slice(skipAfterDestacada, skipAfterDestacada + 4)
}

// ──────────────────────────────────────────────────────────────────────
// Hero metrics
// ──────────────────────────────────────────────────────────────────────

export interface HeroMetric {
  label: string
  valor: string
  delta?: string
  up?: boolean
}

export function derivarMetricasDistrito(
  noticia: NoticiaMeta,
  distritos: Distrito[]
): HeroMetric[] {
  const slug = noticia.distritos[0]
  const d = slug ? distritos.find((x) => x.slug === slug) : undefined
  if (!d) {
    const precioMedio = Math.round(
      distritos.reduce((acc, x) => acc + (x.precioMedio ?? 0), 0) / Math.max(1, distritos.length)
    )
    const variacionMedia =
      distritos.reduce((acc, x) => acc + (x.variacionAnual ?? 0), 0) / Math.max(1, distritos.length)
    const txTotales = distritos.reduce((acc, x) => acc + (x.transaccionesUltimoAno ?? 0), 0)
    return [
      { label: 'Precio medio Madrid', valor: `${precioMedio.toLocaleString('es-ES')} €/m²` },
      {
        label: 'Variación 12 m',
        valor: `${variacionMedia >= 0 ? '+' : ''}${variacionMedia.toFixed(1)} %`,
        delta: variacionMedia >= 0 ? `+${variacionMedia.toFixed(1)}` : `${variacionMedia.toFixed(1)}`,
        up: variacionMedia >= 0,
      },
      { label: 'Transacciones 12 m', valor: txTotales.toLocaleString('es-ES') },
    ]
  }
  const precio = d.precioMedio ?? 0
  const variacion = d.variacionAnual ?? 0
  return [
    {
      label: 'Precio medio',
      valor: `${precio.toLocaleString('es-ES')} €/m²`,
    },
    {
      label: 'Variación 12 m',
      valor: `${variacion >= 0 ? '+' : ''}${variacion.toFixed(1)} %`,
      delta: `${variacion >= 0 ? '+' : ''}${variacion.toFixed(1)} %`,
      up: variacion >= 0,
    },
    {
      label: 'Transacciones 12 m',
      valor: (d.transaccionesUltimoAno ?? 0).toLocaleString('es-ES'),
    },
  ]
}

// ──────────────────────────────────────────────────────────────────────
// Fuentes este mes
// ──────────────────────────────────────────────────────────────────────

const FUENTE_HUES = [
  'bg-amber-500',
  'bg-rose-500',
  'bg-violet-500',
  'bg-emerald-500',
  'bg-sky-500',
  'bg-slate-700',
]

export interface FuenteAggregada {
  nombre: string
  count: number
  hue: string
}

export function agregarFuentesMes(todas: NoticiaMeta[], dias = 30): FuenteAggregada[] {
  const limite = Date.now() - dias * 86400000
  const recientes = todas.filter((n) => {
    const t = new Date(n.fecha).getTime()
    return Number.isFinite(t) && t >= limite
  })

  const counts = new Map<string, number>()
  for (const n of recientes) {
    const nombre = n.fuente?.nombre?.trim()
    if (!nombre) continue
    counts.set(nombre, (counts.get(nombre) ?? 0) + 1)
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([nombre, count], i) => ({
      nombre,
      count,
      hue: FUENTE_HUES[i % FUENTE_HUES.length],
    }))
}

// ──────────────────────────────────────────────────────────────────────
// Formato fecha
// ──────────────────────────────────────────────────────────────────────

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export function formatFechaCorta(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return `${d.getDate()} ${MESES[d.getMonth()]}`
}
