#!/usr/bin/env node
// Discovers housing datasets on datos.madrid.es.
// Writes data/_sources/DATASETS.md with download URLs and sample rows.
import { writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT    = join(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCES = join(ROOT, 'data/_sources')
mkdirSync(SOURCES, { recursive: true })

const lines = ['# Discovered datasets', '', `Run: ${new Date().toISOString()}`, '']

// Try datos.madrid.es portal search (CKAN-like API)
const SEARCH_BASE = 'https://datos.madrid.es/portal/site/egob/menuitem.3efdb29b813ad8241e830cc2a8a409a0/?format=json&q='

const queries = [
  { term: 'alquiler vivienda precio distrito', label: 'Alquiler por distrito' },
  { term: 'estadistica precios vivienda transmisiones', label: 'Precios venta / transmisiones' },
]

for (const { term, label } of queries) {
  lines.push(`## ${label}`)
  lines.push(`Query: "${term}"`)
  try {
    const res = await fetch(SEARCH_BASE + encodeURIComponent(term), { signal: AbortSignal.timeout(10000) })
    if (!res.ok) { lines.push(`❌ HTTP ${res.status}`); lines.push(''); continue }
    const text = await res.text()
    const urls = [...text.matchAll(/https?:\/\/datos\.madrid\.es\/egob\/catalogo\/[^\s"'<>]+\.(?:csv|xlsx|json)/gi)]
    if (urls.length === 0) {
      lines.push('⚠️  No direct download URLs found in response.')
      lines.push('→ Search manually at: https://datos.madrid.es/portal/site/egob/')
      lines.push(`Response (first 400 chars): ${text.slice(0, 400)}`)
    } else {
      urls.forEach(([u]) => lines.push(`- ${u}`))
    }
  } catch (e) {
    lines.push(`❌ Error: ${e.message}`)
    lines.push('→ Search manually at: https://datos.madrid.es/portal/site/egob/')
  }
  lines.push('')
}

lines.push('## Mitma — Transmisiones')
lines.push('Check: https://www.mitma.gob.es/el-ministerio/informacion-estadistica/vivienda-y-actuaciones-urbanas/estadisticas/estadistica-de-transmisiones-de-derechos-de-la-propiedad/2025')
lines.push('Note: data may only be at municipality level (not district). If so, transaccionesUltimoAno stays null.')
lines.push('')
lines.push('## Idealista — Informe trimestral (manual download)')
lines.push('1. Go to: https://www.idealista.com/sala-de-prensa/informes-inmobiliarios/venta/')
lines.push('2. Download the latest Madrid quarterly report (Excel)')
lines.push('3. Open in Excel/Google Sheets → File → Save As CSV')
lines.push('4. Place at: data/_sources/idealista-2026-Q1.csv')
lines.push('5. Expected columns: Zona ; Precio m² ; Var. anual (%) ; Var. 5 años (%)')
lines.push('')

writeFileSync(join(SOURCES, 'DATASETS.md'), lines.join('\n'))
console.log('✓ Written data/_sources/DATASETS.md')
console.log('→ Review the file and follow manual steps for Mitma and Idealista')
