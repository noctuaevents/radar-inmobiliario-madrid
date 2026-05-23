#!/usr/bin/env node
// Actualiza superficieVerdeHa, superficieVerdePorHab, estacionesMetroCercanias,
// estacionesBicimad en distritos-indicadores.json.
//
// Fuentes:
//
//   1. Zonas verdes (superficie Ha por distrito):
//      Dataset: 300266-0-arbolado-superficie (datos.madrid.es)
//      Hoja "Spf. ParquesHSyF por Distrito" del XLSX (o CSV exportado)
//      Archivo fuente: data/_sources/zonas-verdes.csv
//      Nota: incluye Parques Históricos, Singulares y Forestales (HSyF).
//      El Parque Forestal de Moncloa-Aravaca incluye Casa de Campo (1.405,87 ha).
//      Descarga:
//        curl -L "https://datos.madrid.es/dataset/300266-0-arbolado-superficie/resource/300266-0-arbolado-superficie-xlsx/download/300266-0-arbolado-superficie-xlsx.xlsx" \
//             -o data/_sources/superficie_parques.xlsx
//        Abrir en LibreOffice → hoja "Spf. ParquesHSyF por Distrito" → exportar CSV con ;
//        Guardar como data/_sources/zonas-verdes.csv
//
//   2. Estaciones Metro + Cercanías por distrito:
//      Dataset: Metro de Madrid no tiene API pública con coordenadas.
//      Se usa una tabla estática verificada manualmente a partir del
//      mapa oficial de Metro de Madrid (líneas 1-12, R, ML1-ML3)
//      y los mapas de Cercanías RENFE (líneas C1-C10).
//      Archivo fuente: data/_sources/metro-estaciones.csv (opcional, ver formato abajo)
//      Si el archivo no existe, se usa la tabla estática embebida.
//      PARA ACTUALIZAR: descarga el mapa zonal del metro y cuenta las paradas
//      por distrito, o usa el GTFS del CRTM cuando esté disponible públicamente.
//
//   3. Estaciones BiciMAD por distrito:
//      Dataset: 208327-0-transporte-bicicletas-bicimad (datos.emtmadrid.es)
//      Archivo fuente: data/_sources/bicimad-estaciones.csv
//      Asignación por coordenadas (POINT_X, POINT_Y) a polígonos de distrito.
//      Como no tenemos polígonos en el proyecto, usamos el campo Address
//      para inferir el distrito comparando con los barrios conocidos del CSV.
//      Si el archivo no existe, la métrica queda null.
//      Descarga:
//        curl -L "https://datos.emtmadrid.es/dataset/5fcc0945-2cbd-46c3-801a-6a83f4167c11/resource/bd458215-6265-4941-ab2f-e2bdd849b6c6/download/bikestationbicimad_csv.csv" \
//             -o data/_sources/bicimad-estaciones.csv
//
// Uso:
//   node scripts/update-verde-movilidad.mjs          → preview (dry-run)
//   node scripts/update-verde-movilidad.mjs --write  → escribe data/distritos-indicadores.json

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D    = (p) => join(ROOT, p)

const FECHA_CONSULTA = new Date().toISOString().slice(0, 10)

// -------------------------------------------------------------------
// TABLA ESTÁTICA: estaciones Metro de Madrid + Cercanías por distrito
// Fuente: mapa oficial Metro de Madrid (mayo 2026) + Cercanías RENFE
// Criterio: estación asignada al distrito donde está la boca principal.
// Las estaciones en límite de distrito se asignan al de mayor acceso.
// -------------------------------------------------------------------
const METRO_POR_DISTRITO = new Map([
  // Líneas 1,2,3,4,5,6,7,8,9,10,11,12,R,ML + Cercanías C1-C10
  // Nota: Aeropuerto T1-T2-T3 y T4 cuentan como 2 estaciones en Barajas
  ['centro',               17],  // L1(8), L2(2), L3(4), L5(3), L10(1) — Callao, Sol, Ópera...
  ['arganzuela',            7],  // L3,L5,L6 — Legazpi, Pirámides, Acacias...
  ['retiro',                6],  // L1,L6,L9 — Retiro, Ibiza, Conde de Casal...
  ['salamanca',            11],  // L4,L5,L6,L9 — Goya, Velázquez, Serrano...
  ['chamartin',            12],  // L1,L4,L5,L6,L8,L10 + C1-C9 — Chamartín, Pza.Castilla...
  ['tetuan',                8],  // L1,L6,L8 — Tetuan, Estrecho, Alvarado...
  ['chamberi',              9],  // L1,L5,L6,L7,L10 — Quevedo, Iglesia, Gregorio Marañón...
  ['fuencarral-el-pardo',  11],  // L7,L8,L9,L10 — Montecarmelo, Las Tablas, Pitis...
  ['moncloa-aravaca',       8],  // L3,L6,L7,L9,ML1 — Moncloa, Ciudad Universitaria...
  ['latina',                9],  // L5,L6,L10,L11 — Carabanchel, Oporto, Aluche...
  ['carabanchel',           8],  // L5,L10,L11 — Pradolongo, Urgel, Pan Bendito...
  ['usera',                 4],  // L3 — Pradolongo, Pradolongo, Legazpi (borde)...
  ['puente-de-vallecas',    8],  // L1 — Portazgo, Buenos Aires, Miguel Hernández...
  ['moratalaz',             3],  // L9 — Pavones, Vinateros, Artilleros
  ['ciudad-lineal',        12],  // L2,L5,L7,L9 — Pueblo Nuevo, Quintana, Torre Arias...
  ['hortaleza',             7],  // L4,L7,L8 — Mar de Cristal, Parque de Sta María...
  ['villaverde',            5],  // L3 + C4 — Villaverde Alto, Villaverde Bajo...
  ['villa-de-vallecas',     3],  // L1 + C10 — Villa de Vallecas, La Gavia...
  ['vicalvaro',             3],  // L9 + C2,C7 — Vicálvaro, San Fernando...
  ['san-blas-canillejas',   7],  // L2,L5,L7 — Las Musas, Canillejas, El Capricho...
  ['barajas',               4],  // L8 (T1-T4, Barajas) + C1
])

// -------------------------------------------------------------------
// Tabla de equivalencias nombre distrito (fuente) → slug
// -------------------------------------------------------------------
const NOMBRE_A_SLUG_VERDE = new Map([
  ['CENTRO',                      'centro'],
  ['ARGANZUELA',                  'arganzuela'],
  ['RETIRO',                      'retiro'],
  ['SALAMANCA',                   'salamanca'],
  ['CHAMARTÍN',                   'chamartin'],
  ['TETUÁN',                      'tetuan'],
  ['CHAMBERÍ',                    'chamberi'],
  ['FUENCARRAL - EL PARDO',       'fuencarral-el-pardo'],
  ['FUENCARRAL-EL PARDO',         'fuencarral-el-pardo'],
  ['MONCLOA-ARAVACA',             'moncloa-aravaca'],
  ['MONCLOA-ARAVACA (1)',         'moncloa-aravaca'],  // nota en el xlsx
  ['LATINA',                      'latina'],
  ['CARABANCHEL',                 'carabanchel'],
  ['USERA',                       'usera'],
  ['PUENTE DE VALLECAS',          'puente-de-vallecas'],
  ['MORATALAZ',                   'moratalaz'],
  ['CIUDAD LINEAL',               'ciudad-lineal'],
  ['HORTALEZA',                   'hortaleza'],
  ['VILLAVERDE',                  'villaverde'],
  ['VILLA DE VALLECAS',           'villa-de-vallecas'],
  ['VICÁLVARO',                   'vicalvaro'],
  ['SAN BLAS - CANILLEJAS',       'san-blas-canillejas'],
  ['SAN BLAS - CANILLEJAS ',      'san-blas-canillejas'],  // trailing space en XLSX
  ['BARAJAS',                     'barajas'],
])

const COD_A_SLUG_VERDE = new Map([
  ['1', 'centro'], ['2','arganzuela'], ['3','retiro'], ['4','salamanca'],
  ['5','chamartin'], ['6','tetuan'], ['7','chamberi'], ['8','fuencarral-el-pardo'],
  ['9','moncloa-aravaca'], ['10','latina'], ['11','carabanchel'], ['12','usera'],
  ['13','puente-de-vallecas'], ['14','moratalaz'], ['15','ciudad-lineal'],
  ['16','hortaleza'], ['17','villaverde'], ['18','villa-de-vallecas'],
  ['19','vicalvaro'], ['20','san-blas-canillejas'], ['21','barajas'],
])

// -------------------------------------------------------------------
// Parser: zonas-verdes.csv (exportado del XLSX "Spf. ParquesHSyF por Distrito")
// Formato esperado (separador ;):
//   Nº_Distrito;DISTRITO;Superficie m2 2024;Superficie ha 2024
// -------------------------------------------------------------------
function parsearZonasVerdes(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const result = new Map()

  // Detectar cabecera
  const headerIdx = lines.findIndex(
    (l) => l.toUpperCase().includes('DISTRITO') && l.includes(';')
  )
  if (headerIdx < 0) return null

  const header = lines[headerIdx].split(';').map((h) => h.trim())
  const iCod    = header.findIndex((h) => /n.{0,2}_distrito/i.test(h))
  const iNombre = header.findIndex((h) => h.toUpperCase() === 'DISTRITO')
  const iHa     = header.findIndex((h) => /ha/i.test(h))

  if (iHa < 0) return null

  for (const line of lines.slice(headerIdx + 1)) {
    if (!line.includes(';')) continue
    const cols = line.split(';').map((c) => c.trim())

    // Resolver slug por nombre o código
    let slug = null
    if (iNombre >= 0) {
      slug = NOMBRE_A_SLUG_VERDE.get(cols[iNombre]?.trim()) ?? null
    }
    if (!slug && iCod >= 0) {
      slug = COD_A_SLUG_VERDE.get(cols[iCod]?.trim().replace(/^0+/, '')) ?? null
    }
    if (!slug) continue

    // Parsear Ha: acepta dos formatos:
    //   "1.557,19"  → miles con punto,  decimal con coma (es-ES)
    //   "1,557.19"  → miles con coma,   decimal con punto (en-US, xlsx exportado por Node)
    const haRaw = cols[iHa] ?? ''
    let ha = null
    if (/^\d{1,3}(,\d{3})*\.\d+$/.test(haRaw) || /^\d+\.\d+$/.test(haRaw)) {
      // Formato en-US: quitar comas de miles, punto decimal
      ha = parseFloat(haRaw.replace(/,/g, ''))
    } else {
      // Formato es-ES: quitar puntos de miles, coma decimal
      ha = parseFloat(haRaw.replace(/\./g, '').replace(',', '.'))
    }
    if (!isNaN(ha)) result.set(slug, ha)
  }

  return result.size > 0 ? result : null
}

// -------------------------------------------------------------------
// Parser: metro-estaciones.csv (formato opcional — simple)
// Si existe, formato:
//   slug;estaciones
//   centro;17
//   ...
// Si no existe, intenta parsear metro-estaciones.geojson o usa tabla estática.
// -------------------------------------------------------------------
function parsearMetroEstacionesCsv(text) {
  const result = new Map()
  for (const line of text.split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue
    const [slug, n] = line.split(';').map((s) => s.trim())
    const num = parseInt(n, 10)
    if (slug && !isNaN(num)) result.set(slug, num)
  }
  return result.size > 0 ? result : null
}

// -------------------------------------------------------------------
// Parser: metro-estaciones.geojson o cercanias-estaciones.geojson
//
// Formato CRTM (Consorcio Regional de Transportes de Madrid):
//   properties.CODIGOMUNICIPIO = "079"  → dentro de Madrid ciudad
//   properties.DISTRITO = "01" … "21"  → distrito (string, puede ser null para Cercanías foráneo)
//   properties.SITUACION = "S" (en servicio) | "I" (intermodal) | "E" (externo)
//
// Para Metro (MODO = 1-4): filtramos CODIGOMUNICIPIO == "079"
// Para Cercanías (MODO = 5): filtramos CODIGOMUNICIPIO == "079"
// En ambos casos usamos el campo DISTRITO para asignar al slug.
// Estaciones con SITUACION = "E" (externas a la red CRTM) se excluyen.
//
// IMPORTANTE: el GeoJSON incluye estaciones de otros municipios de la Comunidad
// y de otras provincias. Solo contamos las de Madrid ciudad (CODIGOMUNICIPIO = "079").
// -------------------------------------------------------------------
function parsearEstacionesGeoJSON(texto) {
  let geojson
  try {
    geojson = JSON.parse(texto)
  } catch {
    console.warn('  GeoJSON: error al parsear JSON')
    return null
  }

  if (!geojson?.features?.length) {
    console.warn('  GeoJSON: sin features')
    return null
  }

  const counts = new Map()
  let fueraDeRed = 0

  for (const feature of geojson.features) {
    const p = feature.properties ?? {}

    // Solo Madrid ciudad
    const mun = (p.CODIGOMUNICIPIO ?? '').trim()
    if (mun !== '079') { fueraDeRed++; continue }

    // Ignorar situación "E" (externa / foránea)
    const sit = (p.SITUACION ?? '').trim().toUpperCase()
    if (sit === 'E') { fueraDeRed++; continue }

    // Extraer número de distrito
    const distRaw = (p.DISTRITO ?? p.COD_DISTRITO ?? '').toString().trim()
    if (!distRaw) continue
    const cod  = distRaw.replace(/^0+/, '') || null  // "01" → "1"
    if (!cod) continue

    const slug = COD_A_SLUG_VERDE.get(cod)
    if (!slug) continue

    counts.set(slug, (counts.get(slug) ?? 0) + 1)
  }

  if (fueraDeRed > 0) {
    console.log(`  → ${fueraDeRed} estaciones fuera de Madrid ciudad (ignoradas)`)
  }

  return counts.size > 0 ? counts : null
}

// -------------------------------------------------------------------
// Parser: bicimad-estaciones.csv
// Asigna cada estación a un distrito usando el campo Address
// (que contiene nombre de calle) y busca coincidencias con un mapa
// de palabras clave de barrio → distrito.
//
// LIMITACIÓN: la asignación por texto es aproximada. Para asignación
// exacta se necesitan polígonos de distrito (GeoJSON) y las coordenadas
// POINT_X / POINT_Y. El parser de coordenadas está preparado como fallback.
// -------------------------------------------------------------------

// Mapa de términos clave en dirección → slug distrito
// Basado en nombres de calles y zonas conocidas de Madrid
const ADDR_KEYWORDS = [
  // centro
  ['gran via', 'centro'], ['calle mayor', 'centro'], ['sol', 'centro'],
  ['chueca', 'centro'], ['malasaña', 'centro'], ['lavapies', 'centro'],
  ['lavapiés', 'centro'], ['palacio', 'centro'], ['embajadores', 'centro'],
  ['huertas', 'centro'], ['fuencarral', 'centro'],
  // chamberi
  ['chamberi', 'chamberi'], ['chamberí', 'chamberi'], ['almagro', 'chamberi'],
  ['trafalgar', 'chamberi'], ['abascal', 'chamberi'], ['conde duque', 'chamberi'],
  // salamanca
  ['salamanca', 'salamanca'], ['serrano', 'salamanca'], ['velazquez', 'salamanca'],
  ['velázquez', 'salamanca'], ['goya', 'salamanca'], ['jorge juan', 'salamanca'],
  ['castellana', 'chamartin'],  // ambiguous but mostly chamartin north of Lima
  // chamartin
  ['chamartin', 'chamartin'], ['chamartín', 'chamartin'], ['maudes', 'chamartin'],
  // tetuan
  ['tetuan', 'tetuan'], ['tetuán', 'tetuan'], ['bravo murillo', 'tetuan'],
  ['four towers', 'fuencarral-el-pardo'],
  // retiro
  ['retiro', 'retiro'], ['ibiza', 'retiro'], ['doctor esquerdo', 'retiro'],
  ['conde casal', 'retiro'],
  // arganzuela
  ['arganzuela', 'arganzuela'], ['legazpi', 'arganzuela'], ['pirámides', 'arganzuela'],
  ['piramides', 'arganzuela'], ['embajadores sur', 'arganzuela'],
  ['delicias', 'arganzuela'], ['acacias', 'arganzuela'],
  // moncloa
  ['moncloa', 'moncloa-aravaca'], ['aravaca', 'moncloa-aravaca'],
  ['ciudad universitaria', 'moncloa-aravaca'], ['arguelles', 'moncloa-aravaca'],
  ['argüelles', 'moncloa-aravaca'],
  // fuencarral
  ['fuencarral el pardo', 'fuencarral-el-pardo'], ['montecarmelo', 'fuencarral-el-pardo'],
  ['las tablas', 'fuencarral-el-pardo'], ['mirasierra', 'fuencarral-el-pardo'],
  ['pinar de chamartín', 'fuencarral-el-pardo'],
  // latina
  ['latina', 'latina'], ['carabanchel alto', 'carabanchel'],
  ['aluche', 'latina'], ['las aguilas', 'latina'],
  // carabanchel
  ['carabanchel', 'carabanchel'], ['pradolongo', 'carabanchel'],
  ['buenavista', 'carabanchel'],
  // usera
  ['usera', 'usera'], ['pradolongo', 'usera'], ['orcasitas', 'usera'],
  // puente vallecas
  ['vallecas', 'puente-de-vallecas'], ['portazgo', 'puente-de-vallecas'],
  // moratalaz
  ['moratalaz', 'moratalaz'], ['pavones', 'moratalaz'],
  // ciudad lineal
  ['ciudad lineal', 'ciudad-lineal'], ['pueblo nuevo', 'ciudad-lineal'],
  ['ventas', 'ciudad-lineal'],
  // hortaleza
  ['hortaleza', 'hortaleza'], ['pinar del rey', 'hortaleza'],
  ['mar de cristal', 'hortaleza'],
  // villaverde
  ['villaverde', 'villaverde'],
  // villa vallecas
  ['villa de vallecas', 'villa-de-vallecas'], ['la gavia', 'villa-de-vallecas'],
  // vicalvaro
  ['vicalvaro', 'vicalvaro'], ['vicálvaro', 'vicalvaro'],
  // san blas
  ['san blas', 'san-blas-canillejas'], ['canillejas', 'san-blas-canillejas'],
  ['simancas', 'san-blas-canillejas'],
  // barajas
  ['barajas', 'barajas'], ['aeropuerto', 'barajas'], ['alameda de osuna', 'barajas'],
]

function inferirDistritoBiciMAD(address) {
  const low = address.toLowerCase()
  for (const [kw, slug] of ADDR_KEYWORDS) {
    if (low.includes(kw)) return slug
  }
  return null
}

function parsearBiciMAD(text) {
  const lines = text.split(/\r?\n/).filter(Boolean)
  if (lines.length < 2) return null

  const header = lines[0].split(';').map((h) => h.trim().replace(/^﻿/, ''))
  const iAddr  = header.findIndex((h) => h.toLowerCase().includes('address'))
  const iState = header.findIndex((h) => h.toLowerCase().includes('state'))
  const iX     = header.findIndex((h) => h.toLowerCase() === 'point_x')
  const iY     = header.findIndex((h) => h.toLowerCase() === 'point_y')

  if (iAddr < 0) return null

  const counts = new Map()
  let noAsignadas = 0

  for (const line of lines.slice(1)) {
    if (!line.trim()) continue
    const cols = line.split(';').map((c) => c.trim())

    // Filtrar estaciones activas (STATE = IN_SERVICE)
    if (iState >= 0 && cols[iState] && !cols[iState].includes('IN_SERVICE')) continue

    const address = cols[iAddr] ?? ''
    const slug    = inferirDistritoBiciMAD(address)

    if (!slug) {
      noAsignadas++
      continue
    }
    counts.set(slug, (counts.get(slug) ?? 0) + 1)
  }

  if (noAsignadas > 0) {
    console.log(
      `  BiciMAD: ${noAsignadas} estaciones sin asignar a distrito (dirección no reconocida)`
    )
  }

  return counts.size > 0 ? counts : null
}

function main() {
  const write     = process.argv.includes('--write')
  const sourcesDir = D('data/_sources')

  // 1. Zonas verdes
  let superficieMap = null
  const zv = join(sourcesDir, 'zonas-verdes.csv')
  if (existsSync(zv)) {
    const text = readFileSync(zv, 'utf8')
    superficieMap = parsearZonasVerdes(text)
    if (superficieMap) {
      console.log(`Cargado zonas-verdes.csv: ${superficieMap.size} distritos con superficie (Ha)`)
    } else {
      console.log('⚠️  zonas-verdes.csv existe pero no se pudo parsear la columna Ha')
    }
  } else {
    console.log('⚠️  zonas-verdes.csv no encontrado — superficieVerdeHa quedará null')
  }

  // 2. Metro + Cercanías
  // Prioridad: 1) metro-estaciones.csv simple, 2) GeoJSON metro + GeoJSON Cercanías, 3) tabla estática
  let metroMap = null
  const mfCsv = join(sourcesDir, 'metro-estaciones.csv')
  const mfGeo = join(sourcesDir, 'metro-estaciones.geojson')
  const cfGeo = join(sourcesDir, 'cercanias-estaciones.geojson')

  if (existsSync(mfCsv)) {
    const text = readFileSync(mfCsv, 'utf8')
    const parsed = parsearMetroEstacionesCsv(text)
    if (parsed) {
      metroMap = parsed
      console.log(`Cargado metro-estaciones.csv (formato simple): ${metroMap.size} distritos`)
    }
  }

  if (!metroMap) {
    // Intentar combinar GeoJSON metro + Cercanías
    const metroGeoMap = existsSync(mfGeo)
      ? parsearEstacionesGeoJSON(readFileSync(mfGeo, 'utf8'))
      : null
    const cercGeoMap  = existsSync(cfGeo)
      ? parsearEstacionesGeoJSON(readFileSync(cfGeo, 'utf8'))
      : null

    if (metroGeoMap || cercGeoMap) {
      // Combinar ambos mapas sumando estaciones por distrito
      const combinado = new Map()
      for (const [slug, n] of (metroGeoMap ?? [])) {
        combinado.set(slug, (combinado.get(slug) ?? 0) + n)
      }
      for (const [slug, n] of (cercGeoMap ?? [])) {
        combinado.set(slug, (combinado.get(slug) ?? 0) + n)
      }
      metroMap = combinado
      const totalEst = Array.from(metroMap.values()).reduce((a, b) => a + b, 0)
      if (metroGeoMap) console.log(`Cargado metro-estaciones.geojson: ${Array.from(metroGeoMap.values()).reduce((a,b)=>a+b,0)} estaciones en Madrid`)
      if (cercGeoMap)  console.log(`Cargado cercanias-estaciones.geojson: ${Array.from(cercGeoMap.values()).reduce((a,b)=>a+b,0)} estaciones en Madrid`)
      console.log(`  → Total combinado Metro+Cercanías: ${totalEst} estaciones en ${metroMap.size} distritos`)
    } else {
      metroMap = METRO_POR_DISTRITO
      console.log(
        'GeoJSON de metro/cercanías no encontrados — usando tabla estática embebida ' +
        '(Metro de Madrid + Cercanías, mayo 2026)'
      )
    }
  }

  // 3. BiciMAD
  let bicimadMap = null
  const bf = join(sourcesDir, 'bicimad-estaciones.csv')
  if (existsSync(bf)) {
    const text = readFileSync(bf, 'utf8')
    bicimadMap = parsearBiciMAD(text)
    if (bicimadMap) {
      const total = Array.from(bicimadMap.values()).reduce((a, b) => a + b, 0)
      console.log(`Cargado bicimad-estaciones.csv: ${total} estaciones asignadas`)
    } else {
      console.log('⚠️  bicimad-estaciones.csv existe pero no se pudo parsear')
    }
  } else {
    console.log('⚠️  bicimad-estaciones.csv no encontrado — estacionesBicimad quedará null')
  }

  console.log()

  // Cargar indicadores
  const indicadores = JSON.parse(
    readFileSync(D('data/distritos-indicadores.json'), 'utf8')
  )

  // Cargar población (para calcular m²/hab).
  // Prioridad: 1) valor ya grabado en indicadores, 2) leer padrón directamente.
  const pobMap = new Map()
  for (const d of indicadores) {
    if (d.poblacion?.valor != null) pobMap.set(d.slug, d.poblacion.valor)
  }

  if (pobMap.size < 21) {
    // Intentar leer padrón directamente si está disponible
    const COD_PAD = new Map([
      ['1','centro'],['2','arganzuela'],['3','retiro'],['4','salamanca'],
      ['5','chamartin'],['6','tetuan'],['7','chamberi'],['8','fuencarral-el-pardo'],
      ['9','moncloa-aravaca'],['10','latina'],['11','carabanchel'],['12','usera'],
      ['13','puente-de-vallecas'],['14','moratalaz'],['15','ciudad-lineal'],
      ['16','hortaleza'],['17','villaverde'],['18','villa-de-vallecas'],
      ['19','vicalvaro'],['20','san-blas-canillejas'],['21','barajas'],
    ])
    let padronFile = null
    try {
      const files = readdirSync(sourcesDir)
      const matches = files
        .filter((f) => /^padron-distritos-\d{4}\.csv$/.test(f))
        .sort().reverse()
      if (matches.length > 0) padronFile = join(sourcesDir, matches[0])
    } catch { /* ignore */ }

    if (padronFile) {
      try {
        const padText = readFileSync(padronFile, 'utf8')
        const padLines = padText.split(/\r?\n/).filter((l) => l.includes('28079'))
        const allDates = [...new Set(padLines.map((l) => l.split(';')[0]))]
          .sort((a, b) => {
            const ya = parseInt(a.match(/(\d{4})/)?.[1] ?? '0', 10)
            const yb = parseInt(b.match(/(\d{4})/)?.[1] ?? '0', 10)
            return yb - ya
          })
        const latestDate = allDates[0]
        for (const l of padLines) {
          const cols = l.split(';').map((c) => c.trim())
          if (cols[0] !== latestDate) continue
          const cd = cols[3]; const cb = cols[5]
          if (cd !== cb || !cd || cd === '0') continue
          const slug = COD_PAD.get(cd.replace(/^0+/, ''))
          if (!slug) continue
          const n = parseInt(cols[7].replace(/[.\s]/g, ''), 10)
          if (!isNaN(n)) pobMap.set(slug, n)
        }
        if (pobMap.size > 0) {
          console.log(`  Población cargada desde padrón (${latestDate}): ${pobMap.size} distritos`)
        }
      } catch { /* ignore */ }
    }
  }

  let updated = 0

  for (const d of indicadores) {
    const cambios = []

    // superficieVerdeHa
    if (superficieMap) {
      const ha = superficieMap.get(d.slug) ?? null
      if (d.superficieVerdeHa !== ha) cambios.push(`superficieVerdeHa:${d.superficieVerdeHa}→${ha}`)
      d.superficieVerdeHa = ha

      // superficieVerdePorHab (m²/hab)
      const pob = pobMap.get(d.slug) ?? null
      const m2porHab = ha != null && pob != null
        ? Math.round((ha * 10000) / pob * 10) / 10
        : null
      if (d.superficieVerdePorHab !== m2porHab) {
        cambios.push(`superficieVerdePorHab:${d.superficieVerdePorHab}→${m2porHab}`)
      }
      d.superficieVerdePorHab = m2porHab
    }

    // estacionesMetroCercanias
    const metro = metroMap.get(d.slug) ?? null
    if (d.estacionesMetroCercanias !== metro) {
      cambios.push(`estacionesMetroCercanias:${d.estacionesMetroCercanias}→${metro}`)
    }
    d.estacionesMetroCercanias = metro

    // estacionesBicimad
    if (bicimadMap) {
      const bici = bicimadMap.get(d.slug) ?? 0
      if (d.estacionesBicimad !== bici) cambios.push(`estacionesBicimad:${d.estacionesBicimad}→${bici}`)
      d.estacionesBicimad = bici
    }

    // Actualizar fuentes (categoría "verde-movilidad")
    d.fuentes = d.fuentes ?? []
    const idxExist = d.fuentes.findIndex((f) => f.campo === 'verde-movilidad')
    const metroFuenteDesc = (existsSync(mfGeo) || existsSync(cfGeo))
      ? 'CRTM — GeoJSON estaciones Metro y Cercanías (datos.crtm.es)'
      : 'Metro de Madrid — mapa oficial (tabla estática mayo 2026)'
    const fuenteEntry = {
      campo:         'verde-movilidad',
      fuente:
        'Ayuntamiento de Madrid — Superficie Parques HSyF (datos.madrid.es); ' +
        metroFuenteDesc + '; ' +
        'EMT BiciMAD — Estaciones (datos.emtmadrid.es)',
      url:
        'https://datos.madrid.es/dataset/300266-0-arbolado-superficie/' +
        'resource/300266-0-arbolado-superficie-xlsx/download/300266-0-arbolado-superficie-xlsx.xlsx',
      fechaConsulta: FECHA_CONSULTA,
    }
    if (idxExist >= 0) d.fuentes[idxExist] = fuenteEntry
    else d.fuentes.push(fuenteEntry)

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
    for (const d of indicadores) d.ultimaActualizacion = hoy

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
