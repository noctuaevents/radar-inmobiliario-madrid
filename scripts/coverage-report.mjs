#!/usr/bin/env node
// Mide la **cobertura real por fuente** de los campos numéricos de
// distritos.json y barrios-detalle.json. Por cada (registro, campo) examina
// si existe una entrada en `fuentes[]` con ese campo, URL válida, y
// `fechaConsulta` dentro de la ventana de frescura.
//
// No modifica datos.
//
// Uso:
//   node scripts/coverage-report.mjs                       → stdout
//   node scripts/coverage-report.mjs --write               → data/_reports/coverage.{md,json}
//   node scripts/coverage-report.mjs --max-edad-dias=180   → ventana de frescura

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D = (p) => join(ROOT, p)

const CAMPOS_DISTRITO = [
  'precioMedio',
  'alquilerM2',
  'rentabilidadBrutaPct',
  'variacionAnual',
  'variacionQuinquenal',
  'transaccionesUltimoAno',
]

const CAMPOS_BARRIO_DETALLE = [
  'precio_m2_actual',
  'precio_m2_hace_1_anio',
  'precio_m2_hace_5_anios',
  'precio_m2_alquiler',
  'rentabilidad_bruta_pct',
  'variacion_anual_pct',
]

const CAMPOS_CRITICOS = new Set(['precioMedio', 'alquilerM2', 'precio_m2_actual', 'precio_m2_alquiler'])

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

function isValidUrl(s) {
  if (typeof s !== 'string' || s.length === 0) return false
  try { new URL(s); return true } catch { return false }
}

function daysBetween(isoDate, refDate) {
  if (typeof isoDate !== 'string') return Infinity
  const t = Date.parse(isoDate)
  if (!Number.isFinite(t)) return Infinity
  return Math.floor((refDate.getTime() - t) / (1000 * 60 * 60 * 24))
}

// Devuelve estado para un campo: ok / sin_fuente / fuente_caducada /
// url_invalida / valor_null. `valor_null` significa que el JSON no tiene
// valor (no se publica), así que la falta de fuente no es un problema.
export function evaluarCampo(registro, campo, { maxEdadDias, refDate }) {
  if (!isNum(registro[campo])) return { estado: 'valor_null' }

  const fuentes = (registro.fuentes ?? []).filter((f) => f.campo === campo)
  if (fuentes.length === 0) return { estado: 'sin_fuente' }

  let mejor = null
  for (const f of fuentes) {
    if (!isValidUrl(f.url)) continue
    const edad = daysBetween(f.fechaConsulta, refDate)
    if (mejor === null || edad < mejor.edad) {
      mejor = { url: f.url, fechaConsulta: f.fechaConsulta, edad, fuente: f.fuente }
    }
  }

  if (mejor === null) return { estado: 'url_invalida' }
  if (mejor.edad > maxEdadDias) {
    return { estado: 'fuente_caducada', edad: mejor.edad, fechaConsulta: mejor.fechaConsulta }
  }
  return { estado: 'ok', edad: mejor.edad, fechaConsulta: mejor.fechaConsulta, fuente: mejor.fuente }
}

export function buildMatrix(registros, campos, opts) {
  const matriz = []
  for (const r of registros) {
    const fila = { slug: r.slug, nombre: r.nombre, distrito: r.distrito ?? null, campos: {} }
    for (const c of campos) fila.campos[c] = evaluarCampo(r, c, opts)
    matriz.push(fila)
  }
  return matriz
}

export function summarizeMatrix(matriz, campos) {
  const summary = {}
  for (const c of campos) {
    const por = { ok: 0, sin_fuente: 0, fuente_caducada: 0, url_invalida: 0, valor_null: 0 }
    for (const fila of matriz) por[fila.campos[c].estado]++
    summary[c] = por
  }
  return summary
}

function renderMarkdown(distMatriz, detMatriz, opts) {
  const distSum = summarizeMatrix(distMatriz, CAMPOS_DISTRITO)
  const detSum  = summarizeMatrix(detMatriz, CAMPOS_BARRIO_DETALLE)

  const ICON = { ok: '✅', sin_fuente: '❌', fuente_caducada: '⏰', url_invalida: '🔗', valor_null: '⬜' }
  const lines = []
  lines.push(`# Cobertura por fuente`)
  lines.push(`Generado: ${new Date().toISOString().slice(0, 19)}`)
  lines.push(`Ventana de frescura: ≤ ${opts.maxEdadDias} días desde \`fechaConsulta\``)
  lines.push(``)

  const renderTable = (matriz, sum, campos, label) => {
    const total = matriz.length
    lines.push(`## ${label} (${total} registros)`)
    lines.push(``)
    lines.push(`| Campo | ✅ ok | ❌ sin fuente | ⏰ caducada | 🔗 url inv. | ⬜ null | % cobertura* |`)
    lines.push(`|-------|------:|--------------:|-----------:|-----------:|--------:|-------------:|`)
    for (const c of campos) {
      const s = sum[c]
      const informados = total - s.valor_null
      const pct = informados === 0 ? '—' : `${(s.ok / informados * 100).toFixed(0)}%`
      const star = CAMPOS_CRITICOS.has(c) ? '★' : ''
      lines.push(`| \`${c}\`${star} | ${s.ok} | ${s.sin_fuente} | ${s.fuente_caducada} | ${s.url_invalida} | ${s.valor_null} | ${pct} |`)
    }
    lines.push(``)
    lines.push(`\\* % cobertura = ok / (registros con valor no nulo). ★ = campo crítico.`)
    lines.push(``)
  }

  renderTable(distMatriz, distSum, CAMPOS_DISTRITO, 'Distritos')
  renderTable(detMatriz, detSum, CAMPOS_BARRIO_DETALLE, 'Barrios (detalle)')

  // Listados detallados para campos críticos
  lines.push(`## Registros sin respaldo en campos críticos`)
  const criticos = [
    { matriz: distMatriz, campo: 'precioMedio',       label: 'distritos · precioMedio' },
    { matriz: distMatriz, campo: 'alquilerM2',        label: 'distritos · alquilerM2' },
    { matriz: detMatriz,  campo: 'precio_m2_actual',  label: 'barrios · precio_m2_actual' },
    { matriz: detMatriz,  campo: 'precio_m2_alquiler',label: 'barrios · precio_m2_alquiler' },
  ]
  for (const { matriz, campo, label } of criticos) {
    const sin = matriz.filter((f) => f.campos[campo].estado === 'sin_fuente')
    const cad = matriz.filter((f) => f.campos[campo].estado === 'fuente_caducada')
    const inv = matriz.filter((f) => f.campos[campo].estado === 'url_invalida')
    if (sin.length === 0 && cad.length === 0 && inv.length === 0) {
      lines.push(`- **${label}**: ✅ todos los registros con valor tienen fuente válida y vigente.`)
      continue
    }
    lines.push(`- **${label}**:`)
    if (sin.length) lines.push(`  - ${ICON.sin_fuente} sin_fuente (${sin.length}): ${sin.map((f) => f.slug).join(', ')}`)
    if (cad.length) lines.push(`  - ${ICON.fuente_caducada} fuente_caducada (${cad.length}): ${cad.map((f) => `${f.slug} (${f.campos[campo].edad}d)`).join(', ')}`)
    if (inv.length) lines.push(`  - ${ICON.url_invalida} url_invalida (${inv.length}): ${inv.map((f) => f.slug).join(', ')}`)
  }
  lines.push(``)

  return lines.join('\n')
}

function main() {
  const argv = process.argv.slice(2)
  const writeMode = argv.includes('--write')
  const edadArg = argv.find((a) => a.startsWith('--max-edad-dias='))
  const maxEdadDias = edadArg ? parseInt(edadArg.split('=')[1], 10) : 180
  const refDate = new Date()

  const distritos = JSON.parse(readFileSync(D('data/distritos.json'), 'utf8'))
  const detalle   = JSON.parse(readFileSync(D('data/barrios-detalle.json'), 'utf8'))

  const opts = { maxEdadDias, refDate }
  const distMatriz = buildMatrix(distritos, CAMPOS_DISTRITO, opts)
  const detMatriz  = buildMatrix(detalle, CAMPOS_BARRIO_DETALLE, opts)

  const md = renderMarkdown(distMatriz, detMatriz, { maxEdadDias })
  const jsonOut = {
    generado: refDate.toISOString(),
    max_edad_dias: maxEdadDias,
    distritos: {
      matriz: distMatriz,
      resumen: summarizeMatrix(distMatriz, CAMPOS_DISTRITO),
    },
    barrios_detalle: {
      matriz: detMatriz,
      resumen: summarizeMatrix(detMatriz, CAMPOS_BARRIO_DETALLE),
    },
  }

  if (writeMode) {
    const outDir = D('data/_reports')
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, 'coverage.md'), md, 'utf8')
    writeFileSync(join(outDir, 'coverage.json'), JSON.stringify(jsonOut, null, 2), 'utf8')
    console.log(`Informes escritos en ${outDir}`)
  } else {
    console.log(md)
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main()
}
