#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseStringPromise } from 'xml2js'
import Anthropic from '@anthropic-ai/sdk'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const KEYWORDS_BASE = ['madrid', 'comunidad de madrid', 'cam']

export function slugify(title, fecha) {
  const base = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 70)
  return `${fecha}-${base}`.slice(0, 90)
}

export async function parseRssXml(xml) {
  const doc = await parseStringPromise(xml, { explicitArray: false, trim: true })
  const channel = doc?.rss?.channel ?? doc?.feed
  if (!channel) return []
  const items = Array.isArray(channel.item) ? channel.item : channel.item ? [channel.item] : []
  return items.map((it) => ({
    title: it.title?._ ?? it.title ?? '',
    link: it.link?.href ?? it.link ?? '',
    pubDate: it.pubDate ?? it.published ?? it.updated ?? '',
    summary: (it.description ?? it.summary ?? '').toString().replace(/<[^>]+>/g, '').trim(),
  }))
}

export function filterCandidates(items, distritoSlugs) {
  const distritoNombres = distritoSlugs.map((s) => s.replace(/-/g, ' '))
  const keywords = [...KEYWORDS_BASE, ...distritoNombres].map((k) => k.toLowerCase())
  return items.filter((it) => {
    const hay = `${it.title} ${it.summary}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
    return keywords.some((k) => hay.includes(k))
  })
}

async function fetchSource(source) {
  const res = await fetch(source.url, { signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const xml = await res.text()
  return parseRssXml(xml)
}

function loadSeen() {
  const p = path.join(ROOT, 'data', 'noticias-seen.json')
  if (!fs.existsSync(p)) return new Set()
  try {
    return new Set(JSON.parse(fs.readFileSync(p, 'utf-8')))
  } catch {
    return new Set()
  }
}

function saveSeen(set) {
  const p = path.join(ROOT, 'data', 'noticias-seen.json')
  fs.writeFileSync(p, JSON.stringify([...set], null, 2), 'utf-8')
}

function isoToday() {
  return new Date().toISOString().slice(0, 10)
}

function loadDistritosFull() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'distritos.json'), 'utf-8'))
}

function loadBarriosFull() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'barrios.json'), 'utf-8'))
}

function buildSystemPrompt(distritos, barrios) {
  const dl = distritos.map((d) => `- ${d.slug} (${d.nombre})`).join('\n')
  const bl = barrios.map((b) => `- ${b.slug} (${b.nombre})`).join('\n')
  return `Eres redactor del portal Radar Inmobiliario Madrid. Te paso titular y extracto de una fuente externa.
Devuelve un JSON con: titular (string), resumen (string ≤200 chars), draft (markdown 200-400 palabras en español neutro castellano, tono periodístico-analítico, sin opinión), distritos (array de slugs), barrios (array de slugs), tags (array de strings, kebab-case), categoria (string).

categoria: "mercado" si la noticia refleja o mueve el precio del m² en Madrid (datos de precios, estudios de mercado, tendencias de compraventa, rentabilidad, accesibilidad, alquiler como activo inversor). "profesional" en cualquier otro caso (formación, herramientas del sector, noticias corporativas, normativa profesional, fiscal general no ligada a precio).

Slugs válidos de distritos:
${dl}

Slugs válidos de barrios:
${bl}

Reglas:
- Solo incluye distritos/barrios cuyo nombre o slug aparezca explícitamente en la fuente.
- Si no se mencionan zonas concretas, devuelve arrays vacíos.
- El draft cita la fuente al final con un párrafo "Fuente: [nombre fuente]".
- No inventes datos numéricos que no estén en la fuente.`
}

export async function draftWithClaude(client, system, source, item) {
  const userText = `Fuente: ${source.nombre} (${source.categoria})
URL: ${item.link}
Titular original: ${item.title}
Extracto: ${item.summary || '(sin extracto)'}`

  const msg = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1500,
    system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: userText }],
  })

  const text = msg.content.find((c) => c.type === 'text')?.text ?? ''
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Claude response had no JSON block')
  return JSON.parse(jsonMatch[0])
}

function writeCandidateFromDraft(drafted, source, item, inboxDir) {
  const fecha = isoToday()
  const slug = slugify(drafted.titular ?? item.title, fecha)
  const file = path.join(inboxDir, `${slug}.md`)
  if (fs.existsSync(file)) return null

  const categoria = ['mercado', 'profesional'].includes(drafted.categoria)
    ? drafted.categoria
    : 'profesional'

  const fm = {
    title: drafted.titular ?? item.title,
    fecha,
    resumen: drafted.resumen ?? (item.summary || item.title).slice(0, 200),
    fuente: {
      nombre: source.nombre,
      url: item.link,
      fechaPublicacion: fecha,
    },
    distritos: Array.isArray(drafted.distritos) ? drafted.distritos : [],
    barrios: Array.isArray(drafted.barrios) ? drafted.barrios : [],
    tags: Array.isArray(drafted.tags) ? drafted.tags : [],
    categoria,
  }
  const yaml = [
    `title: ${JSON.stringify(fm.title)}`,
    `fecha: "${fm.fecha}"`,
    `resumen: ${JSON.stringify(fm.resumen)}`,
    `fuente:`,
    `  nombre: ${JSON.stringify(fm.fuente.nombre)}`,
    `  url: ${JSON.stringify(fm.fuente.url)}`,
    `  fechaPublicacion: "${fm.fuente.fechaPublicacion}"`,
    `distritos: ${JSON.stringify(fm.distritos)}`,
    `barrios: ${JSON.stringify(fm.barrios)}`,
    `tags: ${JSON.stringify(fm.tags)}`,
    `categoria: "${fm.categoria}"`,
  ].join('\n')
  const body = `---\n${yaml}\n---\n\n${drafted.draft ?? ''}\n`
  fs.writeFileSync(file, body, 'utf-8')
  return file
}

async function main() {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    console.error('ANTHROPIC_API_KEY is required. Add it to .env.local.')
    process.exit(1)
  }
  const client = new Anthropic({ apiKey })

  const sources = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'noticias-fuentes.json'), 'utf-8'))
    .filter((s) => s.habilitada)
  const distritos = loadDistritosFull()
  const barrios = loadBarriosFull()
  const distritoSlugs = distritos.map((d) => d.slug)
  const system = buildSystemPrompt(distritos, barrios)

  const seen = loadSeen()
  const inboxDir = path.join(ROOT, 'content', 'noticias', '_inbox')
  fs.mkdirSync(inboxDir, { recursive: true })

  let totalNuevos = 0
  let totalFallos = 0
  let totalDraftErrors = 0

  for (const source of sources) {
    try {
      const items = await fetchSource(source)
      const candidates = filterCandidates(items, distritoSlugs).filter((it) => !seen.has(it.link))
      for (const item of candidates) {
        try {
          const drafted = await draftWithClaude(client, system, source, item)
          const file = writeCandidateFromDraft(drafted, source, item, inboxDir)
          if (file) totalNuevos++
          seen.add(item.link)
        } catch (e) {
          totalDraftErrors++
          console.warn(`  draft failed for ${item.link}: ${e.message}`)
        }
      }
      console.log(`✓ ${source.nombre}: ${candidates.length} candidato(s)`)
    } catch (e) {
      totalFallos++
      console.warn(`✗ ${source.nombre}: ${e.message}`)
    }
  }
  saveSeen(seen)
  console.log(`\n${totalNuevos} candidato(s) nuevo(s), ${totalFallos} fuente(s) fallida(s), ${totalDraftErrors} draft(s) fallido(s).`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
}
