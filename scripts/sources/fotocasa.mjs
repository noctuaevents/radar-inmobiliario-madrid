import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DISTRITO_SLUGS } from './slugify.mjs'

const VALID_SLUGS      = new Set(DISTRITO_SLUGS.values())
const FUENTE_LABEL     = 'Fotocasa — Índice precio vivienda (oferta)'
const FUENTE_VAR_LABEL = 'Fotocasa — variación interanual (oferta)'

// Fotocasa usa nombres de URL distintos para algunos distritos. Aliases
// observados al fetch de mayo 2026; añadir más si aparecen 404s.
const SLUG_ALIASES = new Map([
  ['barrio-de-salamanca',   'salamanca'],
  ['san-blas',              'san-blas-canillejas'],
  ['moncloa---aravaca',     'moncloa-aravaca'],   // triple guión — variante buggy
  ['fuencarral---el-pardo', 'fuencarral-el-pardo'],
])

// Inverso: nuestro slug → slug canónico de URL de Fotocasa.
// Se excluyen los aliases de triple guión (son variantes, no la URL canónica).
const FOTOCASA_URL_SLUG = new Map(
  [...SLUG_ALIASES]
    .filter(([fc]) => !fc.includes('---'))
    .map(([fc, ours]) => [ours, fc])
)

// Devuelve el slug que Fotocasa usa en sus URLs para nuestro slug canónico.
export function fotocasaUrlSlug(slug) {
  return FOTOCASA_URL_SLUG.get(slug) ?? slug
}

// Lee data/_sources/fotocasa-distritos-*.html (lo más reciente). Si no hay
// fichero, devuelve Map vacío (la fuente queda como no cargada en el report).
export function readFotocasa(sourcesDir, fecha) {
  let files
  try { files = readdirSync(sourcesDir) } catch { return new Map() }
  const matches = files.filter((f) => /^fotocasa-distritos.*\.html$/.test(f)).sort().reverse()
  if (matches.length === 0) return new Map()
  const file = join(sourcesDir, matches[0])
  const html = readFileSync(file, 'utf8')
  return parseFotocasaHtml(html, file, fecha ?? new Date().toISOString().slice(0, 10))
}

// Parser puro — exportado para tests.
// Extrae filas: <td><a href="/indice-precio-vivienda/madrid-capital/SLUG">NOMBRE</a></td><td>NN.NNN €/m²</td>
export function parseFotocasaHtml(html, url, fecha) {
  const result = new Map()
  const re = /<a href="\/indice-precio-vivienda\/madrid-capital\/([a-z0-9-]+)">([^<]+)<\/a>\s*<\/td>\s*<td>\s*([\d.]+)\s*€\/m/gi

  let m
  while ((m = re.exec(html)) !== null) {
    const rawSlug = m[1]
    const slug = SLUG_ALIASES.get(rawSlug) ?? rawSlug
    if (!VALID_SLUGS.has(slug)) continue

    const precioMedio = parseInt(m[3].replace(/\./g, ''), 10)
    if (!Number.isFinite(precioMedio)) continue

    result.set(slug, {
      precioMedio,
      fuentes: [{ campo: 'precioMedio', fuente: FUENTE_LABEL, url, fechaConsulta: fecha }],
    })
  }
  return result
}

// Lee todos los ficheros fotocasa-distrito-{slug}.html de sourcesDir.
// Devuelve Map: slug → { variacionAnual, fuentes[] }
export function readFotocasaVariacion(sourcesDir, fecha) {
  let files
  try { files = readdirSync(sourcesDir) } catch { return new Map() }
  const today = fecha ?? new Date().toISOString().slice(0, 10)
  const result = new Map()

  for (const file of files) {
    const m = /^fotocasa-distrito-([a-z0-9-]+)\.html$/.exec(file)
    if (!m) continue
    const slug = m[1]
    if (!VALID_SLUGS.has(slug)) continue

    const html = readFileSync(join(sourcesDir, file), 'utf8')
    const fc   = fotocasaUrlSlug(slug)
    const url  = `https://www.fotocasa.es/indice-precio-vivienda/madrid-capital/${fc}`
    const data = parseFotocasaDistritoHtml(html, url, today)
    if (data) result.set(slug, data)
  }
  return result
}

// Parser puro para páginas individuales de distrito en Fotocasa.
// Busca la primera fila "1 año" (= venta, antes de la sección de alquiler)
// y devuelve la media de los dos segmentos (>100m² y <100m²).
export function parseFotocasaDistritoHtml(html, url, fecha) {
  const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi
  let m
  while ((m = rowRe.exec(html)) !== null) {
    const text = m[1]
      .replace(/&#xf1;/gi, 'ñ')   // entidad HTML de ñ
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    if (!/^1\s+año/i.test(text)) continue

    const nums = [...text.matchAll(/([-+]?\d+[,.]?\d*)\s*%/g)]
      .map((r) => parseFloat(r[1].replace(',', '.')))
      .filter(Number.isFinite)

    if (nums.length === 0) return null

    const variacionAnual = nums.length >= 2
      ? Math.round(((nums[0] + nums[1]) / 2) * 100) / 100
      : nums[0]

    return {
      variacionAnual,
      fuentes: [{ campo: 'variacionAnual', fuente: FUENTE_VAR_LABEL, url, fechaConsulta: fecha }],
    }
  }
  return null
}
