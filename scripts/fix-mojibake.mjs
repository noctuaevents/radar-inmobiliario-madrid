#!/usr/bin/env node
// Corrige mojibake UTF-8-leído-como-Latin1 en un JSON.
// Uso: node scripts/fix-mojibake.mjs <archivo>
//
// Hace un trip: lee el contenido como UTF-8, reinterpreta los bytes como
// Latin-1 y vuelve a decodificar como UTF-8. Esto deshace exactamente la
// corrupción tipo "PacÃ­fico" → "Pacífico".

import { readFileSync, writeFileSync } from 'node:fs'

const file = process.argv[2]
if (!file) {
  console.error('Uso: node scripts/fix-mojibake.mjs <archivo.json>')
  process.exit(2)
}

const raw = readFileSync(file, 'utf8')
const fixed = Buffer.from(raw, 'latin1').toString('utf8')

// Sanidad: tiene que seguir siendo JSON válido
let parsed
try {
  parsed = JSON.parse(fixed)
} catch (e) {
  console.error('ERROR: la versión corregida no es JSON válido:', e.message)
  process.exit(1)
}

// Reescribe con encoding limpio
writeFileSync(file, JSON.stringify(parsed, null, 2) + '\n', 'utf8')

const muestra = Array.isArray(parsed) ? parsed.slice(0, 3) : Object.keys(parsed).slice(0, 3)
console.log(`✓ Corregido: ${file}`)
console.log(`  Entradas: ${Array.isArray(parsed) ? parsed.length : 'n/a'}`)
console.log(`  Muestra:`, JSON.stringify(muestra, null, 2).split('\n').slice(0, 12).join('\n'))
