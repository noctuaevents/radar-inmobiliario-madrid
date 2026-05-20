#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import matter from 'gray-matter'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const REQUIRED_FIELDS = ['title', 'fecha', 'resumen', 'fuente']
const REQUIRED_FUENTE_FIELDS = ['nombre', 'url', 'fechaPublicacion']
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const VALID_CATEGORIAS = new Set(['mercado', 'profesional'])

export function validateNoticia(file, fm, distritosValidos, barriosValidos) {
  const errors = []

  for (const f of REQUIRED_FIELDS) {
    if (fm[f] === undefined || fm[f] === null || fm[f] === '') {
      errors.push(`${file}: missing required field '${f}'`)
    }
  }

  if (fm.fecha && (!ISO_DATE.test(fm.fecha) || Number.isNaN(new Date(fm.fecha).getTime()))) {
    errors.push(`${file}: invalid 'fecha' (expected ISO YYYY-MM-DD): ${fm.fecha}`)
  }

  if (fm.fuente && typeof fm.fuente === 'object') {
    for (const f of REQUIRED_FUENTE_FIELDS) {
      if (!fm.fuente[f]) errors.push(`${file}: missing 'fuente.${f}'`)
    }
    if (fm.fuente.url && !/^https?:\/\//i.test(fm.fuente.url)) {
      errors.push(`${file}: 'fuente.url' must use http(s) scheme: ${fm.fuente.url}`)
    }
    if (fm.fuente.fechaPublicacion && !ISO_DATE.test(fm.fuente.fechaPublicacion)) {
      errors.push(`${file}: invalid 'fuente.fechaPublicacion': ${fm.fuente.fechaPublicacion}`)
    }
  }

  if (!fm.categoria || !VALID_CATEGORIAS.has(fm.categoria)) {
    errors.push(`${file}: 'categoria' must be "mercado" or "profesional", got: ${fm.categoria ?? '(missing)'}`)
  }

  const distritos = Array.isArray(fm.distritos) ? fm.distritos : []
  for (const slug of distritos) {
    if (!distritosValidos.has(slug)) {
      errors.push(`${file}: unknown distrito slug '${slug}'`)
    }
  }

  const barrios = Array.isArray(fm.barrios) ? fm.barrios : []
  for (const slug of barrios) {
    if (!barriosValidos.has(slug)) {
      errors.push(`${file}: unknown barrio slug '${slug}'`)
    }
  }

  return errors
}

function loadSlugSets() {
  const distritos = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'distritos.json'), 'utf-8'))
  const barrios = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'barrios.json'), 'utf-8'))
  return {
    distritos: new Set(distritos.map((d) => d.slug)),
    barrios: new Set(barrios.map((b) => b.slug)),
  }
}

function listFiles(dir, ext) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => path.join(dir, f))
}

async function main() {
  const sets = loadSlugSets()
  const noticiasDir = path.join(ROOT, 'content', 'noticias')
  const inboxDir = path.join(noticiasDir, '_inbox')

  const files = [...listFiles(noticiasDir, '.mdx'), ...listFiles(inboxDir, '.md')]
  let errorCount = 0
  for (const file of files) {
    const raw = fs.readFileSync(file, 'utf-8')
    const { data } = matter(raw)
    const errors = validateNoticia(path.relative(ROOT, file), data, sets.distritos, sets.barrios)
    for (const e of errors) {
      console.error(e)
      errorCount++
    }
  }

  if (errorCount > 0) {
    console.error(`\n${errorCount} error(s) found in ${files.length} file(s).`)
    process.exit(1)
  } else {
    console.log(`OK — ${files.length} file(s) validated.`)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
}
