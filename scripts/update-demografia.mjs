#!/usr/bin/env node
// Actualiza poblacion, densidadHabKm2, edadMedia y rentaMediaHogar
// en distritos-indicadores.json.
//
// Fuentes:
//
//   1. Padrón Municipal por distrito — datos.madrid.es
//      Dataset: 300557-0-poblacion-distrito-barrio
//      Archivo fuente: data/_sources/padron-distritos-{año}.csv
//      URL directa: https://datos.madrid.es/dataset/300557-0-poblacion-distrito-barrio/resource/
//                   300557-0-poblacion-distrito-barrio-csv/download/300557-0-poblacion-distrito-barrio-csv.csv
//      Formato: fecha;cod_municipio;municipio;cod_distrito;distrito;cod_barrio;barrio;num_personas;...
//      Agrega barrios para obtener población total por distrito.
//      Descarga:
//        curl -L "https://datos.madrid.es/dataset/300557-0-poblacion-distrito-barrio/resource/300557-0-poblacion-distrito-barrio-csv/download/300557-0-poblacion-distrito-barrio-csv.csv" \
//             -o data/_sources/padron-distritos-2024.csv
//
//   2. Superficie de distrito (para densidad) — tabla estática verificada
//      Fuente: Área de Gobierno de Urbanismo, Medio Ambiente y Movilidad. Anuario Estadístico 2024.
//      Superficie en km² por distrito (sin Monte de El Pardo para Fuencarral).
//      NOTA: para Moncloa-Aravaca se usa la superficie total incluyendo el Monte,
//      ya que es la superficie oficial del distrito.
//
//   3. Edad media por distrito — datos.madrid.es
//      Dataset: 200076-0-padron (Padrón Municipal — datos detallados)
//      Archivo fuente: data/_sources/padron-edad-distritos-{año}.csv
//      NOTA IMPORTANTE: el dataset de edad media requiere el padrón completo (200076-0-padron),
//      que contiene datos individuales y es muy grande (>100MB). La edad media por distrito
//      puede extraerse del Anuario Estadístico del Ayuntamiento pero no hay CSV público
//      con ese desglose. La métrica edadMedia queda null hasta descarga manual.
//      Ver: https://www.madrid.es/portales/munimadrid/es/Inicio/El-Ayuntamiento/Estadistica/
//           Areas-de-informacion-estadistica/Demografía-y-Población/
//
//   4. Renta media por hogar — INE Atlas de Distribución de Renta de los Hogares (ADRH)
//      Operación INE: 30803 — Atlas distribución renta de los hogares
//      Archivo fuente: data/_sources/renta-adrh-distritos.csv
//      DESCARGA MANUAL REQUERIDA: la API del INE devuelve error de volumen para esta tabla.
//      Para obtener el CSV:
//        1. Ir a https://www.ine.es/experimental/atlas/experimental_atlas.htm
//        2. Seleccionar "Renta neta media por hogar" → desglose por sección censal/distrito
//        3. Filtrar por Madrid ciudad (municipio 28079) → nivel distrito
//        4. Exportar CSV y guardar como data/_sources/renta-adrh-distritos.csv
//      Formato esperado:
//        cod_distrito;distrito;renta_media_hogar;anio
//        01;Centro;28456;2022
//      Mientras no esté descargado, rentaMediaHogar queda null.
//
// Uso:
//   node scripts/update-demografia.mjs          → preview (dry-run)
//   node scripts/update-demografia.mjs --write  → escribe data/distritos-indicadores.json

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D    = (p) => join(ROOT, p)

const FECHA_CONSULTA = new Date().toISOString().slice(0, 10)

// -------------------------------------------------------------------
// TABLA ESTÁTICA: superficie de cada distrito en km²
// Fuente: Anuario Estadístico del Ayuntamiento de Madrid 2024
// https://www.madrid.es/portales/munimadrid/es/Inicio/El-Ayuntamiento/Estadistica/
//         Publicaciones/Anuario-Estadistico/
// -------------------------------------------------------------------
const SUPERFICIE_KM2 = new Map([
  ['centro',               5.23],
  ['arganzuela',           6.67],
  ['retiro',              10.90],
  ['salamanca',            8.67],
  ['chamartin',           34.26],
  ['tetuan',               9.22],
  ['chamberi',             4.68],
  ['fuencarral-el-pardo', 241.60],  // Incluye Monte de El Pardo (~194 km²)
  ['moncloa-aravaca',      46.10],
  ['latina',               26.20],
  ['carabanchel',          43.28],
  ['usera',                 7.74],
  ['puente-de-vallecas',   13.93],
  ['moratalaz',             9.74],
  ['ciudad-lineal',        11.67],
  ['hortaleza',            27.82],
  ['villaverde',           20.00],
  ['villa-de-vallecas',    51.77],
  ['vicalvaro',            21.45],
  ['san-blas-canillejas',  28.39],
  ['barajas',              42.31],
])

// -------------------------------------------------------------------
// Tabla de equivalencias: cod_distrito (fuente padron) → slug
// El padrón 300557 usa cod_distrito como número entero (1-21)
// -------------------------------------------------------------------
const COD_A_SLUG_PAD = new Map([
  ['1',  'centro'],
  ['2',  'arganzuela'],
  ['3',  'retiro'],
  ['4',  'salamanca'],
  ['5',  'chamartin'],
  ['6',  'tetuan'],
  ['7',  'chamberi'],
  ['8',  'fuencarral-el-pardo'],
  ['9',  'moncloa-aravaca'],
  ['10', 'latina'],
  ['11', 'carabanchel'],
  ['12', 'usera'],
  ['13', 'puente-de-vallecas'],
  ['14', 'moratalaz'],
  ['15', 'ciudad-lineal'],
  ['16', 'hortaleza'],
  ['17', 'villaverde'],
  ['18', 'villa-de-vallecas'],
  ['19', 'vicalvaro'],
  ['20', 'san-blas-canillejas'],
  ['21', 'barajas'],
])

// Para renta ADRH — el INE suele exportar con nombre o código
const NOMBRE_A_SLUG_RENTA = new Map([
  ['Centro',               'centro'],
  ['Arganzuela',           'arganzuela'],
  ['Retiro',               'retiro'],
  ['Salamanca',            'salamanca'],
  ['Chamartín',            'chamartin'],
  ['Tetuán',               'tetuan'],
  ['Chamberí',             'chamberi'],
  ['Fuencarral-El Pardo',  'fuencarral-el-pardo'],
  ['Moncloa-Aravaca',      'moncloa-aravaca'],
  ['Latina',               'latina'],
  ['Carabanchel',          'carabanchel'],
  ['Usera',                'usera'],
  ['Puente de Vallecas',   'puente-de-vallecas'],
  ['Moratalaz',            'moratalaz'],
  ['Ciudad Lineal',        'ciudad-lineal'],
  ['Hortaleza',            'hortaleza'],
  ['Villaverde',           'villaverde'],
  ['Villa de Vallecas',    'villa-de-vallecas'],
  ['Vicálvaro',            'vicalvaro'],
  ['San Blas-Canillejas',  'san-blas-canillejas'],
  ['Barajas',              'barajas'],
])

// -------------------------------------------------------------------
// Detecta el fichero más reciente con patrón padron-distritos-{año}.csv
// -------------------------------------------------------------------
function findPadronFile(sourcesDir) {
  let files
  try { files = readdirSync(sourcesDir) } catch { return null }
  const matches = files
    .filter((f) => /^padron-distritos-\d{4}\.csv$/.test(f))
    .sort()
    .reverse()
  return matches.length > 0 ? join(sourcesDir, matches[0]) : null
}

function extractYear(filePath) {
  const m = /(\d{4})\.csv$/.exec(filePath)
  return m ? m[1] : null
}

// -------------------------------------------------------------------
// Parser: padron-distritos-{año}.csv (300557-0-poblacion-distrito-barrio)
// Formato: fecha;cod_municipio;municipio;cod_distrito;distrito;cod_barrio;barrio;num_personas;...
//
// El CSV contiene varias fechas (2018-2024) y filas de barrio + la fila agregada de distrito.
// La fila agregada es aquella donde cod_barrio == cod_distrito.
// Se usa la fecha más reciente disponible.
// Los números usan punto como separador de miles (formato español): "145.411" → 145411.
// -------------------------------------------------------------------
function parsearPadron(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines.length < 2) return null

  // Eliminar BOM si hay
  const headerLine = lines[0].replace(/^﻿/, '')
  const header = headerLine.split(';').map((h) => h.trim())

  const iFecha    = header.findIndex((h) => h.toLowerCase() === 'fecha')
  const iCodMun   = header.findIndex((h) => h.toLowerCase() === 'cod_municipio')
  const iCodDist  = header.findIndex((h) => h.toLowerCase() === 'cod_distrito')
  const iCodBarrio = header.findIndex((h) => h.toLowerCase() === 'cod_barrio')
  const iPersonas = header.findIndex((h) => h.toLowerCase() === 'num_personas')

  if (iCodDist < 0 || iPersonas < 0) {
    console.warn('  padron CSV: no se encontraron columnas cod_distrito / num_personas')
    console.warn('  Cabeceras detectadas:', header.join(', '))
    return null
  }

  // Recopilar fechas únicas y seleccionar la más reciente
  // El formato de fecha es "1 de enero de YYYY" — se ordena por año numérico
  const fechas = new Set()
  for (const line of lines.slice(1)) {
    const cols = line.split(';')
    if (iFecha >= 0 && cols[iFecha]) fechas.add(cols[iFecha].trim())
  }
  // Extraer el año de cada fecha y quedarse con el máximo
  const fechasSorted = [...fechas].sort((a, b) => {
    const ya = parseInt(a.match(/(\d{4})/)?.[1] ?? '0', 10)
    const yb = parseInt(b.match(/(\d{4})/)?.[1] ?? '0', 10)
    return yb - ya
  })
  const latestFecha = fechasSorted[0] ?? null
  const periodo = latestFecha?.match(/(\d{4})/)?.[1] ?? null

  if (latestFecha) console.log(`  → Fecha más reciente en el CSV: "${latestFecha}"`)

  const totales = new Map()

  for (const line of lines.slice(1)) {
    const cols = line.split(';').map((c) => c.trim())

    // Filtrar solo la fecha más reciente
    if (iFecha >= 0 && latestFecha && cols[iFecha] !== latestFecha) continue

    // Filtrar solo Madrid (cod_municipio = 28079) si la columna existe
    if (iCodMun >= 0 && cols[iCodMun] && cols[iCodMun] !== '28079') continue

    const codDist   = (cols[iCodDist] ?? '').trim()
    const codBarrio = iCodBarrio >= 0 ? (cols[iCodBarrio] ?? '').trim() : null

    // Solo usar la fila agregada del distrito (cod_barrio == cod_distrito)
    // Si no hay columna cod_barrio, sumar todas las filas (fallback)
    if (codBarrio !== null && codBarrio !== codDist) continue

    // Excluir fila total (cod_distrito = 0 o vacío)
    if (!codDist || codDist === '0') continue

    const cod  = codDist.replace(/^0+/, '')
    const slug = COD_A_SLUG_PAD.get(cod)
    if (!slug) continue

    const n = parseInt((cols[iPersonas] ?? '').replace(/[.\s]/g, ''), 10)
    if (!isNaN(n)) totales.set(slug, n)
  }

  return totales.size > 0 ? { totales, periodo } : null
}

// -------------------------------------------------------------------
// Parser: renta-adrh-distritos.csv
//
// Acepta dos formatos:
//
// A) Formato simple (anterior):
//    cod_distrito;distrito;renta_media_hogar;anio
//
// B) Formato INE ADRH exportado desde el Atlas de distribución de renta:
//    Municipios;Distritos;Secciones;Indicadores de renta media y mediana;Periodo;Total
//    28079 Madrid;2807901 Madrid distrito 01;;Renta neta media por hogar;2023;44.958
//    ...
//    El código de distrito está en la columna "Distritos" con patrón "2807901" (01-21).
//    Solo se usan las filas donde "Secciones" está vacía (agregado de distrito).
//    Se filtra el indicador "Renta neta media por hogar".
//    Se usa el año más reciente disponible.
// -------------------------------------------------------------------
function parsearRenta(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines.length < 2) return null

  const sep  = lines[0].includes(';') ? ';' : ','
  const header = lines[0].replace(/^﻿/, '').split(sep).map((h) => h.trim().toLowerCase())

  // ── Formato B: INE ADRH largo ──────────────────────────────────────
  // Detectado si la cabecera tiene "municipios" e "indicadores"
  const esFormatoINE =
    header.some((h) => h === 'municipios') &&
    header.some((h) => h.includes('indicadores'))

  if (esFormatoINE) {
    const iMun      = header.findIndex((h) => h === 'municipios')
    const iDist     = header.findIndex((h) => h === 'distritos')
    const iSec      = header.findIndex((h) => h === 'secciones')
    const iInd      = header.findIndex((h) => h.includes('indicadores'))
    const iPeriodo  = header.findIndex((h) => h === 'periodo')
    const iTotal    = header.findIndex((h) => h === 'total')

    if (iDist < 0 || iInd < 0 || iTotal < 0) {
      console.warn('  renta INE ADRH: cabeceras inesperadas:', header.join(', '))
      return null
    }

    // Recopilar años disponibles para Madrid 28079 nivel distrito
    const aniosDisp = new Set()
    for (const line of lines.slice(1)) {
      const cols = line.split(sep)
      const mun  = (cols[iMun] ?? '').trim()
      if (!mun.startsWith('28079')) continue
      const dist = (cols[iDist] ?? '').trim()
      if (!dist || dist.length < 7) continue         // sin código distrito
      const sec  = iSec >= 0 ? (cols[iSec] ?? '').trim() : ''
      if (sec) continue                               // solo fila de distrito, no sección
      const ind  = (cols[iInd] ?? '').trim()
      if (ind !== 'Renta neta media por hogar') continue
      const per  = (cols[iPeriodo] ?? '').trim()
      if (per && per !== '.') aniosDisp.add(per)
    }

    if (aniosDisp.size === 0) {
      console.warn('  renta INE ADRH: no se encontraron filas de "Renta neta media por hogar" para Madrid.')
      return null
    }

    // Año más reciente
    const periodo = [...aniosDisp].sort((a, b) => parseInt(b, 10) - parseInt(a, 10))[0]
    console.log(`  → Usando año ${periodo} del INE ADRH`)

    const result = new Map()

    for (const line of lines.slice(1)) {
      const cols = line.split(sep)
      const mun  = (cols[iMun] ?? '').trim()
      if (!mun.startsWith('28079')) continue

      const distRaw = (cols[iDist] ?? '').trim()
      if (!distRaw || distRaw.length < 7) continue   // necesita código de 7 dígitos mínimo

      const sec  = iSec >= 0 ? (cols[iSec] ?? '').trim() : ''
      if (sec) continue                               // solo fila agregada de distrito

      const ind  = (cols[iInd] ?? '').trim()
      if (ind !== 'Renta neta media por hogar') continue

      const per  = (cols[iPeriodo] ?? '').trim()
      if (per !== periodo) continue

      // Extraer número de distrito: "2807901 Madrid distrito 01" → "1" → slug
      // El código es los 2 últimos dígitos del código de 7 cifras: "2807901" → "01" → 1
      const codDistrito = distRaw.slice(5, 7)        // caracteres 5 y 6 del código "2807901"
      const cod = String(parseInt(codDistrito, 10))  // "01" → "1"
      const slug = COD_A_SLUG_PAD.get(cod)
      if (!slug) continue

      const totalRaw = (cols[iTotal] ?? '').trim()
      if (!totalRaw || totalRaw === '.') continue

      // Formato: "44.958" con punto como separador de miles en cifras grandes
      // El INE usa punto decimal (en-US) en el exportado CSV
      // Pero también puede venir como "44.958" que en es-ES es 44958 (miles)
      // Heurístico: si hay exactamente 3 decimales → es miles (44.958 = 44958)
      //             si hay 1-2 decimales → es decimal real
      let renta
      const partes = totalRaw.split('.')
      if (partes.length === 2 && partes[1].length === 3) {
        // "44.958" → 44958 (miles sin decimal)
        renta = parseFloat(totalRaw.replace('.', ''))
      } else {
        renta = parseFloat(totalRaw)
      }

      if (!isNaN(renta)) result.set(slug, renta)
    }

    return result.size > 0 ? { rentas: result, periodo } : null
  }

  // ── Formato A: simple ───────────────────────────────────────────────
  const rentaCandidates = ['renta_media_hogar', 'renta_media', 'renta_neta_media', 'renta']
  const iRenta = header.findIndex((h) => rentaCandidates.includes(h))
  const iDistrito = header.findIndex((h) => h === 'distrito' || h === 'nombre')
  const iCod  = header.findIndex((h) => h === 'cod_distrito' || h === 'codigo')
  const iAnio = header.findIndex((h) => h === 'anio' || h === 'año' || h === 'periodo')

  if (iRenta < 0) {
    console.warn('  renta CSV: columna de renta no encontrada. Cabeceras:', header.join(', '))
    return null
  }

  let periodo = null
  const result = new Map()

  for (const line of lines.slice(1)) {
    if (!line.trim()) continue
    const cols = line.split(sep).map((c) => c.trim())

    let slug = null
    if (iCod >= 0) {
      slug = COD_A_SLUG_PAD.get((cols[iCod] ?? '').replace(/^0+/, ''))
    }
    if (!slug && iDistrito >= 0) {
      slug = NOMBRE_A_SLUG_RENTA.get(cols[iDistrito]?.trim())
    }
    if (!slug) continue

    const rentaRaw = (cols[iRenta] ?? '').replace(/[.\s]/g, '').replace(',', '.')
    const renta = parseFloat(rentaRaw)
    if (!isNaN(renta)) {
      result.set(slug, renta)
      if (!periodo && iAnio >= 0 && cols[iAnio]) periodo = cols[iAnio].trim()
    }
  }

  return result.size > 0 ? { rentas: result, periodo } : null
}

// -------------------------------------------------------------------
// Parser: edad-media-distritos.csv
// Formato: Distrito,EdadMedia (separador coma, sin BOM normalmente)
// Nombres de distrito en español con tildes.
// -------------------------------------------------------------------
const NOMBRE_A_SLUG_EDAD = new Map([
  ['Centro',               'centro'],
  ['Arganzuela',           'arganzuela'],
  ['Retiro',               'retiro'],
  ['Salamanca',            'salamanca'],
  ['Chamartin',            'chamartin'],
  ['Chamartín',            'chamartin'],
  ['Tetuan',               'tetuan'],
  ['Tetuán',               'tetuan'],
  ['Chamberi',             'chamberi'],
  ['Chamberí',             'chamberi'],
  ['Fuencarral-El Pardo',  'fuencarral-el-pardo'],
  ['Fuencarral - El Pardo','fuencarral-el-pardo'],
  ['Moncloa-Aravaca',      'moncloa-aravaca'],
  ['Latina',               'latina'],
  ['Carabanchel',          'carabanchel'],
  ['Usera',                'usera'],
  ['Puente de Vallecas',   'puente-de-vallecas'],
  ['Moratalaz',            'moratalaz'],
  ['Ciudad Lineal',        'ciudad-lineal'],
  ['Hortaleza',            'hortaleza'],
  ['Villaverde',           'villaverde'],
  ['Villa de Vallecas',    'villa-de-vallecas'],
  ['Vicalvaro',            'vicalvaro'],
  ['Vicálvaro',            'vicalvaro'],
  ['San Blas-Canillejas',  'san-blas-canillejas'],
  ['San Blas - Canillejas','san-blas-canillejas'],
  ['Barajas',              'barajas'],
])

function parsearEdadMedia(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines.length < 2) return null

  // Detectar separador y cabecera
  const sep = lines[0].includes(';') ? ';' : ','
  // Ignorar BOM
  const headerRaw = lines[0].replace(/^﻿/, '')
  const header = headerRaw.split(sep).map((h) => h.trim().toLowerCase())

  const iDistrito = header.findIndex((h) => h === 'distrito' || h === 'nombre')
  const iEdad     = header.findIndex((h) => h.includes('edad'))

  if (iDistrito < 0 || iEdad < 0) {
    console.warn('  edad CSV: columnas Distrito o EdadMedia no encontradas. Cabeceras:', header.join(', '))
    return null
  }

  const result = new Map()

  for (const line of lines.slice(1)) {
    if (!line.trim()) continue
    const cols = line.split(sep).map((c) => c.trim())
    const nombre = (cols[iDistrito] ?? '').trim()
    const slug   = NOMBRE_A_SLUG_EDAD.get(nombre)
    if (!slug) {
      console.warn(`  edad CSV: distrito no reconocido: "${nombre}"`)
      continue
    }
    const edadRaw = (cols[iEdad] ?? '').replace(',', '.')
    const edad    = parseFloat(edadRaw)
    if (!isNaN(edad)) result.set(slug, edad)
  }

  return result.size > 0 ? result : null
}

function main() {
  const write     = process.argv.includes('--write')
  const sourcesDir = D('data/_sources')

  // 1. Padrón
  let padronData = null
  const padronFile = findPadronFile(sourcesDir)
  if (padronFile) {
    const year = extractYear(padronFile)
    console.log(`Fuente padrón: ${padronFile.split(/[\\/]/).slice(-1)[0]} (año ${year})`)
    const text = readFileSync(padronFile, 'utf8')
    padronData = parsearPadron(text)
    if (padronData) {
      const totalPob = Array.from(padronData.totales.values()).reduce((a, b) => a + b, 0)
      console.log(`  → ${padronData.totales.size} distritos, población total: ${totalPob.toLocaleString('es')}`)
    } else {
      console.log('  ⚠️  No se pudo parsear — comprueba el formato del CSV')
    }
  } else {
    console.log(
      '⚠️  data/_sources/padron-distritos-{año}.csv no encontrado\n' +
      '   Descarga: https://datos.madrid.es/dataset/300557-0-poblacion-distrito-barrio/resource/\n' +
      '             300557-0-poblacion-distrito-barrio-csv/download/300557-0-poblacion-distrito-barrio-csv.csv'
    )
  }

  // 2. Renta ADRH
  let rentaData = null
  const rentaFile = join(sourcesDir, 'renta-adrh-distritos.csv')
  if (existsSync(rentaFile)) {
    console.log(`\nFuente renta ADRH: renta-adrh-distritos.csv`)
    const text = readFileSync(rentaFile, 'utf8')
    rentaData = parsearRenta(text)
    if (rentaData) {
      console.log(`  → ${rentaData.rentas.size} distritos con renta media hogar (periodo ${rentaData.periodo})`)
    } else {
      console.log('  ⚠️  No se pudo parsear — comprueba el formato del CSV')
    }
  } else {
    console.log(
      '\n⚠️  data/_sources/renta-adrh-distritos.csv no encontrado\n' +
      '   rentaMediaHogar quedará null.\n' +
      '   Descarga manual desde: https://www.ine.es/experimental/atlas/experimental_atlas.htm\n' +
      '   Seleccionar: Renta neta media por hogar → Madrid → nivel distrito → exportar CSV'
    )
  }

  // 3. Edad media
  let edadData = null
  const edadFile = join(sourcesDir, 'edad-media-distritos.csv')
  if (existsSync(edadFile)) {
    console.log(`\nFuente edad media: edad-media-distritos.csv`)
    const text = readFileSync(edadFile, 'utf8')
    edadData = parsearEdadMedia(text)
    if (edadData) {
      console.log(`  → ${edadData.size} distritos con edad media`)
    } else {
      console.log('  ⚠️  No se pudo parsear — comprueba el formato del CSV')
    }
  } else {
    console.log(
      '\n⚠️  data/_sources/edad-media-distritos.csv no encontrado — edadMedia quedará null.'
    )
  }

  console.log()

  const indicadores = JSON.parse(
    readFileSync(D('data/distritos-indicadores.json'), 'utf8')
  )

  let updated = 0

  for (const d of indicadores) {
    const cambios = []

    // ------- población -------
    if (padronData) {
      const pob   = padronData.totales.get(d.slug) ?? null
      const period = padronData.periodo

      // Preservar valorAnterior
      if (d.poblacion.valor != null && d.poblacion.valor !== pob) {
        d.poblacion.valorAnterior = d.poblacion.valor
      }

      if (d.poblacion.valor !== pob || d.poblacion.periodo !== period) {
        cambios.push(`poblacion:${d.poblacion.valor}→${pob}`)
      }

      d.poblacion.valor   = pob
      d.poblacion.periodo = period

      // ------- densidad -------
      const km2 = SUPERFICIE_KM2.get(d.slug) ?? null
      const dens = pob != null && km2 != null
        ? Math.round(pob / km2)
        : null
      if (d.densidadHabKm2 !== dens) cambios.push(`densidadHabKm2:${d.densidadHabKm2}→${dens}`)
      d.densidadHabKm2 = dens
    }

    // ------- edad media -------
    if (edadData) {
      const edad = edadData.get(d.slug) ?? null
      if (d.edadMedia !== edad) cambios.push(`edadMedia:${d.edadMedia}→${edad}`)
      d.edadMedia = edad
    }

    // ------- renta media hogar -------
    if (rentaData) {
      const renta  = rentaData.rentas.get(d.slug) ?? null
      const period = rentaData.periodo

      if (d.rentaMediaHogar.valor != null && d.rentaMediaHogar.valor !== renta) {
        d.rentaMediaHogar.valorAnterior = d.rentaMediaHogar.valor
      }

      if (d.rentaMediaHogar.valor !== renta) cambios.push(`rentaMediaHogar:${d.rentaMediaHogar.valor}→${renta}`)
      d.rentaMediaHogar.valor   = renta
      d.rentaMediaHogar.periodo = period
    }

    // ------- fuentes -------
    d.fuentes = d.fuentes ?? []

    if (padronData) {
      const url =
        'https://datos.madrid.es/dataset/300557-0-poblacion-distrito-barrio/resource/' +
        '300557-0-poblacion-distrito-barrio-csv/download/300557-0-poblacion-distrito-barrio-csv.csv'
      const idxPad = d.fuentes.findIndex((f) => f.campo === 'demografia')
      const entry = {
        campo:         'demografia',
        fuente:
          `Ayuntamiento de Madrid — Padrón Municipal por distrito y barrio (datos.madrid.es, ` +
          `${padronData.periodo ?? 'sin año'})`,
        url,
        fechaConsulta: FECHA_CONSULTA,
      }
      if (idxPad >= 0) d.fuentes[idxPad] = entry
      else d.fuentes.push(entry)
    }

    if (rentaData) {
      const idxRenta = d.fuentes.findIndex((f) => f.campo === 'renta')
      const entry = {
        campo:         'renta',
        fuente:
          `INE — Atlas de Distribución de Renta de los Hogares (ADRH), ` +
          `op. 30803, ${rentaData.periodo ?? 'sin año'}`,
        url: 'https://www.ine.es/experimental/atlas/experimental_atlas.htm',
        fechaConsulta: FECHA_CONSULTA,
      }
      if (idxRenta >= 0) d.fuentes[idxRenta] = entry
      else d.fuentes.push(entry)
    }

    if (edadData) {
      const idxEdad = d.fuentes.findIndex((f) => f.campo === 'edad')
      const entry = {
        campo:         'edad',
        fuente:        'Ayuntamiento de Madrid — Anuario Estadístico. Edad media por distrito.',
        url:           'https://www.madrid.es/portales/munimadrid/es/Inicio/El-Ayuntamiento/Estadistica/Areas-de-informacion-estadistica/Demografia-y-Poblacion/',
        fechaConsulta: FECHA_CONSULTA,
      }
      if (idxEdad >= 0) d.fuentes[idxEdad] = entry
      else d.fuentes.push(entry)
    }

    if (cambios.length > 0) {
      console.log(`✏️   ${d.slug}: ${cambios.join('  ')}`)
      updated++
    } else {
      console.log(`✅  ${d.slug}: sin cambio`)
    }
  }

  console.log(`\n${updated} distritos actualizados`)

  if (write) {
    const hoy = new Date().toISOString().slice(0, 7)
    for (const d of indicadores) {
      if (padronData || rentaData || edadData) d.ultimaActualizacion = hoy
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
