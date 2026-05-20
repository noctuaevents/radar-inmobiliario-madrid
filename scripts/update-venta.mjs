#!/usr/bin/env node
// Actualiza precioMedio en distritos.json con valores reales de Idealista (oferta).
// Lee data/_sources/idealista-venta-{slug}.tsv (copiados desde el browser).
//
// Uso:
//   node scripts/update-venta.mjs          → preview, no modifica nada
//   node scripts/update-venta.mjs --write  → escribe data/distritos.json

import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readIdealistaVenta } from './sources/idealista-venta.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D    = (p) => join(ROOT, p)

function main() {
  const write = process.argv.includes('--write')

  const distritos = JSON.parse(readFileSync(D('data/distritos.json'), 'utf8'))
  const venta     = readIdealistaVenta(D('data/_sources'))

  if (venta.size === 0) {
    console.error('No se encontraron ficheros idealista-venta-{slug}.tsv en data/_sources/.')
    console.error('Ver scripts/sources/idealista-venta.mjs para instrucciones de descarga.')
    process.exit(1)
  }

  console.log(`Datos Idealista venta cargados: ${venta.size} distritos\n`)

  let updated = 0, unchanged = 0, missing = 0

  for (const d of distritos) {
    const data = venta.get(d.slug)
    if (!data) {
      console.log(`⚪  ${d.slug}: sin TSV`)
      missing++
      continue
    }

    const prev = d.precioMedio
    const next = data.precioMedio

    d.fuentes = d.fuentes ?? []
    const idx = d.fuentes.findIndex((f) => f.campo === 'precioMedio')
    if (idx >= 0) d.fuentes[idx] = data.fuentes[0]
    else          d.fuentes.push(data.fuentes[0])

    d.precioMedio = next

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
