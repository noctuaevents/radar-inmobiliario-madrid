#!/usr/bin/env node
// Descarga los XLSX oficiales del Ayuntamiento de Madrid a data/_sources/.
// Los parsers de scripts/sources/ leen CSV, no XLSX, así que después de bajar
// hay que abrir cada XLSX en Excel/LibreOffice y guardar como CSV (UTF-8,
// separador `;`) con el MISMO nombre base pero extensión `.csv`.
//
// Uso:
//   node scripts/fetch-sources.mjs           → descarga (skip si ya existe)
//   node scripts/fetch-sources.mjs --force   → re-descarga sobreescribiendo

import { writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fotocasaUrlSlug } from './sources/fotocasa.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT  = join(ROOT, 'data/_sources')
mkdirSync(OUT, { recursive: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// IDs de fichero del Ayuntamiento. El nombre local DEBE matchear los
// patrones de los parsers en scripts/sources/*.mjs.
const TARGETS = [
  {
    name: 'precio-venta-distritos-2026.xlsx',
    url: 'https://www.madrid.es/UnidadesDescentralizadas/UDCEstadistica/Nuevaweb/Edificaci%C3%B3n%20y%20Vivienda/Mercado%20de%20la%20Vivienda/Compra-Venta%20de%20vivienda/registral/E3210626.xlsx',
    desc: 'Precio medio declarado de la vivienda (€/m²) por distrito y barrio',
    type: 'xlsx',
  },
  {
    name: 'transacciones-distritos-2026.xlsx',
    url: 'https://www.madrid.es/UnidadesDescentralizadas/UDCEstadistica/Nuevaweb/Edificaci%C3%B3n%20y%20Vivienda/Mercado%20de%20la%20Vivienda/Compra-Venta%20de%20vivienda/registral/E3210126.xlsx',
    desc: 'Número de transmisiones de viviendas por distrito y barrio',
    type: 'xlsx',
  },
  {
    name: 'alquiler-distritos-2026.xlsx',
    url: 'https://www.madrid.es/UnidadesDescentralizadas/UDCEstadistica/Nuevaweb/Edificaci%C3%B3n%20y%20Vivienda/Mercado%20de%20la%20Vivienda/Sistema%20Estatal%20de%20%C3%8Dndices%20de%20Referencia%20del%20Precio%20del%20Alquiler%20de%20Vivienda/2022_2023_2024_2025/INDICE%20ESTATAL%20ALQUILER%20_distritos2026.xlsx',
    desc: 'Sistema estatal de índices de referencia del alquiler — distritos (2022-2025)',
    type: 'xlsx',
  },
  {
    name: 'fotocasa-distritos.html',
    url: 'https://www.fotocasa.es/indice-precio-vivienda/madrid-capital/todas-las-zonas',
    desc: 'Fotocasa — Índice precio vivienda por distrito (oferta de mercado)',
    type: 'html',
  },
]

// Páginas individuales de Fotocasa por distrito — contienen variación interanual.
// Se descargan con un delay de 700 ms entre requests para no saturar el servidor.
const DISTRITO_SLUGS = [
  'centro', 'arganzuela', 'retiro', 'salamanca', 'chamartin', 'tetuan',
  'chamberi', 'fuencarral-el-pardo', 'moncloa-aravaca', 'latina', 'carabanchel',
  'usera', 'puente-de-vallecas', 'moratalaz', 'ciudad-lineal', 'hortaleza',
  'villaverde', 'villa-de-vallecas', 'vicalvaro', 'san-blas-canillejas', 'barajas',
]

const TARGETS_VARIACION = DISTRITO_SLUGS.map((slug) => ({
  name: `fotocasa-distrito-${slug}.html`,
  url: `https://www.fotocasa.es/indice-precio-vivienda/madrid-capital/${fotocasaUrlSlug(slug)}`,
  desc: `Fotocasa — variación interanual ${slug}`,
  type: 'html',
  delayAfter: 700,
}))

const force    = process.argv.includes('--force')
const onlyVar  = process.argv.includes('--variacion')
const allTargets = onlyVar ? TARGETS_VARIACION : [...TARGETS, ...TARGETS_VARIACION]
let downloaded = 0, skipped = 0, errors = 0

for (const t of allTargets) {
  const path = join(OUT, t.name)
  if (existsSync(path) && !force) {
    const kb = (statSync(path).size / 1024).toFixed(1)
    console.log(`⏭️  ${t.name} (${kb} KB) ya existe — pasa --force para sobreescribir`)
    skipped++
    continue
  }

  process.stdout.write(`⬇️  ${t.name} … `)
  try {
    // Fotocasa requiere un UA de navegador; el Ayto. acepta cualquiera.
    const ua = t.type === 'html'
      ? 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      : 'radar-inmobiliario-madrid/0.1 (+verificación de datos)'
    const res = await fetch(t.url, {
      headers: { 'User-Agent': ua, 'Accept': t.type === 'html' ? 'text/html' : '*/*' },
      signal: AbortSignal.timeout(30000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`)
    const buf = Buffer.from(await res.arrayBuffer())

    if (t.type === 'xlsx') {
      // XLSX (zip) empieza por PK\x03\x04
      if (buf[0] !== 0x50 || buf[1] !== 0x4b) {
        throw new Error(`respuesta no parece XLSX (primer byte 0x${buf[0].toString(16)})`)
      }
    } else if (t.type === 'html') {
      const head = buf.toString('utf8', 0, 200).toLowerCase()
      if (!head.includes('<html') && !head.includes('<!doctype')) {
        throw new Error('respuesta no parece HTML')
      }
    }

    writeFileSync(path, buf)
    console.log(`OK (${(buf.length / 1024).toFixed(1)} KB)`)
    downloaded++
    if (t.delayAfter) await sleep(t.delayAfter)
  } catch (e) {
    console.log(`❌ ${e.message}`)
    errors++
    if (t.delayAfter) await sleep(t.delayAfter)
  }
}

// Pasos siguientes
console.log('')
console.log('═══ Siguiente paso ═══')
if (!onlyVar) {
  console.log('Convertir los XLSX a CSV (los parsers leen CSV plano):')
  console.log('  npm run convert:sources')
}
console.log('Actualizar variacionAnual en distritos.json con los datos de Fotocasa:')
console.log('  npm run update:variacion')
console.log('')
console.log(`Resumen: ${downloaded} descargados · ${skipped} ya existían · ${errors} errores`)
process.exit(errors > 0 ? 1 : 0)
