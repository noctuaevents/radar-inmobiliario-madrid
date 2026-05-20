import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { resolveSlug, DISTRITO_SLUGS } from './slugify.mjs'

const VALID_SLUGS  = new Set(DISTRITO_SLUGS.values())
const FUENTE_LABEL = 'Idealista — Informe precio alquiler por distrito'

// Cómo obtener los datos:
//   1. Abre https://www.idealista.com/sala-de-prensa/informes-precio-vivienda/alquiler/madrid-comunidad/madrid-provincia/madrid/{slug}/
//   2. Selecciona toda la tabla (incluye cabecera) y copia
//   3. Pega en un fichero de texto → data/_sources/idealista-alquiler-{nuestro-slug}.tsv
// Slugs Idealista conocidos que difieren de los nuestros:
//   san-blas-canillejas → san-blas  (verificar al descargar)

export function readIdealistaAlquiler(sourcesDir, fecha) {
  let files
  try { files = readdirSync(sourcesDir) } catch { return new Map() }
  const today = fecha ?? new Date().toISOString().slice(0, 10)
  const result = new Map()

  for (const file of files) {
    const m = /^idealista-alquiler-([a-z0-9-]+)\.tsv$/.exec(file)
    if (!m) continue
    const slug = m[1]
    if (!VALID_SLUGS.has(slug)) continue

    const text = readFileSync(join(sourcesDir, file), 'utf8')
    const url  = `https://www.idealista.com/sala-de-prensa/informes-precio-vivienda/alquiler/madrid-comunidad/madrid-provincia/madrid/${slug}/`
    const data = parseIdealistaAlquilerTsv(text, url, today)
    if (data) result.set(slug, data)
  }
  return result
}

// Parser puro — exportado para tests.
// Formato TSV: cabecera + filas con tab como separador.
// Columnas esperadas (posición, no nombre, para tolerar cabeceras en cualquier idioma/fecha):
//   0: Localización  1: Precio m2  2: Var. mensual  3: Var. trimestral  4: Var. anual
// Primera fila de datos = distrito; el resto = barrios.
export function parseIdealistaAlquilerTsv(text, url, fecha) {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) return null

  // Detectar columna de variación anual buscando "anual" en la cabecera
  const headers = lines[0].split('\t').map((h) => h.trim().toLowerCase())
  const iAnual  = headers.findIndex((h) => h.includes('anual'))

  const rows = lines.slice(1).map((l) => l.split('\t').map((c) => c.trim()))
  const d = rows[0]
  if (!d || d.length < 2) return null

  const alquilerM2    = parsePrecio(d[1] ?? '')
  const variacionAnual = iAnual >= 0 ? parseVar(d[iAnual] ?? '') : null
  if (alquilerM2 === null) return null

  const fuentes = [{ campo: 'alquilerM2', fuente: FUENTE_LABEL, url, fechaConsulta: fecha }]

  const barrios = []
  for (const b of rows.slice(1)) {
    const nombre   = b[0]?.trim()
    const precio   = parsePrecio(b[1] ?? '')
    if (!nombre || precio === null) continue
    barrios.push({ nombre, alquilerM2: precio })
  }

  return { alquilerM2, variacionAnual, barrios, fuentes }
}

function parsePrecio(s) {
  const m = s.replace(/\s+/g, ' ').trim().match(/^([\d,]+)\s*€/)
  if (!m) return null
  const n = parseFloat(m[1].replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

function parseVar(s) {
  const clean = s.replace(/\s+/g, '')
  const m = clean.match(/([+-])?([\d,]+)\s*%/)
  if (!m) return null
  const sign = m[1] === '-' ? -1 : 1
  const n = parseFloat(m[2].replace(',', '.'))
  return Number.isFinite(n) ? sign * n : null
}
