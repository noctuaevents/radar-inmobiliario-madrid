#!/usr/bin/env node
// Fusiona fichas detalladas de barrios (Prompt 1) en data/barrios-detalle.json.
// Uso: node scripts/merge-barrios-detalle.mjs <input.json>
//
// El input es un array con las fichas de UN lote (un distrito).
// El script:
//  - Valida que cada slug existe en data/barrios.json
//  - Valida que distrito coincide con el de barrios.json
//  - Fusiona en data/barrios-detalle.json (sustituye si ya existe ese slug)
//  - Reporta unmatched, duplicados y deltas

import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const inputPath = process.argv[2]
if (!inputPath) {
  console.error('Uso: node scripts/merge-barrios-detalle.mjs <input.json>')
  process.exit(2)
}

const incoming = JSON.parse(readFileSync(inputPath, 'utf8'))
const barrios = JSON.parse(readFileSync(join(ROOT, 'data/barrios.json'), 'utf8'))
const detalle = JSON.parse(readFileSync(join(ROOT, 'data/barrios-detalle.json'), 'utf8'))

const bySlug = new Map(barrios.map((b) => [b.slug, b]))
const detalleBySlug = new Map(detalle.map((d) => [d.slug, d]))

let added = 0, updated = 0
const errors = []

for (const ficha of incoming) {
  const base = bySlug.get(ficha.slug)
  if (!base) {
    errors.push(`Slug "${ficha.slug}" no existe en barrios.json — se ignora`)
    continue
  }
  if (ficha.distrito !== base.distrito) {
    errors.push(`Slug "${ficha.slug}": distrito="${ficha.distrito}" no coincide con barrios.json="${base.distrito}"`)
    continue
  }
  // Forzar nombre canónico de barrios.json (no confiar en la copia del Agent)
  ficha.nombre = base.nombre

  if (detalleBySlug.has(ficha.slug)) {
    const idx = detalle.findIndex((d) => d.slug === ficha.slug)
    detalle[idx] = ficha
    updated++
  } else {
    detalle.push(ficha)
    added++
  }
}

// Ordena por código de barrio para mantener consistencia
detalle.sort((a, b) => {
  const ca = bySlug.get(a.slug)?.codigo ?? '9999'
  const cb = bySlug.get(b.slug)?.codigo ?? '9999'
  return ca.localeCompare(cb)
})

writeFileSync(join(ROOT, 'data/barrios-detalle.json'), JSON.stringify(detalle, null, 2) + '\n')

console.log(`✓ Fichas añadidas: ${added}`)
console.log(`✓ Fichas actualizadas: ${updated}`)
console.log(`  Total en barrios-detalle.json: ${detalle.length}/${barrios.length} barrios`)
if (errors.length) {
  console.log(`⚠ Errores:`)
  errors.forEach((e) => console.log(`  - ${e}`))
}

// Pendientes
const pendientes = barrios.filter((b) => !detalle.find((d) => d.slug === b.slug))
const porDistrito = {}
for (const b of pendientes) porDistrito[b.distrito] = (porDistrito[b.distrito] || 0) + 1
console.log(`\nPendientes por distrito:`)
const entries = Object.entries(porDistrito)
if (entries.length === 0) console.log('  ¡Ninguno! Cobertura completa.')
else entries.forEach(([d, n]) => console.log(`  ${d.padEnd(22)} ${n}`))
