import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { resolveSlug, DISTRITO_SLUGS } from './slugify.mjs'

const VALID_SLUGS  = new Set(DISTRITO_SLUGS.values())
const FUENTE_LABEL = 'Ayuntamiento de Madrid — Estadística del mercado de vivienda (registral)'

export function readAytoPrecioVenta(sourcesDir, fecha) {
  const file = findFile(sourcesDir, /^precio-venta-distritos.*\.csv$/)
  if (!file) return new Map()
  const csv = readFileSync(file, 'utf8')
  return parseAytoVentaCsv(csv, file, fecha ?? new Date().toISOString().slice(0, 10))
}

export function readAytoTransacciones(sourcesDir, fecha) {
  const file = findFile(sourcesDir, /^transacciones-distritos.*\.csv$/)
  if (!file) return new Map()
  const csv = readFileSync(file, 'utf8')
  return parseAytoTransaccionesCsv(csv, file, fecha ?? new Date().toISOString().slice(0, 10))
}

export function parseAytoVentaCsv(csvText, url, fecha) {
  const { headers, lines, sep } = parseHeader(csvText)
  const iDistrito = findCol(headers, ['DISTRITO', 'NOMBRE_DISTRITO', 'NOMBRE'])
  const iPrecio   = findCol(headers, [
    'PRECIO MEDIO DECLARADO (€/M²)', 'PRECIO MEDIO DECLARADO (EUR/M2)',
    'PRECIO MEDIO', 'PRECIO_MEDIO_M2', 'PRECIO M2', 'PRECIO',
  ])
  if (iDistrito === -1) throw new Error(`parseAytoVentaCsv: no district column. Headers: ${headers.join(', ')}`)
  if (iPrecio   === -1) throw new Error(`parseAytoVentaCsv: no price column. Headers: ${headers.join(', ')}`)

  const result = new Map()
  for (let i = 1; i < lines.length; i++) {
    const cols  = lines[i].split(sep).map((c) => c.trim().replace(/"/g, ''))
    const slug  = resolveSlug(cols[iDistrito] ?? '')
    if (!VALID_SLUGS.has(slug)) continue
    const precioMedio = Math.round(parseFloat((cols[iPrecio] ?? '').replace(',', '.')))
    if (!Number.isFinite(precioMedio)) continue
    result.set(slug, {
      precioMedio,
      fuentes: [{ campo: 'precioMedio', fuente: FUENTE_LABEL, url, fechaConsulta: fecha }],
    })
  }
  return result
}

export function parseAytoTransaccionesCsv(csvText, url, fecha) {
  const { headers, lines, sep } = parseHeader(csvText)
  const iDistrito      = findCol(headers, ['DISTRITO', 'NOMBRE_DISTRITO', 'NOMBRE'])
  const iTransacciones = findCol(headers, [
    'TOTAL TRANSACCIONES', 'TRANSACCIONES', 'TOTAL', 'NUM_TRANSACCIONES',
  ])
  if (iDistrito      === -1) throw new Error(`parseAytoTransaccionesCsv: no district column. Headers: ${headers.join(', ')}`)
  if (iTransacciones === -1) throw new Error(`parseAytoTransaccionesCsv: no transacciones column. Headers: ${headers.join(', ')}`)

  const result = new Map()
  for (let i = 1; i < lines.length; i++) {
    const cols  = lines[i].split(sep).map((c) => c.trim().replace(/"/g, ''))
    const slug  = resolveSlug(cols[iDistrito] ?? '')
    if (!VALID_SLUGS.has(slug)) continue
    const transaccionesUltimoAno = parseInt(cols[iTransacciones] ?? '', 10)
    if (!Number.isFinite(transaccionesUltimoAno)) continue
    result.set(slug, {
      transaccionesUltimoAno,
      fuentes: [{ campo: 'transaccionesUltimoAno', fuente: FUENTE_LABEL, url, fechaConsulta: fecha }],
    })
  }
  return result
}

function parseHeader(csvText) {
  const lines   = csvText.trim().split(/\r?\n/)
  if (lines.length < 2) throw new Error('CSV has no data rows')
  const sep     = lines[0].includes(';') ? ';' : ','
  const headers = lines[0].split(sep).map((h) => h.trim().toUpperCase())
  return { headers, lines, sep }
}

function findFile(sourcesDir, pattern) {
  let files
  try { files = readdirSync(sourcesDir) } catch { return null }
  const matches = files.filter((f) => pattern.test(f)).sort().reverse()
  return matches.length > 0 ? join(sourcesDir, matches[0]) : null
}

function findCol(headers, candidates) {
  for (const c of candidates) {
    const i = headers.indexOf(c)
    if (i !== -1) return i
  }
  return -1
}
