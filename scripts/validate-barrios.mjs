#!/usr/bin/env node
// Validación estadística y semántica de barrios-detalle.json.
// Complementa audit-data.mjs con: cotas de crecimiento, outliers por distrito,
// uniformidad (dato de distrito infiltrado), orphan vars y V-shapes.
//
// Uso:
//   node scripts/validate-barrios.mjs           → stdout
//   node scripts/validate-barrios.mjs --write   → docs/validate-report.md
//   node scripts/validate-barrios.mjs --min high → solo críticos

import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D = (p) => join(ROOT, p)

const detalle = JSON.parse(readFileSync(D('data/barrios-detalle.json'), 'utf8'))
let barriosBase = []
try { barriosBase = JSON.parse(readFileSync(D('data/barrios.json'), 'utf8')) } catch {}

const findings = []
const issue = (severity, category, barrio, msg) =>
  findings.push({ severity, category, barrio, msg })

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

// ── 1. COTAS DE CRECIMIENTO ───────────────────────────────────────────────────
// Umbrales empíricos para el mercado madrileño (2021-2026)
const BOUNDS = {
  delta1yr_max:   55,   // % máximo YoY realista
  delta1yr_min:  -25,   // % mínimo YoY realista
  delta5yr_max:  160,   // % máximo a 5 años realista
  delta5yr_min:  -30,   // % mínimo a 5 años realista
  precio_min:   1200,   // €/m² mínimo absoluto en Madrid
  precio_max:  22000,   // €/m² máximo absoluto en Madrid
  rent_max:      9.5,   // % rentabilidad máxima realista
  rent_min:      1.0,   // % rentabilidad mínima realista
}

for (const b of detalle) {
  const { slug, nombre, precio_m2_actual: act, precio_m2_hace_1_anio: y1,
          precio_m2_hace_5_anios: y5, variacion_anual_pct: varAnual,
          rentabilidad_bruta_pct: rent } = b

  // Precio fuera de rango absoluto
  if (isNum(act)) {
    if (act < BOUNDS.precio_min)
      issue('high', 'precio-fuera-rango', slug,
        `precio_m2_actual ${act} €/m² por debajo del mínimo (${BOUNDS.precio_min})`)
    if (act > BOUNDS.precio_max)
      issue('high', 'precio-fuera-rango', slug,
        `precio_m2_actual ${act} €/m² por encima del máximo (${BOUNDS.precio_max})`)
  }

  // Variación anual calculada fuera de cotas
  if (isNum(act) && isNum(y1)) {
    const delta = ((act - y1) / y1) * 100
    if (delta > BOUNDS.delta1yr_max)
      issue('high', 'cota-1yr', slug,
        `Δ1yr=${delta.toFixed(1)}% (>${BOUNDS.delta1yr_max}%) — hace_1_anio=${y1}, actual=${act}`)
    if (delta < BOUNDS.delta1yr_min)
      issue('high', 'cota-1yr', slug,
        `Δ1yr=${delta.toFixed(1)}% (<${BOUNDS.delta1yr_min}%) — hace_1_anio=${y1}, actual=${act}`)
  }

  // Variación a 5 años fuera de cotas
  if (isNum(act) && isNum(y5)) {
    const delta5 = ((act - y5) / y5) * 100
    if (delta5 > BOUNDS.delta5yr_max)
      issue('high', 'cota-5yr', slug,
        `Δ5yr=${delta5.toFixed(1)}% (>${BOUNDS.delta5yr_max}%) — hace_5_anios=${y5}, actual=${act}`)
    if (delta5 < BOUNDS.delta5yr_min)
      issue('high', 'cota-5yr', slug,
        `Δ5yr=${delta5.toFixed(1)}% (<${BOUNDS.delta5yr_min}%) — hace_5_anios=${y5}, actual=${act}`)
  }

  // Rentabilidad fuera de rango
  if (isNum(rent)) {
    if (rent > BOUNDS.rent_max)
      issue('mid', 'cota-rentabilidad', slug,
        `rentabilidad_bruta_pct=${rent}% por encima del máximo (${BOUNDS.rent_max}%) — verificar precio/alquiler`)
    if (rent < BOUNDS.rent_min)
      issue('mid', 'cota-rentabilidad', slug,
        `rentabilidad_bruta_pct=${rent}% por debajo del mínimo (${BOUNDS.rent_min}%)`)
  }
}

// ── 2. V-SHAPE ────────────────────────────────────────────────────────────────
for (const b of detalle) {
  const { slug, precio_m2_actual: act, precio_m2_hace_1_anio: y1, precio_m2_hace_5_anios: y5 } = b

  if (isNum(y5) && isNum(y1) && y5 > y1) {
    const dropPct = ((y5 - y1) / y5 * 100).toFixed(1)
    const reboundPct = isNum(act) ? ((act - y1) / y1 * 100).toFixed(1) : 'n/a'
    issue('mid', 'v-shape', slug,
      `hace_5_anios (${y5}) > hace_1_anio (${y1}): caída implícita ${dropPct}%, rebote ${reboundPct}%`)
  }

  if (isNum(y5) && isNum(act) && y5 > act) {
    const dropPct = ((y5 - act) / y5 * 100).toFixed(1)
    issue('high', 'v-shape', slug,
      `hace_5_anios (${y5}) > actual (${act}): precio menor hoy que hace 5 años (−${dropPct}%) — verificar`)
  }
}

// ── 3. ORPHAN VAR ─────────────────────────────────────────────────────────────
for (const b of detalle) {
  if (isNum(b.variacion_anual_pct) && !isNum(b.precio_m2_hace_1_anio)) {
    issue('mid', 'orphan-var', b.slug,
      `variacion_anual_pct=${b.variacion_anual_pct}% declarada sin precio_m2_hace_1_anio — no verificable`)
  }
}

// ── 4. CONSISTENCIA DE FÓRMULAS ───────────────────────────────────────────────
const TOL = 0.2 // % tolerancia
for (const b of detalle) {
  const { slug, precio_m2_actual: act, precio_m2_hace_1_anio: y1,
          precio_m2_alquiler: alq, variacion_anual_pct: varStored,
          rentabilidad_bruta_pct: rentStored } = b

  if (isNum(act) && isNum(y1) && isNum(varStored)) {
    const varCalc = ((act - y1) / y1) * 100
    if (Math.abs(varCalc - varStored) > TOL)
      issue('mid', 'formula', slug,
        `variacion_anual_pct almacenada=${varStored}% vs calculada=${varCalc.toFixed(2)}% (Δ ${(varCalc - varStored).toFixed(2)} pp)`)
  }

  if (isNum(act) && isNum(alq) && isNum(rentStored)) {
    const rentCalc = (alq * 12 / act) * 100
    if (Math.abs(rentCalc - rentStored) > TOL)
      issue('mid', 'formula', slug,
        `rentabilidad almacenada=${rentStored}% vs calculada=${rentCalc.toFixed(2)}% (alq=${alq}, act=${act})`)
  }
}

// ── 5. OUTLIERS ESTADÍSTICOS POR DISTRITO ────────────────────────────────────
const OUTLIER_Z   = 2.5  // desviaciones estándar para flagear
const MIN_MUESTRA = 3    // mínimo de barrios con dato para calcular estadísticos

const campos = [
  { key: 'precio_m2_actual',       label: '€/m² actual' },
  { key: 'precio_m2_alquiler',     label: '€/m² alquiler' },
  { key: 'rentabilidad_bruta_pct', label: 'rentabilidad %' },
]

// Agrupar por distrito
const porDistrito = {}
for (const b of detalle) {
  ;(porDistrito[b.distrito] ??= []).push(b)
}

for (const [distrito, barrios] of Object.entries(porDistrito)) {
  for (const { key, label } of campos) {
    const vals = barrios.map((b) => b[key]).filter(isNum)
    if (vals.length < MIN_MUESTRA) continue

    const mean = vals.reduce((s, v) => s + v, 0) / vals.length
    const std  = Math.sqrt(vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length)
    if (std < 1) continue // sin dispersión, skip

    for (const b of barrios) {
      if (!isNum(b[key])) continue
      const z = Math.abs((b[key] - mean) / std)
      if (z > OUTLIER_Z) {
        const dir = b[key] > mean ? 'alto' : 'bajo'
        issue('mid', 'outlier', b.slug,
          `${label} ${b[key]} — ${z.toFixed(1)}σ ${dir} de la media del distrito ${distrito} (μ=${mean.toFixed(0)}, σ=${std.toFixed(0)})`)
      }
    }
  }
}

// ── 6. UNIFORMIDAD (dato de distrito infiltrado) ──────────────────────────────
const UNIFORM_THRESHOLD = 0.75 // ≥75% de barrios con mismo valor exacto
const camposUniformidad = [
  'precio_m2_alquiler',
  'variacion_anual_pct',
  'precio_m2_actual',
]

for (const [distrito, barrios] of Object.entries(porDistrito)) {
  for (const key of camposUniformidad) {
    const vals = barrios.map((b) => b[key]).filter(isNum)
    if (vals.length < 3) continue

    const freq = {}
    for (const v of vals) freq[v] = (freq[v] ?? 0) + 1
    const [moda, count] = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]

    if (count / vals.length >= UNIFORM_THRESHOLD) {
      const afectados = barrios.filter((b) => b[key] === Number(moda)).map((b) => b.slug)
      issue('mid', 'uniformidad', distrito,
        `${key}=${moda} idéntico en ${count}/${vals.length} barrios — probable dato de distrito. Afectados: ${afectados.join(', ')}`)
    }
  }
}

// ── 7. SALTO ANÓMALO ENTRE BARRIOS DEL MISMO DISTRITO ────────────────────────
// Compara precio_m2_actual contra la MEDIANA del distrito. Marca outlier
// solitario: >40% de desviación cuando ≤2 barrios caen en la misma franja.
const SALTO_THRESHOLD = 0.40
function median(arr) {
  if (arr.length === 0) return null
  const s = [...arr].sort((a, b) => a - b)
  const mid = s.length >> 1
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

for (const [distrito, barriosDist] of Object.entries(porDistrito)) {
  const vals = barriosDist.map((b) => b.precio_m2_actual).filter(isNum)
  if (vals.length < 4) continue
  const med = median(vals)
  if (!isNum(med) || med === 0) continue

  for (const b of barriosDist) {
    if (!isNum(b.precio_m2_actual)) continue
    const desv = (b.precio_m2_actual - med) / med
    if (Math.abs(desv) < SALTO_THRESHOLD) continue
    const enFranja = barriosDist.filter((x) =>
      isNum(x.precio_m2_actual) && Math.sign(x.precio_m2_actual - med) === Math.sign(b.precio_m2_actual - med) &&
      Math.abs((x.precio_m2_actual - med) / med) >= SALTO_THRESHOLD,
    ).length
    if (enFranja > 2) continue
    issue('mid', 'salto-vecinos', b.slug,
      `precio_m2_actual ${b.precio_m2_actual} difiere ${(desv * 100).toFixed(0)}% de la mediana del distrito ${distrito} (${med.toFixed(0)}); sólo ${enFranja} barrio(s) en esa franja`)
  }
}

// ── 8. ANTIGÜEDAD DE FUENTES ──────────────────────────────────────────────────
// Si verified:true pero TODAS las fuentes tienen fechaConsulta > 365 días.
const MAX_EDAD_DIAS = 365
const refDate = new Date()
const ageDays = (iso) => {
  const t = Date.parse(iso ?? '')
  return Number.isFinite(t) ? Math.floor((refDate.getTime() - t) / 86400000) : Infinity
}
for (const b of detalle) {
  if (b.verified !== true) continue
  const fuentes = b.fuentes ?? []
  if (fuentes.length === 0) continue
  const edades = fuentes.map((f) => ageDays(f.fechaConsulta))
  const minEdad = Math.min(...edades)
  if (minEdad > MAX_EDAD_DIAS) {
    issue('warn', 'fuentes-obsoletas', b.slug,
      `verified:true pero la fuente más reciente tiene ${minEdad} días (>${MAX_EDAD_DIAS})`)
  }
}

// ── 9. UNICIDAD Y REFERENCIA DE SLUGS ─────────────────────────────────────────
const slugCount = {}
for (const b of detalle) slugCount[b.slug] = (slugCount[b.slug] ?? 0) + 1
for (const [slug, n] of Object.entries(slugCount)) {
  if (n > 1) issue('high', 'slug-duplicado', slug, `slug aparece ${n} veces en barrios-detalle.json`)
}
if (barriosBase.length > 0) {
  const baseSlugs = new Set(barriosBase.map((b) => b.slug))
  for (const b of detalle) {
    if (!baseSlugs.has(b.slug)) {
      issue('high', 'slug-huerfano', b.slug,
        `slug "${b.slug}" en barrios-detalle pero no existe en barrios.json`)
    }
  }
}

// ── SALIDA ────────────────────────────────────────────────────────────────────
const minArg = process.argv.find((a) => a.startsWith('--min='))
const minSev  = minArg ? minArg.split('=')[1] : null
const SEV_ORDER = { high: 0, mid: 1, warn: 2, info: 3 }
const SEV_LABEL = { high: 'high', mid: 'mid', warn: 'warn', info: 'info' }

let visible = findings
if (minSev && SEV_ORDER[minSev] !== undefined)
  visible = findings.filter((f) => SEV_ORDER[f.severity] <= SEV_ORDER[minSev])

visible.sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity])

const ICON = { high: '🔴', mid: '🟠', warn: '🟡', info: 'ℹ️ ' }
const lines = []
lines.push(`# Validación estadística — barrios-detalle`)
lines.push(`Generado: ${new Date().toISOString().slice(0, 19)}`)
lines.push(``)
lines.push(`**Resumen**: ` +
  `${findings.filter((f) => f.severity === 'high').length} críticos · ` +
  `${findings.filter((f) => f.severity === 'mid').length} medios · ` +
  `${findings.filter((f) => f.severity === 'warn').length} avisos`)
lines.push(``)
lines.push(`| Severidad | Check | Barrio/Distrito | Detalle |`)
lines.push(`|-----------|-------|-----------------|---------|`)
for (const f of visible) {
  lines.push(`| ${ICON[f.severity]} ${f.severity} | ${f.category} | \`${f.barrio}\` | ${f.msg} |`)
}
lines.push(``)

// Resumen por check
const byCategory = {}
for (const f of findings) (byCategory[f.category] ??= []).push(f)
lines.push(`## Resumen por check`)
for (const [cat, items] of Object.entries(byCategory).sort()) {
  const h = items.filter((i) => i.severity === 'high').length
  const m = items.filter((i) => i.severity === 'mid').length
  lines.push(`- **${cat}**: ${items.length} total (${h} críticos, ${m} medios)`)
}

const out = lines.join('\n')
if (process.argv.includes('--write')) {
  const target = D('docs/validate-report.md')
  writeFileSync(target, out, 'utf8')
  console.log(`Informe escrito en ${target}`)
} else {
  console.log(out)
}

process.exit(findings.some((f) => f.severity === 'high') ? 1 : 0)
