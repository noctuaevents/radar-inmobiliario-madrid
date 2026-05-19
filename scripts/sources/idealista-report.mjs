import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { resolveSlug, DISTRITO_SLUGS } from './slugify.mjs'

const VALID_SLUGS  = new Set(DISTRITO_SLUGS.values())
const FUENTE_LABEL = 'Idealista — Informe trimestral de precios de vivienda en venta'

// Returns path of most-recent idealista-*.csv in sourcesDir, or null.
export function findIdealistaFile(sourcesDir) {
  let files
  try { files = readdirSync(sourcesDir) } catch { return null }
  const matches = files.filter((f) => /^idealista-.*\.csv$/.test(f)).sort().reverse()
  return matches.length > 0 ? join(sourcesDir, matches[0]) : null
}

// Reads most-recent Idealista CSV from sourcesDir and returns parsed data.
export function readIdealistaReport(sourcesDir, fecha) {
  const file = findIdealistaFile(sourcesDir)
  if (!file) return new Map()
  const csv = readFileSync(file, 'utf8')
  return parseIdealistaReport(csv, file, fecha ?? new Date().toISOString().slice(0, 10))
}

// Pure parser — exported for testing.
export function parseIdealistaReport(csvText, url, fecha) {
  const lines = csvText.trim().split(/\r?\n/)
  if (lines.length < 2) return new Map()

  const sep     = lines[0].includes(';') ? ';' : ','
  const headers = lines[0].split(sep).map((h) => h.trim())

  const iPrecio    = findColKw(headers, ['Precio m²', 'Precio', 'Price'])
  const iVarAnual  = findColKw(headers, ['Var. anual', 'Var. 1 año', 'Anual'])
  const iVar5yr    = findColKw(headers, ['Var. 5 años', 'Var. 5', '5 años'])

  const result = new Map()
  for (let i = 1; i < lines.length; i++) {
    const cols   = lines[i].split(sep).map((c) => c.trim().replace(/"/g, ''))
    const slug   = resolveSlug(cols[0] ?? '')
    if (!VALID_SLUGS.has(slug)) continue

    const precioMedio         = iPrecio   >= 0 ? parseNum(cols[iPrecio])   : null
    const variacionAnual      = iVarAnual >= 0 ? parseNum(cols[iVarAnual]) : null
    const variacionQuinquenal = iVar5yr   >= 0 ? parseNum(cols[iVar5yr])   : null

    const fuentes = []
    const addF = (campo) => fuentes.push({ campo, fuente: FUENTE_LABEL, url, fechaConsulta: fecha })
    if (precioMedio !== null)         addF('precioMedio')
    if (variacionAnual !== null)      addF('variacionAnual')
    if (variacionQuinquenal !== null) addF('variacionQuinquenal')

    result.set(slug, { precioMedio, variacionAnual, variacionQuinquenal, fuentes })
  }
  return result
}

function parseNum(str) {
  if (!str) return null
  const n = parseFloat(str.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

function findColKw(headers, keywords) {
  for (const kw of keywords) {
    const i = headers.findIndex((h) => h.includes(kw))
    if (i !== -1) return i
  }
  return -1
}
