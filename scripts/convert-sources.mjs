#!/usr/bin/env node
// Convierte los XLSX descargados por `fetch:sources` en CSV planos
// consumibles por los parsers de scripts/sources/.
//
// Los XLSX del Ayuntamiento traen cabeceras multinivel, filas de barrio
// (código 3 dígitos) intercaladas con distritos (2 dígitos), totales de
// "Ciudad de Madrid", etc. Este script extrae **solo filas de distrito**
// validándolas contra el catálogo canónico (DISTRITO_SLUGS).
//
// Uso:
//   node scripts/convert-sources.mjs           → convierte si CSV no existe o XLSX es más nuevo
//   node scripts/convert-sources.mjs --force   → re-convierte siempre

import { readdirSync, writeFileSync, statSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import xlsx from 'xlsx'
import { DISTRITO_SLUGS } from './sources/slugify.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC  = join(ROOT, 'data/_sources')

// Mapa de nombre canónico (con tilde) y nombre normalizado (mayúsc. sin tilde)
// → slug. Permite tolerar variantes como "Chamartin" o "CHAMARTIN".
const CANON_BY_NORM = new Map()
for (const [nombre, slug] of DISTRITO_SLUGS) {
  CANON_BY_NORM.set(normalize(nombre), { nombre, slug })
}

// Typos conocidos en los XLSX del Ayto. (verificados manualmente).
// El SEIR 2026 publica "Caranbanchel" en lugar de "Carabanchel" desde 2024.
const KNOWN_TYPOS = new Map([
  ['caranbanchel', 'carabanchel'],
])

function normalize(s) {
  return s.normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s*-\s*/g, '-')   // "San Blas - Canillejas" → "san blas-canillejas"
    .replace(/\s+/g, ' ')
    .trim()
}

function lookupCanon(nombreRaw) {
  const norm = normalize(nombreRaw)
  const target = KNOWN_TYPOS.has(norm) ? normalize(KNOWN_TYPOS.get(norm)) : norm
  return CANON_BY_NORM.get(target) ?? null
}

// Cada perfil describe cómo extraer los datos de un tipo de XLSX.
// `match` se ejecuta contra el nombre de fichero (sin path).
// `districtRow(row)` devuelve `{ nombre, valor }` o null.
const PROFILES = [
  {
    name: 'precio-venta',
    match: /^precio-venta-distritos.*\.xlsx$/,
    header: 'Distrito;Precio medio declarado (€/m²)',
    extract(rows) {
      // Pattern de fila de distrito: col[1] = "NN. Nombre", col[2] = €/m² total
      const out = [], unmatched = []
      for (const r of rows) {
        const cell = r[1]
        if (typeof cell !== 'string') continue
        const m = cell.match(/^(\d{2})\.\s+(.+?)\s*$/)
        if (!m) continue
        if (!/^(0[1-9]|1[0-9]|2[01])$/.test(m[1])) continue
        const canon = lookupCanon(m[2])
        if (!canon) { unmatched.push(`${m[1]} - ${m[2]}`); continue }
        const val = toNum(r[2])
        if (val === null) continue
        out.push([canon.nombre, Math.round(val)])
      }
      return { rows: out, unmatched }
    },
  },
  {
    name: 'transacciones',
    match: /^transacciones-distritos.*\.xlsx$/,
    header: 'Distrito;Total transacciones',
    extract(rows) {
      const out = [], unmatched = []
      for (const r of rows) {
        const cell = r[1]
        if (typeof cell !== 'string') continue
        const m = cell.match(/^(\d{2})\.\s+(.+?)\s*$/)
        if (!m) continue
        if (!/^(0[1-9]|1[0-9]|2[01])$/.test(m[1])) continue
        const canon = lookupCanon(m[2])
        if (!canon) { unmatched.push(`${m[1]} - ${m[2]}`); continue }
        const val = toNum(r[2])
        if (val === null) continue
        out.push([canon.nombre, Math.round(val)])
      }
      return { rows: out, unmatched }
    },
  },
  {
    name: 'alquiler',
    match: /^alquiler-distritos.*\.xlsx$/,
    header: 'Distrito;Renta media (€/m²/mes)',
    extract(rows) {
      // El XLSX del SEIR usa "NN - Nombre" y la mediana de renta colectiva
      // está en col[8] (Renta media vivienda colectiva — Mediana).
      const out = [], unmatched = []
      for (const r of rows) {
        const cell = r[1]
        if (typeof cell !== 'string') continue
        const m = cell.match(/^(\d{2})\s*-\s*(.+?)\s*$/)
        if (!m) continue
        if (!/^(0[1-9]|1[0-9]|2[01])$/.test(m[1])) continue
        const canon = lookupCanon(m[2])
        if (!canon) { unmatched.push(`${m[1]} - ${m[2]}`); continue }
        const val = toNum(r[8])
        if (val === null) continue
        out.push([canon.nombre, val.toFixed(2)])
      }
      return { rows: out, unmatched }
    },
  },
]

function toNum(v) {
  if (v === null || v === undefined || v === '') return null
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  const n = parseFloat(String(v).replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

function convertOne(xlsxPath, profile) {
  const wb = xlsx.readFile(xlsxPath)
  const sheet = wb.Sheets[wb.SheetNames[0]]
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: null })
  const { rows: data, unmatched } = profile.extract(rows)
  if (data.length === 0) {
    throw new Error(`Sin filas de distrito reconocidas en ${xlsxPath} — ¿cambió el formato?`)
  }
  if (data.length !== 21) {
    console.warn(`⚠️  ${profile.name}: ${data.length}/21 distritos extraídos`)
    if (unmatched.length) {
      console.warn(`    nombres no reconocidos: ${unmatched.join(' · ')}`)
      console.warn(`    si es un typo del Ayto., añádelo a KNOWN_TYPOS en scripts/convert-sources.mjs`)
    }
  }
  const lines = [profile.header, ...data.map(([n, v]) => `${n};${v}`)]
  return lines.join('\r\n') + '\r\n'
}

function shouldConvert(xlsxPath, csvPath, force) {
  if (force) return true
  if (!existsSync(csvPath)) return true
  return statSync(xlsxPath).mtimeMs > statSync(csvPath).mtimeMs
}

function main() {
  const force = process.argv.includes('--force')
  let files
  try { files = readdirSync(SRC) } catch { files = [] }

  let converted = 0, skipped = 0, errors = 0
  for (const profile of PROFILES) {
    const matches = files.filter((f) => profile.match.test(f))
    if (matches.length === 0) {
      console.log(`⏭️  ${profile.name}: ningún XLSX encontrado (espera con patrón ${profile.match})`)
      skipped++
      continue
    }
    // El más nuevo gana si hay varios
    const xlsxName = matches.sort().reverse()[0]
    const xlsxPath = join(SRC, xlsxName)
    const csvPath  = xlsxPath.replace(/\.xlsx$/i, '.csv')

    if (!shouldConvert(xlsxPath, csvPath, force)) {
      console.log(`⏭️  ${xlsxName}: CSV al día (pasa --force para reconvertir)`)
      skipped++
      continue
    }

    try {
      const csv = convertOne(xlsxPath, profile)
      writeFileSync(csvPath, csv, 'utf8')
      console.log(`✅ ${xlsxName} → ${csvPath.split(/[\\/]/).pop()}`)
      converted++
    } catch (e) {
      console.error(`❌ ${xlsxName}: ${e.message}`)
      errors++
    }
  }

  console.log('')
  console.log(`Resumen: ${converted} convertidos · ${skipped} omitidos · ${errors} errores`)
  if (errors > 0) process.exit(1)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main()
}

export { PROFILES, convertOne, toNum, normalize }
