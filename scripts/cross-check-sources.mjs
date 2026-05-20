#!/usr/bin/env node
// Cruza distritos.json contra los CSV oficiales en data/_sources/ usando los
// parsers de scripts/sources/. Sólo reporta — no modifica datos.
//
// Para cada campo numérico cubierto por algún CSV, calcula delta_pct y lo
// clasifica: match (≤3%), tolerable (3–10%), discrepancia (>10%), sin_fuente.
//
// Uso:
//   node scripts/cross-check-sources.mjs                  → stdout
//   node scripts/cross-check-sources.mjs --write          → data/_reports/cross-check.{md,json}
//   node scripts/cross-check-sources.mjs --max-discrepancias=0 → exit 1 si hay ≥1 discrepancia
//
// Nota: los parsers actuales sólo devuelven datos a nivel **distrito**.
// barrios-detalle.json se incluye en el JSON de salida marcado como
// `sin_fuente` (no hay CSV oficial por barrio todavía).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readAytoPrecioVenta, readAytoTransacciones } from './sources/ayto-venta.mjs'
import { readAytoAlquiler } from './sources/ayto-precios.mjs'
import { readIdealistaReport } from './sources/idealista-report.mjs'
import { readFotocasa, readFotocasaVariacion } from './sources/fotocasa.mjs'
import { readIdealistaVenta } from './sources/idealista-venta.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D = (p) => join(ROOT, p)

export const THRESHOLDS = {
  match: 3,        // |delta_pct| ≤ 3%
  tolerable: 10,   // 3% < |delta_pct| ≤ 10%
  // > 10% → discrepancia
}

// Tolerancia absoluta extra para variaciones (%), que son magnitudes pequeñas
// y un delta_pct relativo no tiene sentido cuando una es 0.
const VAR_ABS_TOL_PP = 1.5  // ±1.5 puntos porcentuales = match

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

// Una entrada del informe: { slug, scope, campo, json, csv, fuente, delta_pct, clase }
export function crossCheckDistritos(distritos, sources) {
  const findings = []
  const { aytoVenta, aytoTransacciones, aytoAlquiler, idealista, fotocasa, fotocasaVariacion, idealistaVenta } = sources

  // Cada campo de distrito y de qué Maps puede recibir valores.
  // Una clave puede tener múltiples fuentes (se reportan todas).
  const checks = [
    { campo: 'precioMedio',            from: [
        ['Ayto. Madrid (registral)', aytoVenta,      'precioMedio'],
        ['Idealista',                idealista,       'precioMedio'],
        ['Fotocasa (oferta)',        fotocasa,        'precioMedio'],
        ['Idealista (venta TSV)',    idealistaVenta,  'precioMedio'],
    ] },
    { campo: 'transaccionesUltimoAno', from: [['Ayto. Madrid (registral)', aytoTransacciones, 'transaccionesUltimoAno']] },
    { campo: 'alquilerM2',             from: [['Ayto. Madrid (alquiler)', aytoAlquiler, 'alquilerM2']] },
    { campo: 'variacionAnual',         from: [
        ['Idealista',              idealista,          'variacionAnual'],
        ['Fotocasa (variación)',   fotocasaVariacion,  'variacionAnual'],
    ], absPp: true },
    { campo: 'variacionQuinquenal',    from: [['Idealista', idealista, 'variacionQuinquenal']], absPp: true },
  ]

  for (const d of distritos) {
    for (const { campo, from, absPp } of checks) {
      const jsonVal = d[campo]
      let anyCsvHit = false

      for (const [fuenteLabel, map, csvKey] of from) {
        if (!map) continue
        const csvEntry = map.get(d.slug)
        if (!csvEntry) continue
        const csvVal = csvEntry[csvKey]
        if (!isNum(csvVal)) continue
        anyCsvHit = true

        if (!isNum(jsonVal)) {
          findings.push({
            scope: 'distrito', slug: d.slug, nombre: d.nombre, campo, fuente: fuenteLabel,
            json: jsonVal ?? null, csv: csvVal, delta_pct: null, clase: 'json_null',
          })
          continue
        }

        let clase, deltaPct = null, deltaPp = null
        if (absPp) {
          deltaPp = jsonVal - csvVal
          const a = Math.abs(deltaPp)
          if (a <= VAR_ABS_TOL_PP)              clase = 'match'
          else if (a <= VAR_ABS_TOL_PP * 3.33)  clase = 'tolerable'  // ~5pp
          else                                  clase = 'discrepancia'
        } else {
          deltaPct = csvVal === 0 ? null : ((jsonVal - csvVal) / csvVal) * 100
          const a = deltaPct === null ? Infinity : Math.abs(deltaPct)
          if (a <= THRESHOLDS.match)            clase = 'match'
          else if (a <= THRESHOLDS.tolerable)   clase = 'tolerable'
          else                                  clase = 'discrepancia'
        }

        findings.push({
          scope: 'distrito', slug: d.slug, nombre: d.nombre, campo, fuente: fuenteLabel,
          json: jsonVal, csv: csvVal, delta_pct: deltaPct, delta_pp: deltaPp, clase,
        })
      }

      if (!anyCsvHit && isNum(jsonVal)) {
        findings.push({
          scope: 'distrito', slug: d.slug, nombre: d.nombre, campo, fuente: null,
          json: jsonVal, csv: null, delta_pct: null, clase: 'sin_fuente',
        })
      }
    }
  }

  return findings
}

// Para cada barrio con campos numéricos relevantes, marcamos sin_fuente: los
// parsers actuales no proveen datos por barrio. Esto explicita el agujero.
export function crossCheckBarrios(detalle) {
  const findings = []
  const camposBarrio = ['precio_m2_actual', 'precio_m2_alquiler', 'variacion_anual_pct']
  for (const b of detalle) {
    for (const campo of camposBarrio) {
      if (!isNum(b[campo])) continue
      findings.push({
        scope: 'barrio', slug: b.slug, nombre: b.nombre, distrito: b.distrito,
        campo, fuente: null, json: b[campo], csv: null, delta_pct: null, clase: 'sin_fuente',
      })
    }
  }
  return findings
}

function buildSummary(findings) {
  const byClase = { match: 0, tolerable: 0, discrepancia: 0, sin_fuente: 0, json_null: 0 }
  for (const f of findings) byClase[f.clase] = (byClase[f.clase] ?? 0) + 1
  return byClase
}

function renderMarkdown(distFindings, barFindings, sources) {
  const all = [...distFindings, ...barFindings]
  const summary = buildSummary(all)
  const distSummary = buildSummary(distFindings)

  const sourcesPresent = []
  if (sources.aytoVenta.size)          sourcesPresent.push(`Ayto. Venta (${sources.aytoVenta.size} distritos)`)
  if (sources.aytoTransacciones.size)  sourcesPresent.push(`Ayto. Transacciones (${sources.aytoTransacciones.size} distritos)`)
  if (sources.aytoAlquiler.size)       sourcesPresent.push(`Ayto. Alquiler (${sources.aytoAlquiler.size} distritos)`)
  if (sources.idealista.size)          sourcesPresent.push(`Idealista (${sources.idealista.size} distritos)`)
  if (sources.fotocasa.size)           sourcesPresent.push(`Fotocasa precios (${sources.fotocasa.size} distritos)`)
  if (sources.fotocasaVariacion?.size) sourcesPresent.push(`Fotocasa variación (${sources.fotocasaVariacion.size} distritos)`)
  if (sources.idealistaVenta?.size)    sourcesPresent.push(`Idealista venta TSV (${sources.idealistaVenta.size} distritos)`)

  const sourcesMissing = []
  if (!sources.aytoVenta.size)         sourcesMissing.push('precio-venta-distritos*.csv (Ayto.)')
  if (!sources.aytoTransacciones.size) sourcesMissing.push('transacciones-distritos*.csv (Ayto.)')
  if (!sources.aytoAlquiler.size)      sourcesMissing.push('alquiler-distritos*.csv (Ayto.)')
  if (!sources.fotocasa.size)          sourcesMissing.push('fotocasa-distritos*.html')

  const ICON = { match: '✅', tolerable: '🟡', discrepancia: '🔴', sin_fuente: '⚪', json_null: '⬜' }
  const lines = []
  lines.push(`# Cross-check JSON vs CSV oficial`)
  lines.push(`Generado: ${new Date().toISOString().slice(0, 19)}`)
  lines.push(``)
  lines.push(`**Fuentes cargadas:** ${sourcesPresent.length ? sourcesPresent.join(' · ') : '_ninguna_'}`)
  if (sourcesMissing.length) {
    lines.push(``)
    lines.push(`**Datasets ausentes en \`data/_sources/\`:**`)
    for (const m of sourcesMissing) lines.push(`- ${m}`)
    lines.push(``)
    lines.push(`Ver [data/_sources/DATASETS.md](../_sources/DATASETS.md) para origen y descarga.`)
  }
  lines.push(``)
  lines.push(`**Resumen global**: ` +
    `${summary.match} match · ${summary.tolerable} tolerable · ` +
    `${summary.discrepancia} discrepancia · ${summary.sin_fuente} sin fuente · ` +
    `${summary.json_null} json null`)
  lines.push(``)
  lines.push(`**Distritos** (los únicos con CSV oficial disponible): ` +
    `${distSummary.match}/${distSummary.tolerable}/${distSummary.discrepancia}/${distSummary.sin_fuente} ` +
    `(match/tolerable/discrepancia/sin_fuente)`)
  lines.push(``)

  // Top 20 peores discrepancias (numéricas)
  const numericFindings = distFindings.filter((f) => f.clase === 'discrepancia' || f.clase === 'tolerable')
  numericFindings.sort((a, b) => {
    const va = a.delta_pct !== null ? Math.abs(a.delta_pct) : Math.abs(a.delta_pp ?? 0)
    const vb = b.delta_pct !== null ? Math.abs(b.delta_pct) : Math.abs(b.delta_pp ?? 0)
    return vb - va
  })
  lines.push(`## Top discrepancias (distritos)`)
  if (numericFindings.length === 0) {
    lines.push(`_Sin discrepancias numéricas detectadas._`)
  } else {
    lines.push(`| Clase | Distrito | Campo | JSON | CSV | Δ | Fuente |`)
    lines.push(`|-------|----------|-------|-----:|----:|---|--------|`)
    for (const f of numericFindings.slice(0, 20)) {
      const delta = f.delta_pct !== null
        ? `${f.delta_pct >= 0 ? '+' : ''}${f.delta_pct.toFixed(1)}%`
        : `${f.delta_pp >= 0 ? '+' : ''}${f.delta_pp.toFixed(1)}pp`
      lines.push(`| ${ICON[f.clase]} ${f.clase} | ${f.nombre} | \`${f.campo}\` | ${f.json} | ${f.csv} | ${delta} | ${f.fuente} |`)
    }
  }
  lines.push(``)

  // Sin fuente — agrupado por campo
  const sinFuenteDist = distFindings.filter((f) => f.clase === 'sin_fuente')
  const porCampo = {}
  for (const f of sinFuenteDist) (porCampo[f.campo] ??= []).push(f.nombre)
  lines.push(`## Distritos con valor pero sin CSV oficial`)
  if (Object.keys(porCampo).length === 0) {
    lines.push(`_Todos los campos de distrito tienen al menos una fuente CSV._`)
  } else {
    for (const [campo, nombres] of Object.entries(porCampo)) {
      lines.push(`- \`${campo}\`: ${nombres.length} distritos (${nombres.join(', ')})`)
    }
  }
  lines.push(``)

  lines.push(`## Barrios`)
  lines.push(`No existe CSV oficial por barrio en \`scripts/sources/\` todavía. ` +
    `${barFindings.length} valores en \`barrios-detalle.json\` quedan **sin verificación externa**.`)
  lines.push(``)

  return lines.join('\n')
}

function main() {
  const argv = process.argv.slice(2)
  const writeMode = argv.includes('--write')
  const maxArg = argv.find((a) => a.startsWith('--max-discrepancias='))
  const maxDiscrepancias = maxArg ? parseInt(maxArg.split('=')[1], 10) : Infinity

  const distritos = JSON.parse(readFileSync(D('data/distritos.json'), 'utf8'))
  const detalle   = JSON.parse(readFileSync(D('data/barrios-detalle.json'), 'utf8'))

  const sourcesDir = D('data/_sources')
  const sources = {
    aytoVenta:          readAytoPrecioVenta(sourcesDir),
    aytoTransacciones:  readAytoTransacciones(sourcesDir),
    aytoAlquiler:       readAytoAlquiler(sourcesDir),
    idealista:          readIdealistaReport(sourcesDir),
    fotocasa:           readFotocasa(sourcesDir),
    fotocasaVariacion:  readFotocasaVariacion(sourcesDir),
    idealistaVenta:     readIdealistaVenta(sourcesDir),
  }

  const distFindings = crossCheckDistritos(distritos, sources)
  const barFindings  = crossCheckBarrios(detalle)
  const all = [...distFindings, ...barFindings]
  const summary = buildSummary(all)

  const md = renderMarkdown(distFindings, barFindings, sources)
  const jsonOut = {
    generado: new Date().toISOString(),
    fuentes_cargadas: {
      ayto_venta:             sources.aytoVenta.size,
      ayto_transacciones:     sources.aytoTransacciones.size,
      ayto_alquiler:          sources.aytoAlquiler.size,
      idealista:              sources.idealista.size,
      fotocasa:               sources.fotocasa.size,
      fotocasa_variacion:     sources.fotocasaVariacion.size,
      idealista_venta_tsv:    sources.idealistaVenta.size,
    },
    resumen: summary,
    distritos: distFindings,
    barrios: barFindings,
  }

  if (writeMode) {
    const outDir = D('data/_reports')
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, 'cross-check.md'), md, 'utf8')
    writeFileSync(join(outDir, 'cross-check.json'), JSON.stringify(jsonOut, null, 2), 'utf8')
    console.log(`Informes escritos en ${outDir}`)
  } else {
    console.log(md)
  }

  process.exit(summary.discrepancia > maxDiscrepancias ? 1 : 0)
}

// Ejecuta sólo si se invoca como script (no al importar para tests)
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main()
}
