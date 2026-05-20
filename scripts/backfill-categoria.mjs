#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import Anthropic from '@anthropic-ai/sdk'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const CONTENT_DIR = path.join(ROOT, 'content', 'noticias')

const SYSTEM = `Clasifica esta noticia inmobiliaria de Madrid en una de estas dos categorías:
- "mercado": la noticia refleja o mueve el precio del m² en Madrid (datos de precios, estudios de mercado, tendencias de compraventa, rentabilidad, accesibilidad, alquiler como activo inversor)
- "profesional": actualidad del sector inmobiliario sin impacto directo en precios (formación, herramientas, noticias corporativas, normativa profesional, fiscal general)

Devuelve exclusivamente un JSON con un campo: {"categoria": "mercado"} o {"categoria": "profesional"}.`

async function classifyNoticia(client, title, resumen) {
  const msg = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 50,
    system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: `Titular: ${title}\nResumen: ${resumen}` }],
  })
  const text = msg.content.find((c) => c.type === 'text')?.text ?? ''
  const match = text.match(/\{[\s\S]*?\}/)
  if (!match) throw new Error(`No JSON in response: ${text}`)
  const parsed = JSON.parse(match[0])
  if (!['mercado', 'profesional'].includes(parsed.categoria)) {
    throw new Error(`Invalid categoria: ${parsed.categoria}`)
  }
  return parsed.categoria
}

async function main() {
  const write = process.argv.includes('--write')
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    console.error('ANTHROPIC_API_KEY required')
    process.exit(1)
  }
  const client = new Anthropic({ apiKey })

  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => path.join(CONTENT_DIR, f))

  for (const file of files) {
    const raw = fs.readFileSync(file, 'utf-8')
    const { data, content } = matter(raw)

    if (data.categoria) {
      console.log(`SKIP  ${path.basename(file)} (ya tiene: ${data.categoria})`)
      continue
    }

    const categoria = await classifyNoticia(client, data.title, data.resumen)
    console.log(`${write ? 'WRITE' : 'DRY  '} ${path.basename(file)} → ${categoria}`)

    if (write) {
      const newFm = { ...data, categoria }
      const newRaw = matter.stringify(content, newFm)
      fs.writeFileSync(file, newRaw, 'utf-8')
    }
  }

  if (!write) {
    console.log('\nDry-run completado. Añade --write para persistir.')
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
