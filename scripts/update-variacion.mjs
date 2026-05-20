#!/usr/bin/env node
// Actualiza variacionAnual en distritos.json con valores reales de Fotocasa.
// Lee data/_sources/fotocasa-distrito-*.html (descargados con fetch:sources).
//
// Uso:
//   node scripts/update-variacion.mjs          → preview, no modifica nada
//   node scripts/update-variacion.mjs --write  → escribe data/distritos.json

import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFotocasaVariacion } from './sources/fotocasa.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D    = (p) => join(ROOT, p)

function main() {
  const write = process.argv.includes('--write')

  const distritos   = JSON.parse(readFileSync(D('data/distritos.json'), 'utf8'))
  const variacion   = readFotocasaVariacion(D('data/_sources'))

  if (variacion.size === 0) {
    console.error('No se encontraron ficheros fotocasa-distrito-*.html en data/_sources/.')
    console.error('Ejecuta primero:  npm run fetch:sources:variacion')
    process.exit(1)
  }

  console.log(`Datos Fotocasa cargados: ${variacion.size} distritos\n`)

  let updated = 0, unchanged = 0, missing = 0

  for (const d of distritos) {
    const data = variacion.get(d.slug)
    if (!data) {
      console.log(`⚪  ${d.slug}: sin dato Fotocasa`)
      missing++
      continue
    }

    const prev = d.variacionAnual
    const next = data.variacionAnual

    // Actualizar fuentes[]: reemplazar entrada existente de variacionAnual o añadir
    d.fuentes = d.fuentes ?? []
    const idx  = d.fuentes.findIndex((f) => f.campo === 'variacionAnual')
    if (idx >= 0) d.fuentes[idx] = data.fuentes[0]
    else          d.fuentes.push(data.fuentes[0])

    d.variacionAnual = next

    if (prev !== next) {
      const arrow = prev == null ? `null → ${next}%` : `${prev}% → ${next}%`
      console.log(`✏️   ${d.slug}: ${arrow}`)
      updated++
    } else {
      console.log(`✅  ${d.slug}: ${next}% (sin cambio)`)
      unchanged++
    }
  }

  console.log(`\n${updated} actualizados · ${unchanged} sin cambio · ${missing} sin dato Fotocasa`)

  if (write) {
    writeFileSync(D('data/distritos.json'), JSON.stringify(distritos, null, 2) + '\n', 'utf8')
    console.log('\n✅ data/distritos.json guardado.')
  } else {
    console.log('\n(dry-run — pasa --write para persistir)')
  }
}

main()
