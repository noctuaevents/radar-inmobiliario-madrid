#!/usr/bin/env node
// Auditoría interna de consistencia de datos.
// Compara distritos.json, barrios.json, barrios-detalle.json y los .mdx
// y emite un informe en stdout (o en docs/audit-report.md con --write).
//
// Tolera nulls: durante la reconstrucción los campos métricos pueden ser null.
// Sólo cruza datos cuando ambos lados están informados.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D = (p) => join(ROOT, p)

const distritos = JSON.parse(readFileSync(D('data/distritos.json'), 'utf8'))
const barrios   = JSON.parse(readFileSync(D('data/barrios.json'), 'utf8'))
const detalle   = JSON.parse(readFileSync(D('data/barrios-detalle.json'), 'utf8'))
let eventos = []
try { eventos = JSON.parse(readFileSync(D('data/eventos-urbanisticos.json'), 'utf8')) } catch {}

const findings = []
const issue = (severity, category, msg, ctx) =>
  findings.push({ severity, category, msg, ctx })

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

// ── 1. Cruce distrito ↔ barrio (precio y variación) ──────────────────────────
for (const d of distritos) {
  const hijos = barrios.filter((b) => b.distrito === d.slug)
  if (hijos.length === 0) {
    issue('info', 'cobertura', `Distrito "${d.nombre}" sin barrios en barrios.json`, { distrito: d.slug })
    continue
  }

  const hijosConPrecio = hijos.filter((b) => isNum(b.precioMedio))
  if (isNum(d.precioMedio) && hijosConPrecio.length === hijos.length && hijos.length > 0) {
    const avgPrecio = hijosConPrecio.reduce((s, b) => s + b.precioMedio, 0) / hijosConPrecio.length
    const deltaPrecio = ((d.precioMedio - avgPrecio) / avgPrecio) * 100
    if (Math.abs(deltaPrecio) > 25) {
      issue('high', 'precio-incoherente',
        `Distrito ${d.nombre}: precioMedio ${d.precioMedio} €/m² difiere ${deltaPrecio.toFixed(1)}% de la media de sus barrios (${avgPrecio.toFixed(0)} €/m²)`,
        { distrito: d.slug })
    }
  }

  const hijosConVar = hijos.filter((b) => isNum(b.variacionAnual))
  if (isNum(d.variacionAnual) && hijosConVar.length === hijos.length && hijos.length > 0) {
    const avgVar = hijosConVar.reduce((s, b) => s + b.variacionAnual, 0) / hijosConVar.length
    const deltaVar = d.variacionAnual - avgVar
    if (Math.abs(deltaVar) > 5) {
      issue('high', 'variacion-incoherente',
        `Distrito ${d.nombre}: variación ${d.variacionAnual}% vs media de barrios ${avgVar.toFixed(1)}% (Δ ${deltaVar.toFixed(1)} pp)`,
        { distrito: d.slug })
    }
  }

  // Barrios listados que no existen en barrios.json
  for (const slugBarrio of d.barrios ?? []) {
    if (!barrios.find((b) => b.slug === slugBarrio)) {
      issue('warn', 'barrio-fantasma',
        `Distrito ${d.nombre} lista "${slugBarrio}" pero no está en barrios.json`,
        { distrito: d.slug, barrio: slugBarrio })
    }
  }
}

// ── 2. Cruce barrios.json ↔ barrios-detalle.json ─────────────────────────────
for (const det of detalle) {
  const base = barrios.find((b) => b.slug === det.slug)
  if (!base) {
    issue('warn', 'detalle-huerfano',
      `barrios-detalle tiene "${det.slug}" pero no está en barrios.json`,
      { barrio: det.slug })
    continue
  }
  if (isNum(base.precioMedio) && isNum(det.precio_m2_actual)
      && base.precioMedio !== det.precio_m2_actual) {
    issue('high', 'precio-discrepa',
      `Barrio ${det.nombre}: barrios.json=${base.precioMedio} vs detalle=${det.precio_m2_actual}`,
      { barrio: det.slug })
  }
  if (isNum(base.variacionAnual) && isNum(det.variacion_anual_pct)
      && Math.abs(base.variacionAnual - det.variacion_anual_pct) > 0.5) {
    issue('high', 'variacion-discrepa',
      `Barrio ${det.nombre}: variación ${base.variacionAnual}% vs detalle ${det.variacion_anual_pct}%`,
      { barrio: det.slug })
  }

  if (isNum(det.precio_m2_actual) && isNum(det.precio_m2_hace_1_anio) && isNum(det.variacion_anual_pct)) {
    const esperado = det.precio_m2_hace_1_anio * (1 + det.variacion_anual_pct / 100)
    const desvio = Math.abs(det.precio_m2_actual - esperado) / det.precio_m2_actual * 100
    if (desvio > 2) {
      issue('mid', 'aritmetica-detalle',
        `${det.nombre}: precio_actual=${det.precio_m2_actual} no cuadra con hace_1_anio×(1+var%)=${esperado.toFixed(0)} (Δ ${desvio.toFixed(1)}%)`,
        { barrio: det.slug })
    }
  }

  // Misma fuente entre detalle y barrios.json (slug y distrito)
  if (base && base.distrito !== det.distrito) {
    issue('high', 'distrito-discrepa',
      `Barrio ${det.nombre}: distrito en barrios.json="${base.distrito}" vs detalle="${det.distrito}"`,
      { barrio: det.slug })
  }
}

// ── 3. Verificación: registros sin fuentes ───────────────────────────────────
const sinVerificar = (arr, label) => {
  const noVerif = arr.filter((x) => x.verified === false)
  const sinFuentes = arr.filter((x) => x.verified === true && (!x.fuentes || x.fuentes.length === 0))
  issue('info', 'verificacion',
    `${label}: ${noVerif.length}/${arr.length} pendientes de verificación`,
    {})
  if (sinFuentes.length) {
    issue('high', 'verificado-sin-fuente',
      `${label}: ${sinFuentes.length} registros marcados verified:true SIN fuentes`,
      { slugs: sinFuentes.map((x) => x.slug) })
  }
}
sinVerificar(distritos, 'distritos')
sinVerificar(barrios, 'barrios')
sinVerificar(detalle, 'barrios-detalle')

// ── Eventos urbanísticos ─────────────────────────────────────────────────────
if (eventos.length > 0) {
  const distritoSlugs = new Set(distritos.map((d) => d.slug))
  const barrioSlugs = new Set(barrios.map((b) => b.slug))
  const idsVistos = new Set()
  const noOficiales = new Set()
  const validEstados = ['anunciado', 'licitado', 'en_obras', 'finalizado', 'aplazado']
  const validCategorias = ['Obras', 'Movilidad', 'Urbanismo', 'Regulación']

  for (const ev of eventos) {
    if (idsVistos.has(ev.id)) {
      issue('high', 'evento-id-duplicado', `Evento id duplicado: ${ev.id}`, { id: ev.id })
    }
    idsVistos.add(ev.id)

    if (ev.distrito !== null && !distritoSlugs.has(ev.distrito)) {
      issue('high', 'evento-distrito-invalido',
        `Evento "${ev.id}": distrito "${ev.distrito}" no existe en distritos.json`,
        { id: ev.id })
    }
    for (const b of ev.barrios_afectados ?? []) {
      if (!barrioSlugs.has(b)) noOficiales.add(`${b} (en ${ev.id})`)
    }
    if (!validEstados.includes(ev.estado)) {
      issue('mid', 'evento-estado-invalido',
        `Evento "${ev.id}": estado "${ev.estado}" no es válido`, { id: ev.id })
    }
    if (!validCategorias.includes(ev.categoria)) {
      issue('mid', 'evento-categoria-invalida',
        `Evento "${ev.id}": categoría "${ev.categoria}" no es válida`, { id: ev.id })
    }
    if (ev.verified === true && (!ev.fuente || !ev.fuente.url)) {
      issue('high', 'evento-verificado-sin-fuente',
        `Evento "${ev.id}" marcado verified:true pero sin fuente.url`, { id: ev.id })
    }
  }

  issue('info', 'eventos',
    `Eventos cargados: ${eventos.length} (${eventos.filter((e) => e.verified).length} verificados)`, {})
  if (noOficiales.size) {
    issue('info', 'evento-barrio-no-oficial',
      `${noOficiales.size} referencias a barrios no oficiales (probablemente PAUs/desarrollos)`,
      { ejemplos: [...noOficiales].slice(0, 5) })
  }

  // Distribución por categoría y estado
  const byCat = eventos.reduce((m, e) => ((m[e.categoria] = (m[e.categoria] || 0) + 1), m), {})
  const byEstado = eventos.reduce((m, e) => ((m[e.estado] = (m[e.estado] || 0) + 1), m), {})
  issue('info', 'eventos', `Por categoría: ${JSON.stringify(byCat)}`, {})
  issue('info', 'eventos', `Por estado: ${JSON.stringify(byEstado)}`, {})
}

// ── 4. Cobertura ─────────────────────────────────────────────────────────────
const distritosVerif = distritos.filter((d) => d.verified).length
issue('info', 'cobertura',
  `Distritos verificados: ${distritosVerif}/${distritos.length}`, {})
issue('info', 'cobertura',
  `Barrios en barrios.json: ${barrios.length}/131 oficiales`, {})
issue('info', 'cobertura',
  `Barrios con ficha detallada: ${detalle.length}/${barrios.length || 131}`, {})

// ── 5. Cifras en MDX vs JSON ─────────────────────────────────────────────────
const contentDir = D('content/articulos')
let mdxFiles = []
try { mdxFiles = readdirSync(contentDir).filter((f) => f.endsWith('.mdx')) } catch {}

for (const f of mdxFiles) {
  const txt = readFileSync(join(contentDir, f), 'utf8')
  for (const b of barrios) {
    if (!isNum(b.precioMedio)) continue
    const re = new RegExp(`${b.nombre}[\\s\\S]{0,200}?(\\d{1,2}[.,]?\\d{2,3})\\s*€/m`, 'gi')
    let match
    while ((match = re.exec(txt)) !== null) {
      const cifra = parseInt(match[1].replace(/[.,]/g, ''), 10)
      if (Number.isFinite(cifra) && Math.abs(cifra - b.precioMedio) / b.precioMedio > 0.05) {
        issue('mid', 'mdx-precio',
          `${f}: cita ${b.nombre} a ${cifra} €/m² pero barrios.json dice ${b.precioMedio}`,
          { archivo: f, barrio: b.slug })
      }
    }
  }
  for (const d of distritos) {
    if (!isNum(d.variacionAnual)) continue
    const re = new RegExp(`${d.nombre}[\\s\\S]{0,200}?([+\\-]?\\d{1,2}[.,]\\d)\\s*%`, 'gi')
    let match
    while ((match = re.exec(txt)) !== null) {
      const pct = parseFloat(match[1].replace(',', '.'))
      if (Number.isFinite(pct) && Math.abs(pct - d.variacionAnual) > 3) {
        issue('mid', 'mdx-variacion',
          `${f}: cita ${d.nombre} a ${pct}% pero distritos.json dice ${d.variacionAnual}%`,
          { archivo: f, distrito: d.slug })
      }
    }
  }
}

// ── Salida ───────────────────────────────────────────────────────────────────
const SEV_ORDER = { high: 0, mid: 1, warn: 2, info: 3 }
findings.sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity])

const ICON = { high: '🔴', mid: '🟠', warn: '🟡', info: 'ℹ️ ' }
const lines = []
lines.push(`# Auditoría interna de datos`)
lines.push(`Generado: ${new Date().toISOString().slice(0, 19)}`)
lines.push(``)
lines.push(`**Resumen**: ${findings.filter((f) => f.severity === 'high').length} críticos · ` +
           `${findings.filter((f) => f.severity === 'mid').length} medios · ` +
           `${findings.filter((f) => f.severity === 'warn').length} avisos · ` +
           `${findings.filter((f) => f.severity === 'info').length} info`)
lines.push(``)

const byCat = {}
for (const f of findings) (byCat[f.category] ??= []).push(f)

for (const cat of Object.keys(byCat)) {
  lines.push(`## ${cat}`)
  for (const f of byCat[cat]) {
    lines.push(`- ${ICON[f.severity]} ${f.msg}`)
    if (f.ctx && Object.keys(f.ctx).length) {
      lines.push(`  - contexto: \`${JSON.stringify(f.ctx)}\``)
    }
  }
  lines.push(``)
}

const out = lines.join('\n')
if (process.argv.includes('--write')) {
  const target = D('docs/audit-report.md')
  writeFileSync(target, out)
  console.log(`Informe escrito en ${target}`)
} else {
  console.log(out)
}

process.exit(findings.some((f) => f.severity === 'high') ? 1 : 0)
