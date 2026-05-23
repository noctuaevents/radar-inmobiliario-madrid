#!/usr/bin/env node
// Actualiza infraccionesPenales e infraccionesPor1000Hab en distritos-indicadores.json.
//
// Fuente: Policía Municipal de Madrid — Datos estadísticos actuaciones
//   https://datos.madrid.es/portal/site/egob/menuitem.c05c1f754a33a9fbe4b2e4b284f1a5a0/?vgnextoid=212616
//   Dataset ID: 212616-0-policia-estadisticas
//   Fichero: data/_sources/seguridad-distritos-{año}.csv
//
// NOTA METODOLÓGICA: el dataset disponible a nivel de distrito es el informe
// mensual de la Policía Municipal (hoja "SEGURIDAD"), que recoge actuaciones
// policiales categorizadas (relacionadas con personas, patrimonio, armas, drogas).
// NO es el Anuario de Infracciones Penales del Ministerio del Interior, que no
// publica desglose oficial por distrito de Madrid. Si en el futuro el Ministerio
// publicara ese desglose, actualizar este parser.
//
// Formato fuente: XLSX descargado manualmente de datos.madrid.es
//   Hoja "SEGURIDAD": 21 distritos × 5 categorías + fila TOTAL
//   Columnas: DISTRITOS | PERSONAS | PATRIMONIO | ARMAS | DROGAS | CONSUMO DROGAS
//   La métrica que usamos es la SUMA de todas las categorías (actuaciones totales).
//
// Para descargar la fuente:
//   1. Descarga el XLSX desde:
//      https://datos.madrid.es/dataset/212616-0-policia-estadisticas/resource/212616-0-policia-estadisticas-xlsx/download/212616-0-policia-estadisticas-xlsx.xlsx
//   2. Abre en Excel/LibreOffice → guarda la hoja "SEGURIDAD" como CSV con separador ";"
//      (o usa el XLSX directamente si tienes la librería xlsx disponible)
//   3. Guarda como data/_sources/seguridad-distritos-{año}.csv
//      Ejemplo: seguridad-distritos-2026.csv
//
// Uso:
//   node scripts/update-seguridad.mjs          → preview (dry-run)
//   node scripts/update-seguridad.mjs --write  → escribe data/distritos-indicadores.json

import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D    = (p) => join(ROOT, p)

const FECHA_CONSULTA = new Date().toISOString().slice(0, 10)

// Tabla de equivalencias: nombre en la fuente → slug del proyecto
const NOMBRE_A_SLUG = new Map([
  ['CENTRO',                'centro'],
  ['ARGANZUELA',            'arganzuela'],
  ['RETIRO',                'retiro'],
  ['SALAMANCA',             'salamanca'],
  ['CHAMARTÍN',             'chamartin'],
  ['TETUÁN',                'tetuan'],
  ['CHAMBERÍ',              'chamberi'],
  ['FUENCARRAL - EL PARDO', 'fuencarral-el-pardo'],
  ['FUENCARRAL-EL PARDO',   'fuencarral-el-pardo'],
  ['MONCLOA - ARAVACA',     'moncloa-aravaca'],
  ['MONCLOA-ARAVACA',       'moncloa-aravaca'],
  ['LATINA',                'latina'],
  ['CARABANCHEL',           'carabanchel'],
  ['USERA',                 'usera'],
  ['PUENTE DE VALLECAS',    'puente-de-vallecas'],
  ['MORATALAZ',             'moratalaz'],
  ['CIUDAD LINEAL',         'ciudad-lineal'],
  ['HORTALEZA',             'hortaleza'],
  ['VILLAVERDE',            'villaverde'],
  ['VILLA DE VALLECAS',     'villa-de-vallecas'],
  ['VICÁLVARO',             'vicalvaro'],
  ['SAN BLAS - CANILLEJAS', 'san-blas-canillejas'],
  ['SAN BLAS-CANILLEJAS',   'san-blas-canillejas'],
  ['BARAJAS',               'barajas'],
])

function resolveSlug(nombre) {
  const key = nombre.trim().toUpperCase()
  return NOMBRE_A_SLUG.get(key) ?? null
}

// Detecta el fichero más reciente con patrón seguridad-distritos-{año}.csv
function findSourceFile(sourcesDir) {
  let files
  try { files = readdirSync(sourcesDir) } catch { return null }
  const matches = files
    .filter((f) => /^seguridad-distritos-\d{4}\.csv$/.test(f))
    .sort()
    .reverse()
  return matches.length > 0 ? join(sourcesDir, matches[0]) : null
}

// Extrae el año del nombre de archivo (ej. seguridad-distritos-2026.csv → "2026")
function extractYear(filePath) {
  const m = /seguridad-distritos-(\d{4})\.csv$/.exec(filePath)
  return m ? m[1] : null
}

function parseCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  // Detectar cabecera buscando "DISTRITOS"
  const headerIdx = lines.findIndex((l) =>
    l.toUpperCase().includes('DISTRITOS')
  )
  if (headerIdx < 0) return null

  const result = new Map()

  for (const line of lines.slice(headerIdx + 1)) {
    const cols = line.split(';').map((c) => c.trim())
    const nombre = cols[0]
    if (!nombre || nombre.toUpperCase() === 'TOTAL') continue
    if (nombre.toUpperCase().includes('SIN DISTRITO')) continue

    const slug = resolveSlug(nombre)
    if (!slug) {
      console.warn(`  aviso: distrito desconocido en CSV: "${nombre}"`)
      continue
    }

    // Suma todas las columnas numéricas (columnas 1..n)
    let total = 0
    let found = false
    for (const val of cols.slice(1)) {
      const n = parseInt(val.replace(/[.,\s]/g, ''), 10)
      if (!isNaN(n)) { total += n; found = true }
    }
    if (found) result.set(slug, total)
  }

  return result.size > 0 ? result : null
}

function main() {
  const write = process.argv.includes('--write')
  const sourcesDir = D('data/_sources')

  const sourceFile = findSourceFile(sourcesDir)
  if (!sourceFile) {
    console.error(
      'No se encontró data/_sources/seguridad-distritos-{año}.csv\n' +
      'Instrucciones de descarga en la cabecera de este script.'
    )
    process.exit(1)
  }

  const year = extractYear(sourceFile)
  console.log(`Fuente: ${sourceFile.split(/[\\/]/).slice(-1)[0]}  (año ${year})\n`)

  const text = readFileSync(sourceFile, 'utf8')
  const datos = parseCsv(text)

  if (!datos) {
    console.error('No se pudieron parsear datos del CSV. Verifica el formato.')
    process.exit(1)
  }

  const indicadores = JSON.parse(
    readFileSync(D('data/distritos-indicadores.json'), 'utf8')
  )

  // Necesitamos la población para calcular la tasa por 1000 hab.
  // La leemos de distritos-indicadores.json (campo poblacion.valor) si ya está disponible,
  // o de distritos.json como fallback (no tiene población — queda null).
  const pobMap = new Map()
  for (const d of indicadores) {
    if (d.poblacion?.valor != null) pobMap.set(d.slug, d.poblacion.valor)
  }

  const fuenteUrl =
    'https://datos.madrid.es/dataset/212616-0-policia-estadisticas/resource/212616-0-policia-estadisticas-xlsx/download/212616-0-policia-estadisticas-xlsx.xlsx'

  let updated = 0, unchanged = 0, missing = 0

  for (const d of indicadores) {
    const val = datos.get(d.slug)
    if (val == null) {
      console.log(`⚪  ${d.slug}: sin dato en CSV`)
      missing++
      continue
    }

    const prevInf = d.infraccionesPenales.valor
    const prevTasa = d.infraccionesPor1000Hab.valor

    // Calcular tasa si hay población
    const pob = pobMap.get(d.slug) ?? null
    const tasa = pob != null ? Math.round((val / pob) * 1000 * 10) / 10 : null

    const changed = prevInf !== val || prevTasa !== tasa

    // Actualizar fuentes (categoría "seguridad")
    d.fuentes = d.fuentes ?? []
    const idx = d.fuentes.findIndex((f) => f.campo === 'seguridad')
    const fuente = {
      campo: 'seguridad',
      fuente: 'Policía Municipal de Madrid — Datos estadísticos actuaciones',
      url: fuenteUrl,
      fechaConsulta: FECHA_CONSULTA,
    }
    if (idx >= 0) d.fuentes[idx] = fuente
    else d.fuentes.push(fuente)

    // Preservar valorAnterior si ya había dato
    if (prevInf != null && prevInf !== val) {
      d.infraccionesPenales.valorAnterior = prevInf
    }

    d.infraccionesPenales.valor  = val
    d.infraccionesPenales.periodo = year

    d.infraccionesPor1000Hab.valor  = tasa
    d.infraccionesPor1000Hab.periodo = year

    if (tasa == null) {
      console.log(
        `✏️   ${d.slug}: infracciones=${val}  tasa=pendiente (sin población)`
      )
    } else {
      console.log(
        `✏️   ${d.slug}: infracciones=${val}  tasa=${tasa}/1000hab`
      )
    }

    if (changed) updated++
    else unchanged++
  }

  console.log(
    `\n${updated} actualizados · ${unchanged} sin cambio · ${missing} sin dato`
  )

  if (write) {
    const hoy = new Date().toISOString().slice(0, 7)
    for (const d of indicadores) {
      if (datos.has(d.slug)) {
        d.ultimaActualizacion = hoy
        // verified = true solo si todos los campos de seguridad tienen dato
        if (d.infraccionesPenales.valor != null) {
          // Solo marcamos verified si previamente no había ningún campo sin fuente
          // La flag global la decide update-demografia (que tiene más campos)
          // Aquí solo registramos que esta categoría tiene dato.
        }
      }
    }
    writeFileSync(
      D('data/distritos-indicadores.json'),
      JSON.stringify(indicadores, null, 2) + '\n',
      'utf8'
    )
    console.log('\ndata/distritos-indicadores.json guardado.')
  } else {
    console.log('\n(dry-run — pasa --write para persistir)')
  }
}

main()
