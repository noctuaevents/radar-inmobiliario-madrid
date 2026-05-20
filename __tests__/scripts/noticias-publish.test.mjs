import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { publishNoticia } from '../../scripts/noticias-publish.mjs'

let tmp
let distritosValidos
let barriosValidos

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'noticias-pub-'))
  fs.mkdirSync(path.join(tmp, '_inbox'), { recursive: true })
  distritosValidos = new Set(['salamanca'])
  barriosValidos = new Set([])
})

afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true })
})

function writeInbox(slug, body) {
  fs.writeFileSync(path.join(tmp, '_inbox', `${slug}.md`), body, 'utf-8')
}

const validBody = `---
title: "Una noticia"
fecha: "2026-05-20"
resumen: "Resumen."
fuente:
  nombre: "INE"
  url: "https://ine.es/x"
  fechaPublicacion: "2026-05-19"
distritos: ["salamanca"]
barrios: []
tags: ["precios"]
---

Contenido.
`

describe('publishNoticia', () => {
  it('moves _inbox/X.md to X.mdx in the published dir', () => {
    writeInbox('2026-05-20-x', validBody)
    const res = publishNoticia('2026-05-20-x', { contentDir: tmp, distritosValidos, barriosValidos })
    expect(res.ok).toBe(true)
    expect(fs.existsSync(path.join(tmp, '2026-05-20-x.mdx'))).toBe(true)
    expect(fs.existsSync(path.join(tmp, '_inbox', '2026-05-20-x.md'))).toBe(false)
  })

  it('refuses to publish when frontmatter is invalid', () => {
    writeInbox('bad', validBody.replace('"INE"', ''))
    const res = publishNoticia('bad', { contentDir: tmp, distritosValidos, barriosValidos })
    expect(res.ok).toBe(false)
    expect(res.errors.length).toBeGreaterThan(0)
    expect(fs.existsSync(path.join(tmp, 'bad.mdx'))).toBe(false)
    expect(fs.existsSync(path.join(tmp, '_inbox', 'bad.md'))).toBe(true)
  })

  it('refuses to publish when the inbox file does not exist', () => {
    const res = publishNoticia('missing', { contentDir: tmp, distritosValidos, barriosValidos })
    expect(res.ok).toBe(false)
    expect(res.errors[0]).toMatch(/not found/i)
  })

  it('refuses to publish when the destination already exists', () => {
    writeInbox('dup', validBody)
    fs.writeFileSync(path.join(tmp, 'dup.mdx'), 'existing', 'utf-8')
    const res = publishNoticia('dup', { contentDir: tmp, distritosValidos, barriosValidos })
    expect(res.ok).toBe(false)
    expect(res.errors[0]).toMatch(/already exists/i)
  })
})
