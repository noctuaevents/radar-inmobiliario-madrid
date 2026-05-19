import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { resolveSlug, DISTRITO_SLUGS } from './slugify.mjs'

const VALID_SLUGS = new Set(DISTRITO_SLUGS.values())
const FUENTE_LABEL = 'Ayuntamiento de Madrid — Estadística del mercado de vivienda en alquiler'

// Finds and reads the most recent alquiler-distritos*.csv from sourcesDir.
// Returns empty Map if file not found (non-fatal: user may not have downloaded yet).
export function readAytoAlquiler(sourcesDir, fecha) {
  const file = findFile(sourcesDir, /^alquiler-distritos.*\.csv$/)
  if (!file) return new Map()
  const csv = readFileSync(file, 'utf8')
  return parseAytoCsv(csv, file, fecha ?? new Date().toISOString().slice(0, 10))
}

// Pure parser — exported for testing.
export function parseAytoCsv(csvText, url, fecha) {
  const lines = csvText.trim().split(/\r?\n/)
  if (lines.length < 2) throw new Error('parseAytoCsv: CSV has no data rows')

  const sep     = lines[0].includes(';') ? ';' : ','
  const headers = lines[0].split(sep).map((h) => h.trim().toUpperCase())

  const iDistrito = findCol(headers, ['DISTRITO', 'NOMBRE_DISTRITO', 'NOMBRE'])
  const iPrecio   = findCol(headers, [
    'RENTA MEDIA (€/M²/MES)', 'RENTA MEDIA (EUR/M2/MES)', 'RENTA MEDIA',
    'PRECIO_MEDIO_M2', 'PRECIO_M2', 'PRECIO MEDIO M2', 'PRECIO',
  ])

  if (iDistrito === -1) throw new Error(`parseAytoCsv: no district column found. Headers: ${headers.join(', ')}`)
  if (iPrecio   === -1) throw new Error(`parseAytoCsv: no price column found. Headers: ${headers.join(', ')}`)

  const result = new Map()
  for (let i = 1; i < lines.length; i++) {
    const cols      = lines[i].split(sep).map((c) => c.trim().replace(/"/g, ''))
    const slug      = resolveSlug(cols[iDistrito] ?? '')
    if (!VALID_SLUGS.has(slug)) continue

    const alquilerM2 = parseFloat((cols[iPrecio] ?? '').replace(',', '.'))
    if (!Number.isFinite(alquilerM2)) continue

    result.set(slug, {
      alquilerM2,
      fuentes: [{ campo: 'alquilerM2', fuente: FUENTE_LABEL, url, fechaConsulta: fecha }],
    })
  }
  return result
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
