#!/usr/bin/env node
// Genera docs/prompt1-batches.md con un prompt listo-para-pegar por cada uno
// de los 21 distritos, con la lista oficial de barrios precargada.
//
// Uso: node scripts/generate-prompt1-batches.mjs

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const D = (p) => join(ROOT, p)

const distritos = JSON.parse(readFileSync(D('data/distritos.json'), 'utf8'))
const barrios = JSON.parse(readFileSync(D('data/barrios.json'), 'utf8'))

const TEMPLATE = (distrito, barriosDelDistrito) => `## Lote: ${distrito.nombre} (${barriosDelDistrito.length} barrios)

\`\`\`
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los ${barriosDelDistrito.length} barrios oficiales del distrito de ${distrito.nombre}
con datos a Q1-Q2 2026.

Slug de distrito: ${distrito.slug}

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
${barriosDelDistrito.map((b) => `- ${b.slug} (${b.nombre})`).join('\n')}

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "${distrito.slug}",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los ${barriosDelDistrito.length} barrios del distrito.
\`\`\`
`

const ordered = distritos.sort((a, b) => a.codigo.localeCompare(b.codigo))

const out = [
  `# Prompt 1 — fichas detalladas por barrio (21 lotes)`,
  ``,
  `Cada lote agrupa los barrios oficiales de un distrito. Lánzalos uno a uno`,
  `en **ChatGPT Agent** (recomendado) o **Perplexity Deep Research**.`,
  ``,
  `## Flujo`,
  ``,
  `1. Copia el bloque de código del distrito que toque.`,
  `2. Pégalo al agente.`,
  `3. Cuando devuelva el JSON, me lo pegas aquí y lo proceso.`,
  `4. Auditoría → siguiente lote.`,
  ``,
  `Total estimado: 21 lotes × 3-7 barrios/lote = 131 barrios.`,
  `Tiempo estimado: 15-30 min/lote en Agent mode.`,
  ``,
  `---`,
  ``,
]

for (const d of ordered) {
  const hijos = barrios.filter((b) => b.distrito === d.slug)
  out.push(TEMPLATE(d, hijos))
  out.push(`---`)
  out.push(``)
}

const docsDir = D('docs')
try { mkdirSync(docsDir, { recursive: true }) } catch {}
const target = D('docs/prompt1-batches.md')
writeFileSync(target, out.join('\n'))
console.log(`✓ Generado: ${target}`)
console.log(`  Lotes: ${ordered.length} · Total barrios: ${barrios.length}`)
console.log(`  Distribución:`)
for (const d of ordered) {
  const n = barrios.filter((b) => b.distrito === d.slug).length
  console.log(`    ${d.codigo} ${d.nombre.padEnd(22)} ${n} barrios`)
}
