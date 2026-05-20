#!/usr/bin/env node
// Actualiza alquilerM2 en distritos.json con valores reales de Idealista.
// Lee data/_sources/idealista-alquiler-{slug}.tsv (copiados desde el browser).
//
// Uso:
//   node scripts/update-alquiler.mjs          → preview, no modifica nada
//   node scripts/update-alquiler.mjs --write  → escribe data/distritos.json

import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readIdealistaAlquiler } from './sources/idealista-alquiler.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D    = (p) => join(ROOT, p)

function main() {
  const write = process.argv.includes('--write')

  const distritos = JSON.parse(readFileSync(D('data/distritos.json'), 'utf8'))
  const alquiler  = readIdealistaAlquiler(D('data/_sources'))

  if (alquiler.size === 0) {
    console.error('No se encontraron ficheros idealista-alquiler-{slug}.tsv en data/_sources/.')
    console.error('Ver scripts/sources/idealista-alquiler.mjs para instrucciones de descarga.')
    process.exit(1)
  }

  console.log(`Datos Idealista cargados: ${alquiler.size} distritos\n`)

  let updated = 0, unchanged = 0, missing = 0

  for (const d of distritos) {
    const data = alquiler.get(d.slug)
    if (!data) {
      console.log(`⚪  ${d.slug}: sin TSV`)
      missing++
      continue
    }

    const prev = d.alquilerM2
    const next = data.alquilerM2

    d.fuentes = d.fuentes ?? []
    const idx = d.fuentes.findIndex((f) => f.campo === 'alquilerM2')
    if (idx >= 0) d.fuentes[idx] = data.fuentes[0]
    else          d.fuentes.push(data.fuentes[0])

    d.alquilerM2 = next

    if (prev !== next) {
      const arrow = prev == null ? `null → ${next}` : `${prev} → ${next}`
      console.log(`✏️   ${d.slug}: ${arrow} €/m²`)
      updated++
    } else {
      console.log(`✅  ${d.slug}: ${next} €/m² (sin cambio)`)
      unchanged++
    }
  }

  console.log(`\n${updated} actualizados · ${unchanged} sin cambio · ${missing} sin TSV`)

  if (write) {
    writeFileSync(D('data/distritos.json'), JSON.stringify(distritos, null, 2) + '\n', 'utf8')
    console.log('\n✅ data/distritos.json guardado.')
  } else {
    console.log('\n(dry-run — pasa --write para persistir)')
  }
}

main()
