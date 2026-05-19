#!/usr/bin/env node
// Fusiona perfiles de distritos (Prompt 2) en data/distritos.json.
// Uso: node scripts/merge-distrito-perfiles.mjs <input.json>
//
// Sólo actualiza los campos perfil/zonaTensionada/ultimaActualizacion/fuentes
// y marca verified:true para los slugs presentes en el input.
// El resto del registro (codigo, slug, nombre, métricas null, barrios) se
// preserva intacto.

import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const inputPath = process.argv[2]
if (!inputPath) {
  console.error('Uso: node scripts/merge-distrito-perfiles.mjs <input.json>')
  process.exit(2)
}

const incoming = JSON.parse(readFileSync(inputPath, 'utf8'))
const distritos = JSON.parse(readFileSync(join(ROOT, 'data/distritos.json'), 'utf8'))

const byNew = new Map(incoming.map((d) => [d.slug, d]))

let updated = 0
const noEncontrados = []
for (const d of distritos) {
  const nuevo = byNew.get(d.slug)
  if (!nuevo) continue
  d.perfil = nuevo.perfil ?? null
  d.zonaTensionada = typeof nuevo.zonaTensionada === 'boolean' ? nuevo.zonaTensionada : null
  d.ultimaActualizacion = nuevo.ultimaActualizacion ?? null
  d.fuentes = nuevo.fuentes ?? []
  d.verified = true
  updated++
}

for (const [slug] of byNew) {
  if (!distritos.find((d) => d.slug === slug)) noEncontrados.push(slug)
}

writeFileSync(join(ROOT, 'data/distritos.json'), JSON.stringify(distritos, null, 2) + '\n')

console.log(`✓ Distritos actualizados: ${updated}/${distritos.length}`)
const pendientes = distritos.filter((d) => !d.verified).map((d) => d.slug)
console.log(`  Pendientes (sin perfil):`, pendientes.length ? pendientes.join(', ') : 'ninguno')
if (noEncontrados.length) {
  console.log(`  ⚠ Slugs del input no encontrados en distritos.json:`, noEncontrados.join(', '))
}
