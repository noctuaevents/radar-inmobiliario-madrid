#!/usr/bin/env node
// Actualiza centrosEducativos, centrosSalud, bibliotecas, instalacionesDeportivas
// en distritos-indicadores.json contando registros por distrito en cada CSV.
//
// Fuentes (todas en datos.madrid.es):
//   - Centros educativos:   300614-0-centros-educativos
//   - Centros de salud:     201544-0-centros-salud   (Madrid Salud — centros municipales)
//   - Bibliotecas públicas: 201747-0-bibliobuses-bibliotecas
//   - Instalaciones dep.:   200215-0-instalaciones-deportivas (básicas municipales)
//
// Todos los CSV tienen separador ";" y columna COD-DISTRITO con número de distrito.
// La columna TIPO filtra el tipo de equipamiento donde procede.
//
// Descarga automática (o manual):
//   curl -L "https://datos.madrid.es/dataset/300614-0-centros-educativos/resource/300614-1-centros-educativos-csv/download/300614-0-centros-educativos.csv" \
//        -o data/_sources/equip-educativos-madrid.csv
//   curl -L "https://datos.madrid.es/dataset/201544-0-centros-salud/resource/201544-3-centros-salud-csv/download/201544-0-centros-salud.csv" \
//        -o data/_sources/equip-sanitarios-madrid.csv
//   curl -L "https://datos.madrid.es/dataset/201747-0-bibliobuses-bibliotecas/resource/201747-1-bibliobuses-bibliotecas-csv/download/201747-0-bibliobuses-bibliotecas.csv" \
//        -o data/_sources/equip-bibliotecas-madrid.csv
//   curl -L "https://datos.madrid.es/dataset/200215-0-instalaciones-deportivas/resource/200215-0-instalaciones-deportivas-csv/download/200215-0-instalaciones-deportivas.csv" \
//        -o data/_sources/equip-deportivos-madrid.csv
//
// Uso:
//   node scripts/update-equipamientos.mjs          → preview (dry-run)
//   node scripts/update-equipamientos.mjs --write  → escribe data/distritos-indicadores.json

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D    = (p) => join(ROOT, p)

const FECHA_CONSULTA = new Date().toISOString().slice(0, 10)

// Tabla de equivalencias: cod_distrito (numérico) → slug del proyecto
// Basada en la numeración oficial del Ayuntamiento de Madrid (01-21)
const COD_A_SLUG = new Map([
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

// Definición de cada fuente de equipamiento
const FUENTES_CONFIG = [
  {
    campo:    'centrosEducativos',
    archivo:  'equip-educativos-madrid.csv',
    label:    'centros educativos',
    fuente:   'Ayuntamiento de Madrid — Centros educativos (datos.madrid.es)',
    url:      'https://datos.madrid.es/dataset/300614-0-centros-educativos/resource/300614-1-centros-educativos-csv/download/300614-0-centros-educativos.csv',
    // Sin filtro de tipo: incluye todos los centros del catálogo
    filtroTipo: null,
  },
  {
    campo:    'centrosSalud',
    archivo:  'equip-sanitarios-madrid.csv',
    label:    'centros de salud Madrid Salud',
    fuente:   'Ayuntamiento de Madrid — Madrid Salud. Centros municipales (datos.madrid.es)',
    url:      'https://datos.madrid.es/dataset/201544-0-centros-salud/resource/201544-3-centros-salud-csv/download/201544-0-centros-salud.csv',
    filtroTipo: null,
  },
  {
    campo:    'bibliotecas',
    archivo:  'equip-bibliotecas-madrid.csv',
    label:    'bibliotecas públicas municipales',
    fuente:   'Ayuntamiento de Madrid — Bibliotecas Públicas Municipales (datos.madrid.es)',
    url:      'https://datos.madrid.es/dataset/201747-0-bibliobuses-bibliotecas/resource/201747-1-bibliobuses-bibliotecas-csv/download/201747-0-bibliobuses-bibliotecas.csv',
    // Filtra solo bibliotecas (no bibliobuses)
    filtroTipo: (tipo) => typeof tipo === 'string' && tipo.toLowerCase().includes('biblioteca'),
  },
  {
    campo:    'instalacionesDeportivas',
    archivo:  'equip-deportivos-madrid.csv',
    label:    'instalaciones deportivas básicas municipales',
    fuente:   'Ayuntamiento de Madrid — Instalaciones Deportivas Básicas Municipales (datos.madrid.es)',
    url:      'https://datos.madrid.es/dataset/200215-0-instalaciones-deportivas/resource/200215-0-instalaciones-deportivas-csv/download/200215-0-instalaciones-deportivas.csv',
    filtroTipo: null,
  },
]

// Parsea un CSV del Ayuntamiento con separador ";" y devuelve Map<slug, count>
function parsearCsvEquipamiento(text, filtroTipo) {
  const lines = text.split(/\r?\n/)
  if (lines.length < 2) return null

  // Cabecera — detectar índices de columna COD-DISTRITO y TIPO
  const header = lines[0].split(';').map((h) => h.trim().replace(/^"|"$/g, ''))
  const iDistrito = header.findIndex((h) => h.toUpperCase() === 'COD-DISTRITO')
  const iTipo     = header.findIndex((h) => h.toUpperCase() === 'TIPO')

  if (iDistrito < 0) {
    // Intenta también "DISTRITO" numérico — en zonas verdes el campo es distinto
    // Para los CSV de equipamientos de datos.madrid.es, COD-DISTRITO siempre existe
    return null
  }

  const counts = new Map()

  for (const line of lines.slice(1)) {
    if (!line.trim()) continue
    const cols = line.split(';').map((c) => c.trim().replace(/^"|"$/g, ''))

    const codRaw  = cols[iDistrito] ?? ''
    const cod     = codRaw.trim().replace(/^0+/, '') || null  // quita ceros a la izq.
    if (!cod) continue

    const slug = COD_A_SLUG.get(cod)
    if (!slug) continue

    // Aplicar filtro de tipo si lo hay
    if (filtroTipo != null) {
      const tipo = iTipo >= 0 ? (cols[iTipo] ?? '') : ''
      if (!filtroTipo(tipo)) continue
    }

    counts.set(slug, (counts.get(slug) ?? 0) + 1)
  }

  return counts.size > 0 ? counts : null
}

function main() {
  const write = process.argv.includes('--write')
  const sourcesDir = D('data/_sources')

  // Cargar y parsear cada fuente
  const resultados = new Map()
  const fuentesDisponibles = []

  for (const cfg of FUENTES_CONFIG) {
    const filePath = join(sourcesDir, cfg.archivo)
    if (!existsSync(filePath)) {
      console.log(`⚠️  Falta: ${cfg.archivo} — ${cfg.campo} quedará null`)
      continue
    }

    const text = readFileSync(filePath, 'utf8')
    const counts = parsearCsvEquipamiento(text, cfg.filtroTipo)

    if (!counts) {
      console.log(`⚠️  No se pudo parsear: ${cfg.archivo} — ${cfg.campo} quedará null`)
      continue
    }

    const total = Array.from(counts.values()).reduce((a, b) => a + b, 0)
    console.log(`Cargado ${cfg.archivo}: ${total} ${cfg.label} en ${counts.size} distritos`)
    resultados.set(cfg.campo, { counts, cfg })
    fuentesDisponibles.push(cfg)
  }

  if (resultados.size === 0) {
    console.error('\nNo hay ningún CSV de equipamientos disponible. Ver instrucciones en la cabecera.')
    process.exit(1)
  }

  console.log()

  const indicadores = JSON.parse(
    readFileSync(D('data/distritos-indicadores.json'), 'utf8')
  )

  let updated = 0

  for (const d of indicadores) {
    const cambios = []

    for (const [campo, { counts, cfg }] of resultados) {
      const valNuevo = counts.get(d.slug) ?? 0  // Si no aparece en CSV = 0 del tipo
      const valPrev  = d[campo]
      if (valPrev !== valNuevo) {
        cambios.push(`${campo}:${valPrev}→${valNuevo}`)
      }
      d[campo] = valNuevo
    }

    // Actualizar fuentes (categoría "equipamientos")
    if (fuentesDisponibles.length > 0) {
      d.fuentes = d.fuentes ?? []
      const idxExist = d.fuentes.findIndex((f) => f.campo === 'equipamientos')
      const fuenteEntry = {
        campo:         'equipamientos',
        fuente:        fuentesDisponibles.map((c) => c.fuente.split('—')[0].trim()).join(' + '),
        url:           fuentesDisponibles[0].url,
        fechaConsulta: FECHA_CONSULTA,
      }
      if (idxExist >= 0) d.fuentes[idxExist] = fuenteEntry
      else d.fuentes.push(fuenteEntry)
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
      if (fuentesDisponibles.length > 0) {
        d.ultimaActualizacion = hoy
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
