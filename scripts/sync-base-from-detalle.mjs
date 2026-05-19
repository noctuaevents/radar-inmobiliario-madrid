#!/usr/bin/env node
// Sincroniza barrios.json y distritos.json desde barrios-detalle.json.
// barrios-detalle.json es la fuente canónica de precios.
// Ejecutar tras cualquier merge de seeds.

import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D = (p) => join(ROOT, p)

const detalle   = JSON.parse(readFileSync(D('data/barrios-detalle.json'), 'utf8'))
const barrios   = JSON.parse(readFileSync(D('data/barrios.json'), 'utf8'))
const distritos = JSON.parse(readFileSync(D('data/distritos.json'), 'utf8'))

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

// ── 1. Sync barrios.json ───────────────────────────────────────────────────
let barriosSynced = 0
for (const b of barrios) {
  const det = detalle.find((d) => d.slug === b.slug)
  if (!det) continue

  b.precioMedio    = det.precio_m2_actual   ?? null
  b.alquilerM2     = det.precio_m2_alquiler ?? null
  b.variacionAnual = det.variacion_anual_pct ?? null
  b.descripcion    = det.perfil_zona         ?? null
  barriosSynced++
}

writeFileSync(D('data/barrios.json'), JSON.stringify(barrios, null, 2) + '\n', 'utf8')
console.log(`barrios.json: ${barriosSynced}/${barrios.length} barrios sincronizados`)

// ── 2. Sync distritos.json — agrega desde barrios syncados ─────────────────
let distritosSynced = 0
for (const dist of distritos) {
  const hijos = barrios.filter((b) => b.distrito === dist.slug)
  if (hijos.length === 0) continue

  const precios  = hijos.map((b) => b.precioMedio).filter(isNum)
  const alquil   = hijos.map((b) => b.alquilerM2).filter(isNum)
  const variacs  = hijos.map((b) => b.variacionAnual).filter(isNum)

  dist.precioMedio    = precios.length  ? Math.round(precios.reduce((s, v) => s + v, 0) / precios.length)   : null
  dist.alquilerM2     = alquil.length   ? parseFloat((alquil.reduce((s, v) => s + v, 0) / alquil.length).toFixed(1)) : null
  dist.variacionAnual = variacs.length  ? parseFloat((variacs.reduce((s, v) => s + v, 0) / variacs.length).toFixed(2)) : null

  if (isNum(dist.alquilerM2) && isNum(dist.precioMedio))
    dist.rentabilidadBrutaPct = parseFloat(((dist.alquilerM2 * 12 / dist.precioMedio) * 100).toFixed(2))

  distritosSynced++
}

// Calcular ranking por precioMedio (1 = más caro)
const conPrecio = [...distritos].filter((d) => isNum(d.precioMedio))
conPrecio.sort((a, b) => b.precioMedio - a.precioMedio)
conPrecio.forEach((d, i) => { d.ranking = i + 1 })

writeFileSync(D('data/distritos.json'), JSON.stringify(distritos, null, 2) + '\n', 'utf8')
console.log(`distritos.json: ${distritosSynced}/${distritos.length} distritos sincronizados`)
console.log('Done.')
