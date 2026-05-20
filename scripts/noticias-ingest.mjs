#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseStringPromise } from 'xml2js'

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

function loadDistritos() {
  const distritos = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'distritos.json'), 'utf-8'))
  return distritos.map((d) => d.slug)
}

function writeCandidateStub(item, source, inboxDir) {
  const fecha = isoToday()
  const slug = slugify(item.title, fecha)
  const file = path.join(inboxDir, `${slug}.md`)
  if (fs.existsSync(file)) return null
  const body = `---
title: ${JSON.stringify(item.title)}
fecha: "${fecha}"
resumen: ${JSON.stringify(item.summary.slice(0, 200) || item.title)}
fuente:
  nombre: ${JSON.stringify(source.nombre)}
  url: ${JSON.stringify(item.link)}
  fechaPublicacion: "${fecha}"
distritos: []
barrios: []
tags: []
---

> **Draft pendiente.** Fuente original: ${item.link}

${item.summary}
`
  fs.writeFileSync(file, body, 'utf-8')
  return file
}

async function main() {
  const sources = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'noticias-fuentes.json'), 'utf-8'))
    .filter((s) => s.habilitada)
  const distritoSlugs = loadDistritos()
  const seen = loadSeen()
  const inboxDir = path.join(ROOT, 'content', 'noticias', '_inbox')
  fs.mkdirSync(inboxDir, { recursive: true })

  let totalNuevos = 0
  let totalFallos = 0
  for (const source of sources) {
    try {
      const items = await fetchSource(source)
      const candidates = filterCandidates(items, distritoSlugs).filter((it) => !seen.has(it.link))
      for (const item of candidates) {
        const written = writeCandidateStub(item, source, inboxDir)
        if (written) totalNuevos++
        seen.add(item.link)
      }
      console.log(`✓ ${source.nombre}: ${candidates.length} candidato(s)`)
    } catch (e) {
      totalFallos++
      console.warn(`✗ ${source.nombre}: ${e.message}`)
    }
  }
  saveSeen(seen)
  console.log(`\n${totalNuevos} candidato(s) nuevo(s) en _inbox/, ${totalFallos} fuente(s) fallida(s).`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
}
