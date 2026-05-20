# Categorías de Noticias Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Añadir un campo `categoria: "mercado" | "profesional"` a cada noticia, asignado automáticamente por Claude Haiku en el ingest, con badge visual en `NoticiaCard` y filtro por URL query param en `/noticias`.

**Architecture:** El campo `categoria` se añade al schema de tipos TS, al validador, y al frontmatter YAML de cada MDX. Claude Haiku lo asigna en `noticias-ingest.mjs`. El filtro en `/noticias` lee `?categoria=` de `searchParams` (async Promise en Next.js 16) y lo aplica en server-side. Un script de backfill one-shot clasifica las 4 noticias ya publicadas.

**Tech Stack:** TypeScript, Next.js 16 (App Router, async searchParams), Tailwind CSS, Vitest, Claude Haiku (`claude-haiku-4-5-20251001`), gray-matter.

---

## File Map

| Archivo | Acción | Responsabilidad |
|---------|--------|-----------------|
| `types/noticias.ts` | Modificar | Añadir `NoticiaCategoria` y campo `categoria` |
| `scripts/validate-noticias.mjs` | Modificar | Validar que `categoria` es `"mercado"` o `"profesional"` |
| `__tests__/scripts/noticias-publish.test.mjs` | Modificar | Actualizar `validBody` + añadir tests de categoría |
| `lib/noticias.ts` | Modificar | Leer `categoria` en `readAll`, añadir `getNoticiasByCategoria` y `getCategoriasUnicas` |
| `scripts/noticias-ingest.mjs` | Modificar | Pedir `categoria` en el prompt de Claude y escribirlo en frontmatter |
| `scripts/backfill-categoria.mjs` | Crear | Script one-shot para clasificar noticias existentes |
| `content/noticias/*.mdx` | Modificar (via backfill) | Añadir `categoria` a las 4 noticias publicadas |
| `components/data/NoticiaCard.tsx` | Modificar | Añadir badge de categoría |
| `components/data/FiltroCategoriaChips.tsx` | Crear | Chips Todos / Mercado / Profesional con query param |
| `app/noticias/page.tsx` | Modificar | Leer `searchParams.categoria`, filtrar noticias, añadir `FiltroCategoriaChips` |

---

## Task 1: Tipos TypeScript

**Files:**
- Modify: `types/noticias.ts`

- [ ] **Step 1: Añadir `NoticiaCategoria` y el campo `categoria` a `NoticiaMeta`**

Reemplaza el contenido de `types/noticias.ts`:

```ts
export interface NoticiaFuente {
  nombre: string
  url: string
  fechaPublicacion: string
}

export type NoticiaCategoria = 'mercado' | 'profesional'

export interface NoticiaMeta {
  slug: string
  title: string
  fecha: string
  resumen: string
  fuente: NoticiaFuente
  distritos: string[]
  barrios: string[]
  tags: string[]
  categoria: NoticiaCategoria
}

export interface Noticia {
  meta: NoticiaMeta
  content: string
}
```

- [ ] **Step 2: Commit**

```bash
git add types/noticias.ts
git commit -m "feat: add NoticiaCategoria type and categoria field to NoticiaMeta"
```

---

## Task 2: Validación de `categoria`

**Files:**
- Modify: `scripts/validate-noticias.mjs`
- Modify: `__tests__/scripts/noticias-publish.test.mjs`

- [ ] **Step 1: Escribir el test que falla (categoria requerida y con valor válido)**

En `__tests__/scripts/noticias-publish.test.mjs`, localiza el bloque `describe('publishNoticia', ...)` y añade dos tests al final. Usa cuerpos explícitos (no derivados de `validBody`) para que no rompan cuando `validBody` se actualice en Step 4:

```js
const BASE_FIELDS = `title: "Una noticia"
fecha: "2026-05-20"
resumen: "Resumen."
fuente:
  nombre: "INE"
  url: "https://ine.es/x"
  fechaPublicacion: "2026-05-19"
distritos: ["salamanca"]
barrios: []
tags: ["precios"]`

it('rejects missing categoria', () => {
  writeInbox('no-cat', `---\n${BASE_FIELDS}\n---\n\nContenido.\n`)
  const res = publishNoticia('no-cat', { contentDir: tmp, distritosValidos, barriosValidos })
  expect(res.ok).toBe(false)
  expect(res.errors.some((e) => e.includes('categoria'))).toBe(true)
})

it('rejects invalid categoria value', () => {
  writeInbox('bad-cat', `---\n${BASE_FIELDS}\ncategoria: "otra"\n---\n\nContenido.\n`)
  const res = publishNoticia('bad-cat', { contentDir: tmp, distritosValidos, barriosValidos })
  expect(res.ok).toBe(false)
  expect(res.errors.some((e) => e.includes('categoria'))).toBe(true)
})
```

- [ ] **Step 2: Ejecutar para verificar que fallan**

```bash
npm test -- --reporter=verbose __tests__/scripts/noticias-publish.test.mjs
```

Resultado esperado: los dos tests nuevos en FAIL, los existentes en PASS (aún, porque `validBody` no tiene `categoria` todavía).

- [ ] **Step 3: Añadir validación de `categoria` en `validate-noticias.mjs`**

Justo antes de `const distritos = ...`, añade:

```js
const VALID_CATEGORIAS = new Set(['mercado', 'profesional'])

// dentro de validateNoticia, antes del bloque de distritos:
if (!fm.categoria || !VALID_CATEGORIAS.has(fm.categoria)) {
  errors.push(`${file}: 'categoria' must be "mercado" or "profesional", got: ${fm.categoria ?? '(missing)'}`)
}
```

El bloque completo donde insertar (después de las validaciones de `fuente` y antes del bloque de distritos):

```js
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
```

- [ ] **Step 4: Actualizar `validBody` en el test para incluir `categoria`**

En `__tests__/scripts/noticias-publish.test.mjs`, modifica `validBody`:

```js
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
categoria: "mercado"
---

Contenido.
`
```

- [ ] **Step 5: Ejecutar los tests y verificar que todos pasan**

```bash
npm test -- --reporter=verbose __tests__/scripts/noticias-publish.test.mjs
```

Resultado esperado: 6 tests en PASS (4 originales + 2 nuevos).

- [ ] **Step 6: Commit**

```bash
git add scripts/validate-noticias.mjs __tests__/scripts/noticias-publish.test.mjs
git commit -m "feat: validate categoria field in noticias (mercado|profesional)"
```

---

## Task 3: Helpers en `lib/noticias.ts`

**Files:**
- Modify: `lib/noticias.ts`

- [ ] **Step 1: Leer `categoria` en `readAll` y añadir los dos helpers**

Sustituye `lib/noticias.ts` completo:

```ts
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { NoticiaMeta, Noticia, NoticiaCategoria } from '@/types/noticias'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'noticias')

function readAll(): NoticiaMeta[] {
  if (!fs.existsSync(CONTENT_DIR)) return []
  const files = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.mdx'))
    .map((e) => e.name)

  return files
    .map((filename) => {
      const slug = filename.replace(/\.mdx$/, '')
      const raw = fs.readFileSync(path.join(CONTENT_DIR, filename), 'utf-8')
      const { data } = matter(raw)
      return {
        slug,
        title: data.title,
        fecha: data.fecha,
        resumen: data.resumen,
        fuente: data.fuente,
        distritos: data.distritos ?? [],
        barrios: data.barrios ?? [],
        tags: data.tags ?? [],
        categoria: data.categoria ?? 'profesional',
      } as NoticiaMeta
    })
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
}

export function getNoticias(): NoticiaMeta[] {
  return readAll()
}

export function getNoticiaBySlug(slug: string): Noticia | null {
  const file = path.join(CONTENT_DIR, `${slug}.mdx`)
  if (!fs.existsSync(file)) return null
  const raw = fs.readFileSync(file, 'utf-8')
  const { data, content } = matter(raw)
  const meta: NoticiaMeta = {
    slug,
    title: data.title,
    fecha: data.fecha,
    resumen: data.resumen,
    fuente: data.fuente,
    distritos: data.distritos ?? [],
    barrios: data.barrios ?? [],
    tags: data.tags ?? [],
    categoria: data.categoria ?? 'profesional',
  }
  return { meta, content }
}

export function getNoticiasByDistrito(slug: string, limit?: number): NoticiaMeta[] {
  const filtered = readAll().filter((n) => n.distritos.includes(slug))
  return limit === undefined ? filtered : filtered.slice(0, limit)
}

export function getNoticiasByBarrio(slug: string, limit?: number): NoticiaMeta[] {
  const filtered = readAll().filter((n) => n.barrios.includes(slug))
  return limit === undefined ? filtered : filtered.slice(0, limit)
}

export function getNoticiasByTag(tag: string): NoticiaMeta[] {
  return readAll().filter((n) => n.tags.includes(tag))
}

export function getNoticiasByCategoria(cat: NoticiaCategoria, limit?: number): NoticiaMeta[] {
  const filtered = readAll().filter((n) => n.categoria === cat)
  return limit === undefined ? filtered : filtered.slice(0, limit)
}

export function getTagsUnicos(): string[] {
  const set = new Set<string>()
  for (const n of readAll()) for (const t of n.tags) set.add(t)
  return [...set].sort()
}

export function getCategoriasUnicas(): NoticiaCategoria[] {
  const set = new Set<NoticiaCategoria>()
  for (const n of readAll()) set.add(n.categoria)
  return [...set].sort()
}
```

- [ ] **Step 2: Verificar que compila sin errores TypeScript**

```bash
npx tsc --noEmit
```

Resultado esperado: 0 errores relacionados con noticias (puede haber errores pre-existentes de `precioMedio | null` — ignóralos si estaban antes).

- [ ] **Step 3: Commit**

```bash
git add lib/noticias.ts
git commit -m "feat: add getNoticiasByCategoria and getCategoriasUnicas helpers"
```

---

## Task 4: Ingest — prompt y writer

**Files:**
- Modify: `scripts/noticias-ingest.mjs`

- [ ] **Step 1: Actualizar `buildSystemPrompt` para pedir `categoria` en el JSON**

Localiza la función `buildSystemPrompt` (línea ~83). Reemplaza la línea que empieza por `Devuelve un JSON con:` por:

```js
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
```

- [ ] **Step 2: Actualizar `writeCandidateFromDraft` para escribir `categoria` en frontmatter**

Localiza la función `writeCandidateFromDraft` (~línea 121). Reemplaza la construcción de `fm` y `yaml`:

```js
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
```

- [ ] **Step 3: Ejecutar los tests de ingest para verificar que no se rompen**

```bash
npm test -- --reporter=verbose __tests__/scripts/noticias-ingest.test.mjs
```

Resultado esperado: todos en PASS (los tests de ingest cubren `slugify`, `parseRssXml`, `filterCandidates` — no cubren `writeCandidateFromDraft`).

- [ ] **Step 4: Commit**

```bash
git add scripts/noticias-ingest.mjs
git commit -m "feat: add categoria to noticias ingest prompt and frontmatter writer"
```

---

## Task 5: Script de backfill

**Files:**
- Create: `scripts/backfill-categoria.mjs`

- [ ] **Step 1: Crear el script**

```js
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
      // matter.stringify: content is the body after frontmatter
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
```

- [ ] **Step 2: Ejecutar dry-run para verificar clasificaciones**

```bash
node scripts/backfill-categoria.mjs
```

Resultado esperado: imprime cada `.mdx` con su categoría propuesta sin modificar archivos.

- [ ] **Step 3: Ejecutar con `--write`**

```bash
node scripts/backfill-categoria.mjs --write
```

Resultado esperado: imprime `WRITE  <archivo> → mercado|profesional` para cada uno.

- [ ] **Step 4: Verificar que el validador no da errores**

```bash
node scripts/validate-noticias.mjs
```

Resultado esperado: `OK — 4 file(s) validated.`

- [ ] **Step 5: Commit**

```bash
git add scripts/backfill-categoria.mjs content/noticias/*.mdx
git commit -m "feat: add backfill-categoria script and classify existing noticias"
```

---

## Task 6: Badge de categoría en `NoticiaCard`

**Files:**
- Modify: `components/data/NoticiaCard.tsx`

- [ ] **Step 1: Añadir badge junto al `FuenteBadge`**

Reemplaza el bloque `<div className="flex items-center justify-between gap-2 mb-3">`:

```tsx
<div className="flex items-center justify-between gap-2 mb-3">
  <time className="text-xs text-slate-400 tabular-nums" dateTime={noticia.fecha}>
    {fecha}
  </time>
  <div className="flex items-center gap-2">
    <span
      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
        noticia.categoria === 'mercado'
          ? 'bg-indigo-50 text-indigo-700'
          : 'bg-slate-100 text-slate-500'
      }`}
    >
      {noticia.categoria === 'mercado' ? 'Mercado' : 'Profesional'}
    </span>
    <FuenteBadge nombre={noticia.fuente.nombre} url={noticia.fuente.url} />
  </div>
</div>
```

- [ ] **Step 2: Verificar compilación**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/data/NoticiaCard.tsx
git commit -m "feat: add categoria badge to NoticiaCard"
```

---

## Task 7: Componente `FiltroCategoriaChips`

**Files:**
- Create: `components/data/FiltroCategoriaChips.tsx`

- [ ] **Step 1: Crear el componente**

```tsx
import Link from 'next/link'

interface FiltroCategoriaChipsProps {
  selected?: string
}

const CATEGORIAS = [
  { value: 'mercado', label: 'Mercado' },
  { value: 'profesional', label: 'Profesional' },
] as const

export function FiltroCategoriaChips({ selected }: FiltroCategoriaChipsProps) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-xs text-slate-400 shrink-0">Categoría:</span>
      <Link
        href="/noticias"
        className={`shrink-0 px-3 py-1 text-xs rounded-full font-medium border transition-colors ${
          !selected
            ? 'bg-indigo-600 text-white border-indigo-600'
            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
        }`}
      >
        Todas
      </Link>
      {CATEGORIAS.map((c) => (
        <Link
          key={c.value}
          href={`/noticias?categoria=${c.value}`}
          className={`shrink-0 px-3 py-1 text-xs rounded-full font-medium border transition-colors ${
            selected === c.value
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
          }`}
        >
          {c.label}
        </Link>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/data/FiltroCategoriaChips.tsx
git commit -m "feat: add FiltroCategoriaChips component with query param filter"
```

---

## Task 8: Integrar filtro en `/noticias`

**Files:**
- Modify: `app/noticias/page.tsx`

- [ ] **Step 1: Actualizar la página para leer `searchParams` y filtrar**

En Next.js 16, `searchParams` es una Promise (igual que `params` en las páginas de distrito). Reemplaza `app/noticias/page.tsx` completo:

```tsx
import type { Metadata } from 'next'
import { getNoticias, getNoticiasByCategoria } from '@/lib/noticias'
import type { NoticiaCategoria } from '@/types/noticias'
import { NoticiaCard } from '@/components/data/NoticiaCard'
import { FiltroDistritoChips } from '@/components/data/FiltroDistritoChips'
import { FiltroCategoriaChips } from '@/components/data/FiltroCategoriaChips'

export const metadata: Metadata = {
  title: 'Noticias',
  description: 'Actualidad del mercado inmobiliario de Madrid: precios, normativa y movimientos por distrito.',
}

interface Props {
  searchParams: Promise<{ categoria?: string }>
}

const VALID_CATEGORIAS: Set<string> = new Set(['mercado', 'profesional'])

export default async function NoticiasPage({ searchParams }: Props) {
  const { categoria } = await searchParams
  const categoriaFiltro =
    categoria && VALID_CATEGORIAS.has(categoria) ? (categoria as NoticiaCategoria) : undefined

  const noticias = categoriaFiltro
    ? getNoticiasByCategoria(categoriaFiltro)
    : getNoticias()

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-black text-slate-900 mb-2">Noticias</h1>
        <p className="text-slate-500">
          Actualidad del mercado inmobiliario de Madrid, cruzada con los datos del radar.
        </p>
      </header>

      <FiltroDistritoChips />
      <FiltroCategoriaChips selected={categoriaFiltro} />

      {noticias.length === 0 ? (
        <p className="text-slate-400">No hay noticias para este filtro.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {noticias.map((n) => (
            <NoticiaCard key={n.slug} noticia={n} />
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Verificar compilación**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add app/noticias/page.tsx
git commit -m "feat: add categoria filter to /noticias page with query param"
```

---

## Task 9: Verificación final

- [ ] **Step 1: Ejecutar todos los tests**

```bash
npm test
```

Resultado esperado: todos los tests en PASS (mínimo 108 — los 104 + 4 del backfill de categoría, más 2 de validate). El número exacto depende de tests pre-existentes.

- [ ] **Step 2: Validar noticias publicadas**

```bash
node scripts/validate-noticias.mjs
```

Resultado esperado: `OK — 4 file(s) validated.`

- [ ] **Step 3: Arrancar dev server y verificar manualmente**

```bash
npm run dev
```

Verificar en browser:
- `/noticias` → badge de categoría visible en cada card
- `/noticias?categoria=mercado` → solo noticias mercado, chip "Mercado" activo (índigo)
- `/noticias?categoria=profesional` → solo noticias profesional, chip "Profesional" activo
- `/noticias` → chip "Todas" activo, todas las noticias visibles
- `/noticias/distrito/salamanca` → sin cambios (UltimasNoticias inalterado)

- [ ] **Step 4: Commit final si hay correcciones menores**

```bash
git add -p
git commit -m "fix: adjust categoria filter UI after manual verification"
```
