# /noticias Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `/noticias` section end-to-end: routes, components, MDX content layer, cross-linking with existing districts/barrios, and a semi-automated ingest+publish pipeline from RSS/HTML sources with Claude-API-drafted markdown candidates.

**Architecture:** SSG MDX pieces under `content/noticias/`. Server-only data layer in `lib/noticias.ts` (mirror of `lib/mdx.ts`). Three new routes (`/noticias`, `/noticias/[slug]`, `/noticias/distrito/[slug]`). Existing `/distritos/[slug]` and `/barrios/[slug]` get the placeholder noticias sidebar replaced with real data. Ingest = local Node script that polls RSS/HTML, filters by Madrid keywords, calls Claude Haiku 4.5 to draft, and writes git-ignored `.md` candidates to `content/noticias/_inbox/`. Publish = local Node script that validates frontmatter and renames `_inbox/X.md → content/noticias/X.mdx`.

**Tech Stack:** Next.js 16 App Router · React 19 · TypeScript · Tailwind 4 · MDX (`gray-matter`, `next-mdx-remote/rsc`) · vitest · `@anthropic-ai/sdk` (Haiku 4.5 with prompt caching) · Node fetch + `xml2js` for RSS.

**Spec:** `docs/superpowers/specs/2026-05-20-noticias-pipeline-design.md`

**Phases:**
- **A. Foundation** — types, seed MDX, data layer, validation script
- **B. Read UI** — listing, detail, distrito filter, embed in distrito/barrio pages, header nav
- **C. Pipelines** — publish CLI, ingest skeleton, Claude integration, final wiring

After Phase B the section already works with hand-curated MDX. Phase C automates the input.

---

## Phase A — Foundation

### Task A1: Types and seed MDX

**Files:**
- Create: `types/noticias.ts`
- Create: `content/noticias/2026-05-19-ine-ipv-q1-2026.mdx`
- Create: `content/noticias/_inbox/.gitkeep`

- [ ] **Step 1: Create the type file**

Write `types/noticias.ts`:

```ts
export interface NoticiaFuente {
  nombre: string
  url: string
  fechaPublicacion: string
}

export interface NoticiaMeta {
  slug: string
  title: string
  fecha: string
  resumen: string
  fuente: NoticiaFuente
  distritos: string[]
  barrios: string[]
  tags: string[]
}

export interface Noticia {
  meta: NoticiaMeta
  content: string
}
```

- [ ] **Step 2: Create the seed MDX so the read side has something to render**

Write `content/noticias/2026-05-19-ine-ipv-q1-2026.mdx`:

```mdx
---
title: "El INE confirma una subida del 5,1% del IPV en Madrid en el Q1 2026"
fecha: "2026-05-19"
resumen: "El Índice de Precios de Vivienda del INE sitúa Madrid como la tercera CCAA con mayor variación interanual. Salamanca y Chamberí lideran el alza."
fuente:
  nombre: "INE"
  url: "https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736152838"
  fechaPublicacion: "2026-05-18"
distritos: ["salamanca", "chamberi"]
barrios: []
tags: ["precios", "ipv", "datos-oficiales"]
---

El Instituto Nacional de Estadística ha publicado los datos del Índice de Precios de Vivienda (IPV) correspondientes al primer trimestre de 2026. La Comunidad de Madrid registra una variación interanual del **5,1%**, situándose como la tercera comunidad autónoma con mayor incremento del año.

Dentro de la capital, los distritos del centro mantienen la dinámica alcista observada en 2025. **Salamanca** y **Chamberí** vuelven a encabezar el ranking de subidas, mientras que los precios en Vicálvaro y Villaverde se estabilizan tras varios trimestres de crecimiento intenso.

El INE atribuye la evolución a la combinación de demanda sostenida, escasez de obra nueva y un tipo de interés que ya no actúa como freno. Para los próximos trimestres, los analistas esperan una desaceleración moderada del ritmo de crecimiento.
```

- [ ] **Step 3: Create the empty inbox folder so git tracks it**

Write `content/noticias/_inbox/.gitkeep` (empty file).

- [ ] **Step 4: Commit**

```bash
git add types/noticias.ts content/noticias/
git commit -m "feat: add noticias types and seed MDX"
```

---

### Task A2: Data layer `lib/noticias.ts`

**Files:**
- Create: `lib/noticias.ts`
- Create: `__tests__/lib/noticias.test.ts`

Mirror of `lib/mdx.ts`. Server-only (uses `fs`).

- [ ] **Step 1: Write the failing test**

Write `__tests__/lib/noticias.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import {
  getNoticias,
  getNoticiaBySlug,
  getNoticiasByDistrito,
  getNoticiasByBarrio,
  getNoticiasByTag,
  getTagsUnicos,
} from '../../lib/noticias'

describe('getNoticias', () => {
  it('returns the seed noticia with slug derived from filename', () => {
    const noticias = getNoticias()
    expect(noticias.length).toBeGreaterThanOrEqual(1)
    const seed = noticias.find((n) => n.slug === '2026-05-19-ine-ipv-q1-2026')
    expect(seed).toBeDefined()
    expect(seed?.fuente.nombre).toBe('INE')
    expect(seed?.distritos).toEqual(['salamanca', 'chamberi'])
  })

  it('returns noticias sorted by fecha desc', () => {
    const noticias = getNoticias()
    for (let i = 1; i < noticias.length; i++) {
      expect(new Date(noticias[i - 1].fecha).getTime()).toBeGreaterThanOrEqual(
        new Date(noticias[i].fecha).getTime()
      )
    }
  })
})

describe('getNoticiaBySlug', () => {
  it('returns null for an unknown slug', () => {
    expect(getNoticiaBySlug('does-not-exist')).toBeNull()
  })

  it('returns meta + content for an existing slug', () => {
    const res = getNoticiaBySlug('2026-05-19-ine-ipv-q1-2026')
    expect(res).not.toBeNull()
    expect(res!.meta.title).toContain('INE')
    expect(res!.content.length).toBeGreaterThan(0)
  })
})

describe('getNoticiasByDistrito', () => {
  it('returns noticias that tag the given distrito slug', () => {
    const res = getNoticiasByDistrito('salamanca')
    expect(res.length).toBeGreaterThanOrEqual(1)
    expect(res.every((n) => n.distritos.includes('salamanca'))).toBe(true)
  })

  it('respects limit', () => {
    const res = getNoticiasByDistrito('salamanca', 0)
    expect(res.length).toBe(0)
  })

  it('returns empty array for a distrito with no noticias', () => {
    expect(getNoticiasByDistrito('vicalvaro')).toEqual([])
  })
})

describe('getNoticiasByBarrio', () => {
  it('returns empty array when no noticia tags the barrio', () => {
    expect(getNoticiasByBarrio('recoletos')).toEqual([])
  })
})

describe('getNoticiasByTag', () => {
  it('matches tag membership', () => {
    const res = getNoticiasByTag('precios')
    expect(res.length).toBeGreaterThanOrEqual(1)
  })
})

describe('getTagsUnicos', () => {
  it('returns unique tags across all noticias, sorted', () => {
    const tags = getTagsUnicos()
    expect(tags).toContain('precios')
    expect(new Set(tags).size).toBe(tags.length)
    expect([...tags].sort()).toEqual(tags)
  })
})
```

- [ ] **Step 2: Run the test to confirm it fails**

Run: `npm test -- __tests__/lib/noticias.test.ts`
Expected: FAIL with "Cannot find module '../../lib/noticias'".

- [ ] **Step 3: Write `lib/noticias.ts`**

```ts
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { NoticiaMeta, Noticia } from '@/types/noticias'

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

export function getTagsUnicos(): string[] {
  const set = new Set<string>()
  for (const n of readAll()) for (const t of n.tags) set.add(t)
  return [...set].sort()
}
```

- [ ] **Step 4: Run the test to confirm it passes**

Run: `npm test -- __tests__/lib/noticias.test.ts`
Expected: PASS (all six describe blocks).

- [ ] **Step 5: Commit**

```bash
git add lib/noticias.ts __tests__/lib/noticias.test.ts
git commit -m "feat: add lib/noticias data layer with tests"
```

---

### Task A3: Validation script `scripts/validate-noticias.mjs`

Validates every `.mdx` in `content/noticias/` and the loose `.md` files in `_inbox/`.

**Files:**
- Create: `scripts/validate-noticias.mjs`
- Create: `__tests__/scripts/validate-noticias.test.mjs`
- Create: `__tests__/scripts/fixtures/noticias/` (fixture folder used by the test)
- Modify: `package.json` — add `"validate:noticias"` script

- [ ] **Step 1: Write the failing test**

Write `__tests__/scripts/validate-noticias.test.mjs`:

```js
import { describe, it, expect } from 'vitest'
import { validateNoticia } from '../../scripts/validate-noticias.mjs'

const distritosValidos = new Set(['salamanca', 'chamberi', 'centro'])
const barriosValidos = new Set(['recoletos', 'almagro'])

const validFrontmatter = {
  title: 'Ejemplo',
  fecha: '2026-05-19',
  resumen: 'Resumen breve.',
  fuente: {
    nombre: 'INE',
    url: 'https://ine.es/x',
    fechaPublicacion: '2026-05-18',
  },
  distritos: ['salamanca'],
  barrios: [],
  tags: ['precios'],
}

describe('validateNoticia', () => {
  it('returns no errors for a valid frontmatter', () => {
    const errors = validateNoticia(
      'ok.mdx',
      validFrontmatter,
      distritosValidos,
      barriosValidos
    )
    expect(errors).toEqual([])
  })

  it('flags missing required fields', () => {
    const errors = validateNoticia('bad.mdx', { ...validFrontmatter, title: undefined }, distritosValidos, barriosValidos)
    expect(errors.some((e) => e.includes('title'))).toBe(true)
  })

  it('flags an invalid fecha', () => {
    const errors = validateNoticia('bad.mdx', { ...validFrontmatter, fecha: 'no-fecha' }, distritosValidos, barriosValidos)
    expect(errors.some((e) => e.toLowerCase().includes('fecha'))).toBe(true)
  })

  it('flags unknown distrito slugs', () => {
    const errors = validateNoticia(
      'bad.mdx',
      { ...validFrontmatter, distritos: ['salamanca', 'inventado'] },
      distritosValidos,
      barriosValidos
    )
    expect(errors.some((e) => e.includes('inventado'))).toBe(true)
  })

  it('flags unknown barrio slugs', () => {
    const errors = validateNoticia(
      'bad.mdx',
      { ...validFrontmatter, barrios: ['otro-barrio'] },
      distritosValidos,
      barriosValidos
    )
    expect(errors.some((e) => e.includes('otro-barrio'))).toBe(true)
  })

  it('flags a fuente.url without http(s) scheme', () => {
    const errors = validateNoticia(
      'bad.mdx',
      { ...validFrontmatter, fuente: { ...validFrontmatter.fuente, url: 'ftp://x' } },
      distritosValidos,
      barriosValidos
    )
    expect(errors.some((e) => e.toLowerCase().includes('url'))).toBe(true)
  })
})
```

- [ ] **Step 2: Run the test to confirm it fails**

Run: `npm test -- __tests__/scripts/validate-noticias.test.mjs`
Expected: FAIL (module not found).

- [ ] **Step 3: Write `scripts/validate-noticias.mjs`**

```js
#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const REQUIRED_FIELDS = ['title', 'fecha', 'resumen', 'fuente']
const REQUIRED_FUENTE_FIELDS = ['nombre', 'url', 'fechaPublicacion']
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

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

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}
```

- [ ] **Step 4: Run the test to confirm it passes**

Run: `npm test -- __tests__/scripts/validate-noticias.test.mjs`
Expected: PASS.

- [ ] **Step 5: Add the npm script**

In `package.json`, add to `"scripts"`:

```json
"validate:noticias": "node scripts/validate-noticias.mjs"
```

- [ ] **Step 6: Run validation against the seed MDX to confirm it passes**

Run: `npm run validate:noticias`
Expected: `OK — 1 file(s) validated.`

- [ ] **Step 7: Commit**

```bash
git add scripts/validate-noticias.mjs __tests__/scripts/validate-noticias.test.mjs package.json
git commit -m "feat: add validate-noticias script with tests"
```

---

## Phase B — Read UI

### Task B1: `FuenteBadge` and `NoticiaCard`

**Files:**
- Create: `components/data/FuenteBadge.tsx`
- Create: `components/data/NoticiaCard.tsx`

- [ ] **Step 1: Create `FuenteBadge.tsx`**

```tsx
import { ExternalLink } from 'lucide-react'

interface FuenteBadgeProps {
  nombre: string
  url: string
}

export function FuenteBadge({ nombre, url }: FuenteBadgeProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="nofollow noopener"
      className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full border border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-700 transition-colors"
    >
      {nombre}
      <ExternalLink className="w-3 h-3" />
    </a>
  )
}
```

- [ ] **Step 2: Create `NoticiaCard.tsx`**

```tsx
import Link from 'next/link'
import type { NoticiaMeta } from '@/types/noticias'
import { FuenteBadge } from './FuenteBadge'

interface NoticiaCardProps {
  noticia: NoticiaMeta
}

export function NoticiaCard({ noticia }: NoticiaCardProps) {
  const fecha = new Date(noticia.fecha).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <article className="block border border-slate-200 rounded-xl p-5 hover:border-emerald-300 hover:shadow-sm transition-all bg-white">
      <div className="flex items-center justify-between gap-2 mb-3">
        <time className="text-xs text-slate-400 tabular-nums" dateTime={noticia.fecha}>
          {fecha}
        </time>
        <FuenteBadge nombre={noticia.fuente.nombre} url={noticia.fuente.url} />
      </div>
      <Link
        href={`/noticias/${noticia.slug}`}
        className="block group"
      >
        <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors mb-2 leading-snug">
          {noticia.title}
        </h3>
        <p className="text-sm text-slate-500 line-clamp-2 mb-3">{noticia.resumen}</p>
      </Link>
      {noticia.distritos.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {noticia.distritos.map((slug) => (
            <Link
              key={slug}
              href={`/noticias/distrito/${slug}`}
              className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium hover:bg-emerald-100"
            >
              {slug.replace(/-/g, ' ')}
            </Link>
          ))}
        </div>
      )}
    </article>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/data/FuenteBadge.tsx components/data/NoticiaCard.tsx
git commit -m "feat: add FuenteBadge and NoticiaCard components"
```

---

### Task B2: `/noticias` listing page

**Files:**
- Create: `app/noticias/page.tsx`

- [ ] **Step 1: Write the page**

```tsx
import type { Metadata } from 'next'
import { getNoticias } from '@/lib/noticias'
import { NoticiaCard } from '@/components/data/NoticiaCard'

export const metadata: Metadata = {
  title: 'Noticias',
  description: 'Actualidad del mercado inmobiliario de Madrid: precios, normativa y movimientos por distrito.',
}

export default function NoticiasPage() {
  const noticias = getNoticias()

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <header className="mb-10">
        <h1 className="text-3xl font-black text-slate-900 mb-2">Noticias</h1>
        <p className="text-slate-500">
          Actualidad del mercado inmobiliario de Madrid, cruzada con los datos del radar.
        </p>
      </header>

      {noticias.length === 0 ? (
        <p className="text-slate-400">No hay noticias publicadas todavía.</p>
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

- [ ] **Step 2: Run the dev server and verify**

Run: `npm run dev`
Visit: `http://localhost:3000/noticias`
Expected: page renders with the seed noticia card, fecha "19 de mayo de 2026", `INE` badge, distrito chips for `salamanca` and `chamberi`.

- [ ] **Step 3: Commit**

```bash
git add app/noticias/page.tsx
git commit -m "feat: add /noticias listing page"
```

---

### Task B3: `NoticiaArticle` component + `/noticias/[slug]` page

**Files:**
- Create: `components/data/NoticiaArticle.tsx`
- Create: `app/noticias/[slug]/page.tsx`

- [ ] **Step 1: Create `NoticiaArticle.tsx`**

```tsx
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import type { Noticia } from '@/types/noticias'
import { FuenteBadge } from './FuenteBadge'
import { DistritosAfectados } from './DistritosAfectados'

interface NoticiaArticleProps {
  noticia: Noticia
}

export function NoticiaArticle({ noticia }: NoticiaArticleProps) {
  const { meta, content } = noticia
  const fecha = new Date(meta.fecha).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <nav className="text-xs text-slate-400 mb-6">
        <Link href="/noticias" className="hover:text-emerald-600">Noticias</Link>
      </nav>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <time className="text-sm text-slate-400 tabular-nums" dateTime={meta.fecha}>
          {fecha}
        </time>
        <FuenteBadge nombre={meta.fuente.nombre} url={meta.fuente.url} />
      </div>

      <h1 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight mb-4">
        {meta.title}
      </h1>

      <p className="text-lg text-slate-600 leading-relaxed mb-8 pb-8 border-b border-slate-200">
        {meta.resumen}
      </p>

      <article className="prose prose-slate prose-emerald max-w-none">
        <MDXRemote source={content} />
      </article>

      {(meta.distritos.length > 0 || meta.barrios.length > 0) && (
        <div className="mt-10 pt-8 border-t border-slate-200">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
            Zonas mencionadas
          </h2>
          <DistritosAfectados distritos={meta.distritos} barrios={meta.barrios} />
        </div>
      )}

      {meta.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-1.5">
          {meta.tags.map((tag) => (
            <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
```

(`DistritosAfectados` is created in the next task — this file will fail to compile until Task B4 lands, which is fine because we commit together.)

- [ ] **Step 2: Create `app/noticias/[slug]/page.tsx`**

```tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getNoticias, getNoticiaBySlug } from '@/lib/noticias'
import { NoticiaArticle } from '@/components/data/NoticiaArticle'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getNoticias().map((n) => ({ slug: n.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const noticia = getNoticiaBySlug(slug)
  if (!noticia) return {}
  return {
    title: noticia.meta.title,
    description: noticia.meta.resumen,
    openGraph: {
      type: 'article',
      publishedTime: noticia.meta.fecha,
      tags: noticia.meta.tags,
    },
    keywords: [...noticia.meta.tags, ...noticia.meta.distritos],
  }
}

export default async function NoticiaPage({ params }: Props) {
  const { slug } = await params
  const noticia = getNoticiaBySlug(slug)
  if (!noticia) notFound()
  return <NoticiaArticle noticia={noticia} />
}
```

- [ ] **Step 3: Defer browser verification**

Page won't compile cleanly until `DistritosAfectados` lands in B4. Commit Task B3 + B4 together at the end of B4.

---

### Task B4: `DistritosAfectados` component

Renders mini-cards with current data for each tagged distrito/barrio.

**Files:**
- Create: `components/data/DistritosAfectados.tsx`

- [ ] **Step 1: Inspect existing `lib/data.ts` to confirm exported function names**

Open `lib/data.ts` and confirm the helpers exist: `getDistritoBySlug`, `getBarrioBySlug`. Confirm `Distrito` and `Barrio` types (in `types/index.ts`) allow `precioMedio: number | null` and `variacionAnual: number | null`. The component must handle null.

- [ ] **Step 2: Create `DistritosAfectados.tsx`**

```tsx
import Link from 'next/link'
import { getDistritoBySlug, getBarrioBySlug } from '@/lib/data'

interface DistritosAfectadosProps {
  distritos: string[]
  barrios?: string[]
}

function formatVar(v: number | null): { text: string; cls: string } {
  if (v == null) return { text: '—', cls: 'text-slate-400' }
  const positiva = v >= 0
  return {
    text: `${positiva ? '+' : ''}${v.toFixed(1)}%`,
    cls: positiva ? 'text-emerald-600' : 'text-rose-500',
  }
}

function formatPrecio(p: number | null): string {
  return p == null ? '—' : `${p.toLocaleString('es-ES')} €/m²`
}

export function DistritosAfectados({ distritos, barrios = [] }: DistritosAfectadosProps) {
  const items: Array<{
    slug: string
    nombre: string
    precioMedio: number | null
    variacionAnual: number | null
    href: string
    tipo: 'distrito' | 'barrio'
  }> = []

  for (const slug of distritos) {
    const d = getDistritoBySlug(slug)
    if (d) {
      items.push({
        slug,
        nombre: d.nombre,
        precioMedio: d.precioMedio,
        variacionAnual: d.variacionAnual,
        href: `/distritos/${slug}`,
        tipo: 'distrito',
      })
    }
  }
  for (const slug of barrios) {
    const b = getBarrioBySlug(slug)
    if (b) {
      items.push({
        slug,
        nombre: b.nombre,
        precioMedio: b.precioMedio,
        variacionAnual: b.variacionAnual,
        href: `/barrios/${slug}`,
        tipo: 'barrio',
      })
    }
  }

  if (items.length === 0) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {items.map((it) => {
        const v = formatVar(it.variacionAnual)
        return (
          <Link
            key={`${it.tipo}-${it.slug}`}
            href={it.href}
            className="border border-slate-200 rounded-xl p-4 hover:border-emerald-300 hover:shadow-sm transition-all group bg-white"
          >
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
              {it.tipo}
            </p>
            <p className="font-semibold text-slate-900 group-hover:text-emerald-700">
              {it.nombre}
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-base font-bold tabular-nums text-slate-900">
                {formatPrecio(it.precioMedio)}
              </span>
              <span className={`text-xs font-semibold tabular-nums ${v.cls}`}>
                {v.text}
              </span>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 3: Run the dev server and verify the detail page**

Run: `npm run dev`
Visit: `http://localhost:3000/noticias/2026-05-19-ine-ipv-q1-2026`
Expected: detail renders with header (fecha + INE badge), body, and below the divider, two mini-cards (Salamanca and Chamberí) with their current `precioMedio` and `variacionAnual` from `distritos.json`.

- [ ] **Step 4: Commit Tasks B3 and B4 together**

```bash
git add components/data/NoticiaArticle.tsx components/data/DistritosAfectados.tsx app/noticias/[slug]
git commit -m "feat: add noticia detail page with DistritosAfectados widget"
```

---

### Task B5: `FiltroDistritoChips` + `/noticias/distrito/[slug]`

**Files:**
- Create: `components/data/FiltroDistritoChips.tsx`
- Create: `app/noticias/distrito/[slug]/page.tsx`

- [ ] **Step 1: Create `FiltroDistritoChips.tsx`**

```tsx
import Link from 'next/link'
import { getDistritos } from '@/lib/data'

interface FiltroDistritoChipsProps {
  selected?: string
}

export function FiltroDistritoChips({ selected }: FiltroDistritoChipsProps) {
  const distritos = getDistritos()

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 mb-6 [scrollbar-width:thin]">
      <Link
        href="/noticias"
        className={`shrink-0 px-3 py-1 text-xs rounded-full font-medium border transition-colors ${
          !selected
            ? 'bg-emerald-600 text-white border-emerald-600'
            : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
        }`}
      >
        Todos
      </Link>
      {distritos.map((d) => (
        <Link
          key={d.slug}
          href={`/noticias/distrito/${d.slug}`}
          className={`shrink-0 px-3 py-1 text-xs rounded-full font-medium border transition-colors ${
            selected === d.slug
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
          }`}
        >
          {d.nombre}
        </Link>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Create `app/noticias/distrito/[slug]/page.tsx`**

```tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDistritos, getDistritoBySlug } from '@/lib/data'
import { getNoticiasByDistrito } from '@/lib/noticias'
import { NoticiaCard } from '@/components/data/NoticiaCard'
import { FiltroDistritoChips } from '@/components/data/FiltroDistritoChips'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getDistritos().map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const d = getDistritoBySlug(slug)
  if (!d) return {}
  return {
    title: `Noticias de ${d.nombre}`,
    description: `Actualidad inmobiliaria del distrito de ${d.nombre} en Madrid.`,
  }
}

export default async function NoticiasPorDistritoPage({ params }: Props) {
  const { slug } = await params
  const distrito = getDistritoBySlug(slug)
  if (!distrito) notFound()
  const noticias = getNoticiasByDistrito(slug)

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-black text-slate-900 mb-2">
          Noticias · {distrito.nombre}
        </h1>
        <p className="text-slate-500">
          Actualidad inmobiliaria que afecta a {distrito.nombre}.
        </p>
      </header>

      <FiltroDistritoChips selected={slug} />

      {noticias.length === 0 ? (
        <p className="text-slate-400">Aún no hay noticias para este distrito.</p>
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

- [ ] **Step 3: Add chips to the main `/noticias` page too**

Modify `app/noticias/page.tsx`: import and render `<FiltroDistritoChips />` between the header and the grid (no `selected` prop, so "Todos" is active).

```tsx
import { FiltroDistritoChips } from '@/components/data/FiltroDistritoChips'
// ...
<header className="mb-6">...</header>
<FiltroDistritoChips />
{noticias.length === 0 ? ... }
```

- [ ] **Step 4: Verify in browser**

Run: `npm run dev`
Visit:
- `http://localhost:3000/noticias` — chip "Todos" highlighted, all 21 distrito chips render.
- `http://localhost:3000/noticias/distrito/salamanca` — page renders, chip "Salamanca" highlighted, seed noticia visible.
- `http://localhost:3000/noticias/distrito/vicalvaro` — page renders, empty state visible.

- [ ] **Step 5: Commit**

```bash
git add components/data/FiltroDistritoChips.tsx app/noticias/distrito app/noticias/page.tsx
git commit -m "feat: add distrito filter chips and per-distrito listing page"
```

---

### Task B6: `UltimasNoticias` + integrate into distrito/barrio pages

The `/distritos/[slug]/page.tsx` already has a hardcoded "Noticias del distrito" sidebar fed by `noticiasPlaceholder()`. We replace that placeholder with a real component backed by `getNoticiasByDistrito`. The barrio page does not currently have a noticias slot; we add one.

**Files:**
- Create: `components/data/UltimasNoticias.tsx`
- Modify: `app/distritos/[slug]/page.tsx` — remove `noticiasPlaceholder`, swap sidebar
- Modify: `app/barrios/[slug]/page.tsx` — add a noticias section

- [ ] **Step 1: Create `UltimasNoticias.tsx`**

```tsx
import Link from 'next/link'
import { getNoticiasByDistrito, getNoticiasByBarrio } from '@/lib/noticias'

interface UltimasNoticiasProps {
  distritoSlug?: string
  barrioSlug?: string
  limit?: number
}

export function UltimasNoticias({ distritoSlug, barrioSlug, limit = 5 }: UltimasNoticiasProps) {
  if (!distritoSlug && !barrioSlug) return null

  const noticias = distritoSlug
    ? getNoticiasByDistrito(distritoSlug, limit)
    : getNoticiasByBarrio(barrioSlug!, limit)

  if (noticias.length === 0) return null

  const verTodasHref = distritoSlug ? `/noticias/distrito/${distritoSlug}` : '/noticias'

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
          Últimas noticias
        </p>
        <Link href={verTodasHref} className="text-xs text-emerald-700 hover:underline">
          Ver todas
        </Link>
      </div>
      <ul className="divide-y divide-slate-100">
        {noticias.map((n) => {
          const fecha = new Date(n.fecha).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })
          return (
            <li key={n.slug} className="px-5 py-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  {n.fuente.nombre}
                </span>
                <span className="text-xs text-slate-300 ml-auto tabular-nums">{fecha}</span>
              </div>
              <Link
                href={`/noticias/${n.slug}`}
                className="text-sm text-slate-700 leading-snug hover:text-emerald-700"
              >
                {n.title}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
```

- [ ] **Step 2: Replace the placeholder in `app/distritos/[slug]/page.tsx`**

Open `app/distritos/[slug]/page.tsx`. Remove the `noticiasPlaceholder` function, the `CAT_STYLES` constant, and the `noticias = noticiasPlaceholder(distrito.nombre)` line.

Replace the `<aside>` block (the "Sidebar noticias" section, currently at roughly lines 202–230) with:

```tsx
<aside className="lg:col-span-1">
  <div className="sticky top-6">
    <UltimasNoticias distritoSlug={slug} limit={5} />
  </div>
</aside>
```

Add the import at the top:

```tsx
import { UltimasNoticias } from '@/components/data/UltimasNoticias'
```

Remove the now-unused `AlertCircle` import only if it's no longer referenced (the banner above still uses it — leave it). Same for any other no-longer-used imports.

Note: if the sidebar renders `null` because there are no noticias for this distrito (most distritos won't have any yet), the aside renders an empty div. That's acceptable for MVP — the grid layout still works. If preferred, the parent can conditionally render the aside, but skip that refactor here.

- [ ] **Step 3: Add a noticias section to `app/barrios/[slug]/page.tsx`**

Open `app/barrios/[slug]/page.tsx`. Determine the slug of the *barrio* (vs the fallback when the slug is a distrito). Pass both to `UltimasNoticias`:

```tsx
import { UltimasNoticias } from '@/components/data/UltimasNoticias'

// ... inside the JSX, at the end of the main content, before closing the outer div:
<section className="mt-10">
  <UltimasNoticias
    distritoSlug={barrio ? barrio.distrito : distrito?.slug}
    barrioSlug={barrio?.slug}
    limit={5}
  />
</section>
```

Place this at the bottom of the page content. Adjust spacing classes to match the surrounding pattern.

- [ ] **Step 4: Verify in browser**

Run: `npm run dev`
Visit:
- `http://localhost:3000/distritos/salamanca` — right sidebar now shows the real seed noticia (not "Próximamente" placeholders).
- `http://localhost:3000/distritos/vicalvaro` — sidebar is empty (component returns null), page still lays out correctly.
- `http://localhost:3000/barrios/recoletos` — new noticias block renders if any noticia tags `salamanca` (via the distrito of the barrio) and `recoletos` (via barrio direct tag). For the seed, only the distrito match will hit, so the section appears.

- [ ] **Step 5: Commit**

```bash
git add components/data/UltimasNoticias.tsx app/distritos/[slug]/page.tsx app/barrios/[slug]/page.tsx
git commit -m "feat: wire real noticias data into distrito and barrio pages"
```

---

### Task B7: Add `/noticias` link to header nav

**Files:**
- Modify: `components/layout/Header.tsx`

- [ ] **Step 1: Insert the desktop nav link**

In `components/layout/Header.tsx`, locate the desktop nav (currently has Distritos · Comparar · Calculadora · Rankings · Artículos · Newsletter). Insert `Noticias` between `Distritos` and `Comparar`:

```tsx
<Link href="/distritos" className="hover:text-emerald-600 transition-colors">
  Distritos
</Link>

<Link href="/noticias" className="hover:text-emerald-600 transition-colors">
  Noticias
</Link>

<Link href="/comparar" className="hover:text-emerald-600 transition-colors">
  Comparar
</Link>
```

- [ ] **Step 2: Insert the mobile nav link**

In the same file, in the mobile nav block (the `<nav className="flex flex-col ...">`), add after the Distritos link:

```tsx
<Link href="/distritos" onClick={() => setMobileOpen(false)}>Distritos</Link>
<Link href="/noticias" onClick={() => setMobileOpen(false)}>Noticias</Link>
<Link href="/comparar" onClick={() => setMobileOpen(false)}>Comparar</Link>
```

- [ ] **Step 3: Verify**

Run: `npm run dev`
Confirm "Noticias" appears in both desktop and mobile nav. Click it → lands on `/noticias`.

- [ ] **Step 4: Commit**

```bash
git add components/layout/Header.tsx
git commit -m "feat: add /noticias link to header navigation"
```

End of Phase B. Run `npm run build` to confirm the production build succeeds before moving on.

---

## Phase C — Pipelines (Write Side)

### Task C1: `noticias-publish.mjs` CLI

Moves a draft from `_inbox/` to the publish folder after validation.

**Files:**
- Create: `scripts/noticias-publish.mjs`
- Create: `__tests__/scripts/noticias-publish.test.mjs`
- Modify: `package.json` — add `"noticias:publish"` script

- [ ] **Step 1: Write the failing test**

Write `__tests__/scripts/noticias-publish.test.mjs`:

```js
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
```

- [ ] **Step 2: Run the test to confirm it fails**

Run: `npm test -- __tests__/scripts/noticias-publish.test.mjs`
Expected: FAIL (module not found).

- [ ] **Step 3: Write `scripts/noticias-publish.mjs`**

```js
#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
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

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}
```

- [ ] **Step 4: Run the test to confirm it passes**

Run: `npm test -- __tests__/scripts/noticias-publish.test.mjs`
Expected: PASS (all four cases).

- [ ] **Step 5: Add the npm script**

In `package.json`:

```json
"noticias:publish": "node scripts/noticias-publish.mjs"
```

- [ ] **Step 6: Commit**

```bash
git add scripts/noticias-publish.mjs __tests__/scripts/noticias-publish.test.mjs package.json
git commit -m "feat: add noticias-publish CLI with validation"
```

---

### Task C2: Sources config + ingest skeleton (RSS fetch + filter)

The ingest pipeline is broken into two tasks. C2 fetches and filters candidates without AI — useful on its own (you can read the raw candidate metadata in `_inbox/`). C3 adds Claude drafting.

**Files:**
- Create: `data/noticias-fuentes.json`
- Create: `scripts/noticias-ingest.mjs`
- Create: `__tests__/scripts/noticias-ingest.test.mjs`
- Modify: `package.json` — add `xml2js` dep, add `"noticias:ingest"` script

- [ ] **Step 1: Install `xml2js`**

Run: `npm install xml2js`
(`xml2js` is a small, dependency-free RSS parser. No types needed in `.mjs` files.)

- [ ] **Step 2: Write `data/noticias-fuentes.json` with 4 starter sources**

```json
[
  {
    "id": "idealista-news",
    "nombre": "Idealista News",
    "categoria": "sector",
    "tipo": "rss",
    "url": "https://www.idealista.com/news/feed",
    "habilitada": true
  },
  {
    "id": "fotocasa-blog",
    "nombre": "Fotocasa Pro",
    "categoria": "sector",
    "tipo": "rss",
    "url": "https://www.fotocasa.es/pro/blog/feed/",
    "habilitada": true
  },
  {
    "id": "cincodias-vivienda",
    "nombre": "Cinco Días — Vivienda",
    "categoria": "prensa",
    "tipo": "rss",
    "url": "https://cincodias.elpais.com/seccion/economia/vivienda/rss",
    "habilitada": true
  },
  {
    "id": "elconfidencial-vivienda",
    "nombre": "El Confidencial — Vivienda",
    "categoria": "prensa",
    "tipo": "rss",
    "url": "https://rss.elconfidencial.com/vivienda/",
    "habilitada": true
  }
]
```

Note: feed URLs may change; the ingest script tolerates failures per source.

- [ ] **Step 3: Write the failing test**

Write `__tests__/scripts/noticias-ingest.test.mjs`:

```js
import { describe, it, expect } from 'vitest'
import { filterCandidates, parseRssXml, slugify } from '../../scripts/noticias-ingest.mjs'

describe('slugify', () => {
  it('produces a date-prefixed kebab-case slug', () => {
    expect(slugify('El INE confirma una subida del 5,1% en Madrid', '2026-05-20')).toBe(
      '2026-05-20-el-ine-confirma-una-subida-del-5-1-en-madrid'
    )
  })

  it('truncates very long titles', () => {
    const long = 'palabra '.repeat(40).trim()
    const out = slugify(long, '2026-05-20')
    expect(out.length).toBeLessThanOrEqual(90)
    expect(out.startsWith('2026-05-20-')).toBe(true)
  })
})

describe('parseRssXml', () => {
  it('extracts item { title, link, pubDate, summary }', async () => {
    const xml = `<?xml version="1.0"?>
      <rss><channel>
        <item>
          <title>Subida del IPV en Madrid</title>
          <link>https://example.com/x</link>
          <pubDate>Mon, 18 May 2026 09:00:00 +0000</pubDate>
          <description>El IPV sube en Madrid.</description>
        </item>
      </channel></rss>`
    const items = await parseRssXml(xml)
    expect(items).toHaveLength(1)
    expect(items[0].title).toBe('Subida del IPV en Madrid')
    expect(items[0].link).toBe('https://example.com/x')
    expect(items[0].summary).toContain('IPV')
  })
})

describe('filterCandidates', () => {
  const distritoSlugs = ['salamanca', 'chamberi', 'centro']

  it('keeps items mentioning Madrid', () => {
    const items = [
      { title: 'Subida del IPV en Madrid', summary: '', link: 'a' },
      { title: 'IPV en Barcelona', summary: '', link: 'b' },
    ]
    const out = filterCandidates(items, distritoSlugs)
    expect(out.map((x) => x.link)).toEqual(['a'])
  })

  it('keeps items mentioning a Madrid distrito', () => {
    const items = [
      { title: 'Precios en Salamanca al alza', summary: '', link: 'a' },
      { title: 'Precios en Sevilla al alza', summary: '', link: 'b' },
    ]
    const out = filterCandidates(items, distritoSlugs)
    expect(out.map((x) => x.link)).toEqual(['a'])
  })

  it('is case-insensitive', () => {
    const items = [{ title: 'MADRID y CHAMBERÍ', summary: '', link: 'a' }]
    expect(filterCandidates(items, distritoSlugs)).toHaveLength(1)
  })
})
```

- [ ] **Step 4: Run the test to confirm it fails**

Run: `npm test -- __tests__/scripts/noticias-ingest.test.mjs`
Expected: FAIL (module not found).

- [ ] **Step 5: Write `scripts/noticias-ingest.mjs`**

```js
#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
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

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}
```

- [ ] **Step 6: Run the test to confirm it passes**

Run: `npm test -- __tests__/scripts/noticias-ingest.test.mjs`
Expected: PASS.

- [ ] **Step 7: Add the npm script**

In `package.json`:

```json
"noticias:ingest": "node scripts/noticias-ingest.mjs"
```

- [ ] **Step 8: Commit**

```bash
git add scripts/noticias-ingest.mjs __tests__/scripts/noticias-ingest.test.mjs data/noticias-fuentes.json package.json package-lock.json
git commit -m "feat: add noticias-ingest skeleton with RSS fetch and Madrid filter"
```

---

### Task C3: Claude API drafting in ingest

Replace the placeholder draft stub with a real Claude Haiku 4.5 call that fills `title`, `resumen`, `draft`, and auto-detects `distritos[]` / `barrios[]` / `tags[]`.

**Files:**
- Modify: `scripts/noticias-ingest.mjs` — add `draftWithClaude()` and call it before writing
- Modify: `package.json` — add `@anthropic-ai/sdk`

- [ ] **Step 1: Install the SDK**

Run: `npm install @anthropic-ai/sdk`

- [ ] **Step 2: Add a draft helper exported from the ingest script**

In `scripts/noticias-ingest.mjs`, near the top imports:

```js
import Anthropic from '@anthropic-ai/sdk'
```

Add this function before `writeCandidateStub`:

```js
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
Devuelve un JSON con: titular (string), resumen (string ≤200 chars), draft (markdown 200-400 palabras en español neutro castellano, tono periodístico-analítico, sin opinión), distritos (array de slugs), barrios (array de slugs), tags (array de strings, kebab-case).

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
    system: [
      { type: 'text', text: system, cache_control: { type: 'ephemeral' } },
    ],
    messages: [{ role: 'user', content: userText }],
  })

  const text = msg.content.find((c) => c.type === 'text')?.text ?? ''
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Claude response had no JSON block')
  return JSON.parse(jsonMatch[0])
}
```

Then modify the `main()` body so it builds the client and the system prompt once, and replaces the call to `writeCandidateStub`. New `main()`:

```js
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
```

Add `writeCandidateFromDraft`:

```js
function writeCandidateFromDraft(drafted, source, item, inboxDir) {
  const fecha = isoToday()
  const slug = slugify(drafted.titular ?? item.title, fecha)
  const file = path.join(inboxDir, `${slug}.md`)
  if (fs.existsSync(file)) return null

  const fm = {
    title: drafted.titular ?? item.title,
    fecha,
    resumen: drafted.resumen ?? item.summary.slice(0, 200),
    fuente: {
      nombre: source.nombre,
      url: item.link,
      fechaPublicacion: fecha,
    },
    distritos: Array.isArray(drafted.distritos) ? drafted.distritos : [],
    barrios: Array.isArray(drafted.barrios) ? drafted.barrios : [],
    tags: Array.isArray(drafted.tags) ? drafted.tags : [],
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
  ].join('\n')
  const body = `---\n${yaml}\n---\n\n${drafted.draft ?? ''}\n`
  fs.writeFileSync(file, body, 'utf-8')
  return file
}
```

Delete the old `writeCandidateStub` function.

- [ ] **Step 3: Run the existing ingest tests to confirm they still pass**

Run: `npm test -- __tests__/scripts/noticias-ingest.test.mjs`
Expected: PASS (we did not change `slugify`, `parseRssXml`, or `filterCandidates`).

- [ ] **Step 4: Smoke test — manual run gated by env var**

Create `.env.local` (gitignored) with `ANTHROPIC_API_KEY=sk-ant-...`.

Run: `npm run noticias:ingest`
Expected: each enabled source either logs `✓` with N candidates or `✗` with a fetch error. Resulting `.md` files appear under `content/noticias/_inbox/` with frontmatter that includes a meaningful titular, resumen, and (when applicable) auto-detected distritos/barrios slugs.

Inspect one file. Confirm it parses with `npm run validate:noticias` (which now also walks `_inbox/`). Manually edit one candidate and run `npm run noticias:publish <slug>` to confirm the full loop works.

- [ ] **Step 5: Commit**

```bash
git add scripts/noticias-ingest.mjs package.json package-lock.json
git commit -m "feat: integrate Claude API drafting into noticias-ingest"
```

---

### Task C4: Finalize gitignore and document the workflow

**Files:**
- Modify: `.gitignore`
- Modify: `README.md` (a small section, see Step 2)

- [ ] **Step 1: Update `.gitignore`**

Add (the `.env*` line already exists):

```
# Noticias pipeline
content/noticias/_inbox/
!content/noticias/_inbox/.gitkeep
data/noticias-seen.json
```

- [ ] **Step 2: Add a "Noticias pipeline" section to `README.md`**

Append:

```md
## Noticias pipeline

The `/noticias` section is fed by a semi-automated pipeline.

1. `npm run noticias:ingest` — fetches RSS feeds defined in `data/noticias-fuentes.json`, filters by Madrid keywords, drafts each candidate with Claude Haiku 4.5, and writes `.md` files to `content/noticias/_inbox/`. Requires `ANTHROPIC_API_KEY` in `.env.local`.
2. Review each `.md` in `_inbox/`: edit the draft, refine tags (`distritos[]`, `barrios[]`, `tags[]`), correct auto-detection if needed.
3. `npm run noticias:publish <slug>` — validates frontmatter against `distritos.json`/`barrios.json` and moves `_inbox/<slug>.md → content/noticias/<slug>.mdx`.
4. `git add content/noticias/<slug>.mdx && git commit && git push` — Vercel deploys.
5. `npm run validate:noticias` — runs in CI; validates all published and inbox files.

The inbox folder and `data/noticias-seen.json` are gitignored.
```

- [ ] **Step 3: Run the full build to confirm nothing is broken**

Run: `npm run build`
Expected: build succeeds. Static params generated for `/noticias`, `/noticias/[slug]`, `/noticias/distrito/[slug]`.

- [ ] **Step 4: Run all tests**

Run: `npm test`
Expected: all suites pass, including the four new ones (`lib/noticias`, `validate-noticias`, `noticias-publish`, `noticias-ingest`).

- [ ] **Step 5: Commit**

```bash
git add .gitignore README.md
git commit -m "chore: gitignore noticias inbox/seen and document pipeline"
```

---

## Done criteria

- `npm run build` succeeds.
- `npm test` passes.
- `npm run validate:noticias` reports OK with at least the seed noticia.
- Visiting `/noticias`, `/noticias/2026-05-19-ine-ipv-q1-2026`, `/noticias/distrito/salamanca` in the browser renders the expected layout.
- `/distritos/salamanca` shows the real seed noticia in its sidebar (placeholder removed).
- Header nav has a `Noticias` link.
- `npm run noticias:ingest` (with API key) produces at least one well-formed draft from at least one live feed; `npm run noticias:publish <slug>` moves it into place.
