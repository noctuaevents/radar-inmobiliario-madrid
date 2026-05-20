#!/usr/bin/env node
// Actualiza transaccionesUltimoAno en distritos.json con valores del Ayuntamiento.
// Lee data/_sources/transacciones-distritos-*.csv (convertido desde XLSX oficial).
//
// Uso:
//   node scripts/update-transacciones.mjs          → preview, no modifica nada
//   node scripts/update-transacciones.mjs --write  → escribe data/distritos.json

import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readAytoTransacciones } from './sources/ayto-venta.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D    = (p) => join(ROOT, p)

function main() {
  const write = process.argv.includes('--write')

  const distritos     = JSON.parse(readFileSync(D('data/distritos.json'), 'utf8'))
  const transacciones = readAytoTransacciones(D('data/_sources'))

  if (transacciones.size === 0) {
    console.error('No se encontró transacciones-distritos-*.csv en data/_sources/.')
    console.error('Convierte el XLSX del Ayuntamiento a CSV y colócalo ahí.')
    process.exit(1)
  }

  console.log(`Datos Ayuntamiento cargados: ${transacciones.size} distritos\n`)

  let updated = 0, unchanged = 0, missing = 0

  for (const d of distritos) {
    const data = transacciones.get(d.slug)
    if (!data) {
      console.log(`⚪  ${d.slug}: sin dato en CSV`)
      missing++
      continue
    }

    const prev = d.transaccionesUltimoAno
    const next = data.transaccionesUltimoAno

    d.fuentes = d.fuentes ?? []
    const idx = d.fuentes.findIndex((f) => f.campo === 'transaccionesUltimoAno')
    if (idx >= 0) d.fuentes[idx] = data.fuentes[0]
    else          d.fuentes.push(data.fuentes[0])

    d.transaccionesUltimoAno = next

    if (prev !== next) {
      const arrow = prev == null ? `null → ${next}` : `${prev} → ${next}`
      console.log(`✏️   ${d.slug}: ${arrow}`)
      updated++
    } else {
      console.log(`✅  ${d.slug}: ${next} (sin cambio)`)
      unchanged++
    }
  }

  console.log(`\n${updated} actualizados · ${unchanged} sin cambio · ${missing} sin dato`)

  if (write) {
    writeFileSync(D('data/distritos.json'), JSON.stringify(distritos, null, 2) + '\n', 'utf8')
    console.log('\n✅ data/distritos.json guardado.')
  } else {
    console.log('\n(dry-run — pasa --write para persistir)')
  }
}

main()
