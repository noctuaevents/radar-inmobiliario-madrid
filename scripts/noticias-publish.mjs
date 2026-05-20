#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import matter from 'gray-matter'
import { validateNoticia } from './validate-noticias.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

export function publishNoticia(slug, opts) {
  const contentDir = opts.contentDir
  const inboxPath = path.join(contentDir, '_inbox', `${slug}.md`)
  const targetPath = path.join(contentDir, `${slug}.mdx`)

  if (!fs.existsSync(inboxPath)) {
    return { ok: false, errors: [`${inboxPath} not found`] }
  }
  if (fs.existsSync(targetPath)) {
    return { ok: false, errors: [`${targetPath} already exists`] }
  }

  const raw = fs.readFileSync(inboxPath, 'utf-8')
  const { data } = matter(raw)
  const errors = validateNoticia(
    path.relative(contentDir, inboxPath),
    data,
    opts.distritosValidos,
    opts.barriosValidos
  )
  if (errors.length > 0) return { ok: false, errors }

  fs.writeFileSync(targetPath, raw, 'utf-8')
  fs.unlinkSync(inboxPath)
  return { ok: true, target: targetPath }
}

function loadSlugSets() {
  const distritos = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'distritos.json'), 'utf-8'))
  const barrios = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'barrios.json'), 'utf-8'))
  return {
    distritosValidos: new Set(distritos.map((d) => d.slug)),
    barriosValidos: new Set(barrios.map((b) => b.slug)),
  }
}

async function main() {
  const slug = process.argv[2]
  if (!slug) {
    console.error('Usage: noticias-publish <slug>')
    process.exit(1)
  }
  const sets = loadSlugSets()
  const res = publishNoticia(slug, {
    contentDir: path.join(ROOT, 'content', 'noticias'),
    ...sets,
  })
  if (!res.ok) {
    for (const e of res.errors) console.error(e)
    process.exit(1)
  }
  console.log(`Published → ${path.relative(ROOT, res.target)}`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
}
