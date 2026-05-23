#!/usr/bin/env node
/**
 * noticias-from-perplexity.mjs
 * ----------------------------
 * Toma un lote de noticias ya seleccionadas (salida del prompt maestro de
 * Perplexity), redacta cada una con Claude y las publica en el portal.
 *
 * Flujo:  JSON de Perplexity  ->  redacción con Claude  ->  _inbox/*.md  ->  *.mdx
 *
 * Uso:
 *   node --env-file=.env.local scripts/noticias-from-perplexity.mjs [archivo] [opciones]
 *
 * Argumento posicional:
 *   archivo            Ruta al JSON/MD con las noticias. Por defecto:
 *                      data/_perplexity-noticias.json
 *
 * Opciones:
 *   --dry-run          No llama a la API ni escribe nada; solo muestra el plan.
 *   --solo-inbox       Redacta a content/noticias/_inbox/ pero NO publica.
 *   --model <id>       Modelo de Claude (por defecto claude-haiku-4-5-20251001).
 *
 * El archivo de entrada puede ser:
 *   - un JSON array directo, o
 *   - un markdown que contenga un bloque ```json ... ``` con el array.
 *
 * Cada noticia del array debe tener:
 *   { "titular", "fecha" (AAAA-MM-DD pub. original), "medio", "url",
 *     "resumen", "distritos"? , "barrios"? }
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import matter from 'gray-matter'
import Anthropic from '@anthropic-ai/sdk'
import { slugify } from './noticias-ingest.mjs'
import { publishNoticia } from './noticias-publish.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DEFAULT_INPUT = path.join(ROOT, 'data', '_perplexity-noticias.json')
const DEFAULT_MODEL = 'claude-haiku-4-5-20251001'

const TEMPLATE = `[
  {
    "titular": "Titular original de la noticia",
    "fecha": "2026-05-22",
    "medio": "Ayuntamiento de Madrid",
    "url": "https://www.madrid.es/...",
    "resumen": "2-3 frases con los datos concretos: inversión, plazos y ubicación.",
    "distritos": ["centro"],
    "barrios": []
  }
]
`

function isoToday() {
  return new Date().toISOString().slice(0, 10)
}

function loadJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf-8'))
}

function loadDistritos() {
  return loadJson(path.join(ROOT, 'data', 'distritos.json'))
}

function loadBarrios() {
  return loadJson(path.join(ROOT, 'data', 'barrios.json'))
}

/** Extrae el array de noticias de un archivo JSON o de un .md con bloque ```json. */
export function parseInput(raw) {
  const text = raw.trim()
  // Caso 1: JSON directo
  if (text.startsWith('[') || text.startsWith('{')) {
    const data = JSON.parse(text)
    return Array.isArray(data) ? data : data.noticias ?? []
  }
  // Caso 2: bloque ```json dentro de markdown — coge el último
  const blocks = [...text.matchAll(/```(?:json)?\s*([\s\S]*?)```/g)]
  if (blocks.length > 0) {
    const data = JSON.parse(blocks[blocks.length - 1][1].trim())
    return Array.isArray(data) ? data : data.noticias ?? []
  }
  throw new Error('No se encontró un array JSON ni un bloque ```json en el archivo de entrada.')
}

function buildSystemPrompt(distritos, barrios) {
  const dl = distritos.map((d) => `- ${d.slug} (${d.nombre})`).join('\n')
  const bl = barrios.map((b) => `- ${b.slug} (${b.nombre})`).join('\n')
  return `Eres redactor del portal "Radar Inmobiliario Madrid". Recibes una noticia ya seleccionada (titular, medio, fecha, URL y resumen) sobre la ciudad de Madrid, relevante para un inversor inmobiliario. Tu tarea es redactarla como entrada del portal.

Devuelve EXCLUSIVAMENTE un objeto JSON con estas claves:
- titular (string): titular claro y específico, reescrito, sin clickbait.
- resumen (string, MÁXIMO 200 caracteres): el dato clave de la noticia.
- draft (string): cuerpo en markdown, 200-400 palabras, español de España, tono periodístico-analítico, sin opinión ni adjetivación innecesaria. Termina con un párrafo "Fuente: [nombre del medio]."
- distritos (array de slugs): ver lista válida abajo.
- barrios (array de slugs): ver lista válida abajo.
- tags (array de strings en kebab-case).
- categoria (string): "mercado" o "profesional".

categoria: usa "mercado" SOLO si la noticia refleja o mueve el precio del m² en Madrid (estudios de precios, nueva oferta de vivienda, tendencias de compraventa, rentabilidad, accesibilidad). Para obras, urbanismo, transporte, seguridad y normativa general usa "profesional".

Identificación geográfica: infiere distritos y barrios a partir de nombres de calles, plazas, colonias, estaciones o referencias geográficas, aunque la fuente no cite el slug exacto. Sé proactivo. Si la noticia afecta a toda la ciudad y no hay zona concreta, deja los arrays vacíos.

Tags: añade tags temáticos en kebab-case (p. ej. peatonalizacion, zonas-verdes, seguridad, metro, cercanias, espacio-publico, vivienda-publica, movilidad). Si la noticia trata de obras o urbanismo, incluye además:
- tipo de actuación (uno): obra-publica | politica-vivienda | proyecto-privado | normativa-urbanistica
- estado si se menciona (uno): anunciado | aprobado | en-licitacion | en-ejecucion | finalizado
- promotor si se menciona (uno): ayuntamiento-madrid | comunidad-de-madrid | promotora-privada

Reglas:
- No inventes cifras, plazos ni ubicaciones que no estén en la fuente.
- El draft debe basarse SOLO en la información proporcionada.
- En distritos/barrios usa SOLO slugs de las listas siguientes.

Slugs válidos de distritos:
${dl}

Slugs válidos de barrios:
${bl}`
}

async function draftWithClaude(client, model, system, item) {
  const userText = `Medio: ${item.medio}
URL: ${item.url}
Fecha de publicación: ${item.fecha}
Titular original: ${item.titular}
Resumen / datos: ${item.resumen}
Pistas de zona (verifícalas, no son fiables): distritos=${JSON.stringify(item.distritos ?? [])} barrios=${JSON.stringify(item.barrios ?? [])}`

  const msg = await client.messages.create({
    model,
    max_tokens: 1600,
    system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: userText }],
  })
  const text = msg.content.find((c) => c.type === 'text')?.text ?? ''
  const m = text.match(/\{[\s\S]*\}/)
  if (!m) throw new Error('La respuesta de Claude no contenía un bloque JSON.')
  return JSON.parse(m[0])
}

/** URLs de fuente ya presentes en noticias publicadas o en el inbox. */
function loadKnownUrls(contentDir) {
  const urls = new Set()
  const dirs = [contentDir, path.join(contentDir, '_inbox')]
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.mdx') && !f.endsWith('.md')) continue
      try {
        const { data } = matter(fs.readFileSync(path.join(dir, f), 'utf-8'))
        const url = data?.fuente?.url
        if (url) urls.add(String(url).trim())
      } catch {
        /* ignora archivos ilegibles */
      }
    }
  }
  return urls
}

function writeCandidate(drafted, item, inboxDir, fecha, distritosValidos, barriosValidos) {
  const titular = drafted.titular ?? item.titular
  const slug = slugify(titular, fecha)
  const file = path.join(inboxDir, `${slug}.md`)
  if (fs.existsSync(file)) return { slug, file, skipped: 'ya existe en _inbox' }

  const categoria = ['mercado', 'profesional'].includes(drafted.categoria)
    ? drafted.categoria
    : 'profesional'

  const distritos = (Array.isArray(drafted.distritos) ? drafted.distritos : []).filter((s) => {
    const ok = distritosValidos.has(s)
    if (!ok) console.warn(`    · slug de distrito descartado (no válido): ${s}`)
    return ok
  })
  const barrios = (Array.isArray(drafted.barrios) ? drafted.barrios : []).filter((s) => {
    const ok = barriosValidos.has(s)
    if (!ok) console.warn(`    · slug de barrio descartado (no válido): ${s}`)
    return ok
  })

  const resumen = String(drafted.resumen ?? item.resumen ?? titular).slice(0, 200)

  const yaml = [
    `title: ${JSON.stringify(titular)}`,
    `fecha: "${fecha}"`,
    `resumen: ${JSON.stringify(resumen)}`,
    `fuente:`,
    `  nombre: ${JSON.stringify(item.medio)}`,
    `  url: ${JSON.stringify(item.url)}`,
    `  fechaPublicacion: "${item.fecha}"`,
    `distritos: ${JSON.stringify(distritos)}`,
    `barrios: ${JSON.stringify(barrios)}`,
    `tags: ${JSON.stringify(Array.isArray(drafted.tags) ? drafted.tags : [])}`,
    `categoria: "${categoria}"`,
  ].join('\n')

  const body = `---\n${yaml}\n---\n\n${(drafted.draft ?? '').trim()}\n`
  fs.writeFileSync(file, body, 'utf-8')
  return { slug, file }
}

async function main() {
  const args = process.argv.slice(2)
  const dryRun = args.includes('--dry-run')
  const soloInbox = args.includes('--solo-inbox')
  const modelIdx = args.indexOf('--model')
  const model = modelIdx !== -1 ? args[modelIdx + 1] : DEFAULT_MODEL
  const positional = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--model')
  const inputPath = positional[0] ? path.resolve(positional[0]) : DEFAULT_INPUT

  if (!fs.existsSync(inputPath)) {
    fs.mkdirSync(path.dirname(inputPath), { recursive: true })
    fs.writeFileSync(inputPath, TEMPLATE, 'utf-8')
    console.error(`No existía el archivo de entrada. He creado una plantilla en:`)
    console.error(`  ${path.relative(ROOT, inputPath)}`)
    console.error(`Pega ahí la salida JSON del prompt maestro de Perplexity y vuelve a ejecutar.`)
    process.exit(1)
  }

  let noticias
  try {
    noticias = parseInput(fs.readFileSync(inputPath, 'utf-8'))
  } catch (e) {
    console.error(`Error leyendo ${path.relative(ROOT, inputPath)}: ${e.message}`)
    process.exit(1)
  }
  if (!Array.isArray(noticias) || noticias.length === 0) {
    console.error('El archivo de entrada no contiene noticias.')
    process.exit(1)
  }

  const distritos = loadDistritos()
  const barrios = loadBarrios()
  const distritosValidos = new Set(distritos.map((d) => d.slug))
  const barriosValidos = new Set(barrios.map((b) => b.slug))
  const contentDir = path.join(ROOT, 'content', 'noticias')
  const inboxDir = path.join(contentDir, '_inbox')
  const knownUrls = loadKnownUrls(contentDir)

  // Filtra entradas inválidas y duplicadas
  const pendientes = []
  for (const n of noticias) {
    if (!n || !n.titular || !n.url || !n.medio || !n.fecha) {
      console.warn(`✗ Noticia descartada (faltan campos titular/url/medio/fecha): ${n?.titular ?? '(sin titular)'}`)
      continue
    }
    if (knownUrls.has(String(n.url).trim())) {
      console.log(`· Duplicada, ya reportada: ${n.titular}`)
      continue
    }
    pendientes.push(n)
  }

  console.log(`\n${pendientes.length} noticia(s) nueva(s) a procesar (de ${noticias.length} en el lote).`)
  if (pendientes.length === 0) process.exit(0)

  if (dryRun) {
    console.log('\n--dry-run: no se llama a la API ni se escribe nada. Noticias que se procesarían:')
    for (const n of pendientes) console.log(`  - [${n.fecha}] ${n.titular}  (${n.medio})`)
    process.exit(0)
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    console.error('Falta ANTHROPIC_API_KEY. Ejecuta con: node --env-file=.env.local ...')
    process.exit(1)
  }
  const client = new Anthropic({ apiKey })
  const system = buildSystemPrompt(distritos, barrios)
  fs.mkdirSync(inboxDir, { recursive: true })
  const fecha = isoToday()

  const redactadas = []
  for (const item of pendientes) {
    try {
      console.log(`\n→ Redactando: ${item.titular}`)
      const drafted = await draftWithClaude(client, model, system, item)
      const res = writeCandidate(drafted, item, inboxDir, fecha, distritosValidos, barriosValidos)
      if (res.skipped) {
        console.log(`  · omitida (${res.skipped})`)
        continue
      }
      console.log(`  ✓ borrador → content/noticias/_inbox/${res.slug}.md`)
      redactadas.push(res.slug)
    } catch (e) {
      console.warn(`  ✗ fallo al redactar: ${e.message}`)
    }
  }

  if (soloInbox) {
    console.log(`\n${redactadas.length} borrador(es) en _inbox. Revisa y publica con: npm run noticias:publish <slug>`)
    process.exit(0)
  }

  // Publica
  let publicadas = 0
  for (const slug of redactadas) {
    const res = publishNoticia(slug, { contentDir, distritosValidos, barriosValidos })
    if (res.ok) {
      console.log(`  ✓ publicada → content/noticias/${slug}.mdx`)
      publicadas++
    } else {
      console.warn(`  ✗ no publicada (${slug}); queda en _inbox para revisión:`)
      for (const err of res.errors) console.warn(`      ${err}`)
    }
  }

  console.log(`\nResumen: ${redactadas.length} redactada(s), ${publicadas} publicada(s).`)
  if (publicadas > 0) {
    console.log('Siguiente paso: revisa los .mdx y haz commit + push para desplegar.')
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
}
