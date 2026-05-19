# Datos Reales Distritos Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace LLM-generated fields in `data/distritos.json` with real data for all 21 Madrid districts, sourced from Ayuntamiento Madrid, Mitma, and Idealista quarterly report.

**Architecture:** Three source modules each return `Map<slug, PartialData>`. An orchestrator fetches all sources, merges via a pure merge function (which enforces "never overwrite verified with null" and appends to `fuentes[]`), then atomically writes `data/distritos.json`.

**Tech Stack:** Node.js ESM (.mjs), built-in `fetch`, vitest (existing). No new dependencies.

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `scripts/probe-datos-madrid.mjs` | Create | Discovery: find actual dataset URLs |
| `data/_sources/DATASETS.md` | Create (generated) | Documents discovered URLs and formats |
| `scripts/sources/slugify.mjs` | Create | Normalize district names → slugs |
| `scripts/sources/ayto-precios.mjs` | Create | Fetch + parse Ayuntamiento rental CSV |
| `scripts/sources/mitma-transacciones.mjs` | Create | Fetch + parse Mitma transactions CSV |
| `scripts/sources/idealista-report.mjs` | Create | Parse local Idealista CSV |
| `scripts/merge-distrito.mjs` | Create | Merge logic + derived field calculations |
| `scripts/update-distritos.mjs` | Create | Orchestrator: fetch all → merge → write |
| `__tests__/scripts/slugify.test.mjs` | Create | Tests for slug normalization |
| `__tests__/scripts/ayto-precios.test.mjs` | Create | Tests for Ayuntamiento parser |
| `__tests__/scripts/mitma-transacciones.test.mjs` | Create | Tests for Mitma parser |
| `__tests__/scripts/idealista-report.test.mjs` | Create | Tests for Idealista parser |
| `__tests__/scripts/merge-distrito.test.mjs` | Create | Tests for merge + derived fields |
| `__tests__/scripts/fixtures/ayto-alquiler.csv` | Create | Test fixture (real format from Task 0) |
| `__tests__/scripts/fixtures/mitma-transacciones.csv` | Create | Test fixture |
| `__tests__/scripts/fixtures/idealista-2026-Q1.csv` | Create | Test fixture (real values from report) |
| `package.json` | Modify | Add `update:distritos` script |

---

## Task 0: Scaffold and discover dataset URLs

**Files:**
- Create: `data/_sources/.gitkeep`
- Modify: `.gitignore`
- Create: `scripts/probe-datos-madrid.mjs`

- [ ] **Step 1: Create data/_sources/ directory and gitignore raw downloads**

```bash
mkdir -p data/_sources && touch data/_sources/.gitkeep
```

Add to `.gitignore`:
```
data/_sources/*.csv
data/_sources/*.xlsx
data/_sources/*.xls
```
Keep `data/_sources/DATASETS.md` and `data/_sources/.gitkeep` tracked.

- [ ] **Step 2: Write probe script**

File: `scripts/probe-datos-madrid.mjs`
```javascript
#!/usr/bin/env node
// Discovers housing datasets on datos.madrid.es.
// Writes data/_sources/DATASETS.md with download URLs and sample rows.
import { writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT    = join(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCES = join(ROOT, 'data/_sources')
mkdirSync(SOURCES, { recursive: true })

const lines = ['# Discovered datasets', '', `Run: ${new Date().toISOString()}`, '']

// Try datos.madrid.es portal search (CKAN-like API)
const SEARCH_BASE = 'https://datos.madrid.es/portal/site/egob/menuitem.3efdb29b813ad8241e830cc2a8a409a0/?format=json&q='

const queries = [
  { term: 'alquiler vivienda precio distrito', label: 'Alquiler por distrito' },
  { term: 'estadistica precios vivienda transmisiones', label: 'Precios venta / transmisiones' },
]

for (const { term, label } of queries) {
  lines.push(`## ${label}`)
  lines.push(`Query: "${term}"`)
  try {
    const res = await fetch(SEARCH_BASE + encodeURIComponent(term), { signal: AbortSignal.timeout(10000) })
    if (!res.ok) { lines.push(`❌ HTTP ${res.status}`); lines.push(''); continue }
    const text = await res.text()
    const urls = [...text.matchAll(/https?:\/\/datos\.madrid\.es\/egob\/catalogo\/[^\s"'<>]+\.(?:csv|xlsx|json)/gi)]
    if (urls.length === 0) {
      lines.push('⚠️  No direct download URLs found in response.')
      lines.push('→ Search manually at: https://datos.madrid.es/portal/site/egob/')
      lines.push(`Response (first 400 chars): ${text.slice(0, 400)}`)
    } else {
      urls.forEach(([u]) => lines.push(`- ${u}`))
    }
  } catch (e) {
    lines.push(`❌ Error: ${e.message}`)
    lines.push('→ Search manually at: https://datos.madrid.es/portal/site/egob/')
  }
  lines.push('')
}

lines.push('## Mitma — Transmisiones')
lines.push('Check: https://www.mitma.gob.es/el-ministerio/informacion-estadistica/vivienda-y-actuaciones-urbanas/estadisticas/estadistica-de-transmisiones-de-derechos-de-la-propiedad/2025')
lines.push('Note: data may only be at municipality level (not district). If so, transaccionesUltimoAno stays null.')
lines.push('')
lines.push('## Idealista — Informe trimestral (manual download)')
lines.push('1. Go to: https://www.idealista.com/sala-de-prensa/informes-inmobiliarios/venta/')
lines.push('2. Download the latest Madrid quarterly report (Excel)')
lines.push('3. Open in Excel/Google Sheets → File → Save As CSV')
lines.push('4. Place at: data/_sources/idealista-2026-Q1.csv')
lines.push('5. Expected columns: Zona ; Precio m² ; Var. anual (%) ; Var. 5 años (%)')
lines.push('')

writeFileSync(join(SOURCES, 'DATASETS.md'), lines.join('\n'))
console.log('✓ Written data/_sources/DATASETS.md')
console.log('→ Review the file and follow manual steps for Mitma and Idealista')
```

- [ ] **Step 3: Run probe and document findings**

```bash
node scripts/probe-datos-madrid.mjs
```

Read `data/_sources/DATASETS.md`. For each source:
1. **Ayuntamiento alquiler** — note the actual CSV URL and open it to check column names
2. **Mitma** — check if district-level data exists; note URL or mark as unavailable
3. **Idealista** — download the Excel, save as CSV to `data/_sources/idealista-2026-Q1.csv`

Update `data/_sources/DATASETS.md` with the confirmed URLs and actual column headers found.

- [ ] **Step 4: Commit scaffolding**

```bash
git add data/_sources/.gitkeep .gitignore scripts/probe-datos-madrid.mjs data/_sources/DATASETS.md
git commit -m "chore: scaffold data/_sources and dataset discovery"
```

---

## Task 1: Slug normalization utility

**Files:**
- Create: `scripts/sources/slugify.mjs`
- Create: `__tests__/scripts/slugify.test.mjs`

- [ ] **Step 1: Write failing test**

File: `__tests__/scripts/slugify.test.mjs`
```javascript
import { describe, it, expect } from 'vitest'
import { slugifyDistrito, resolveSlug, DISTRITO_SLUGS } from '../../scripts/sources/slugify.mjs'

describe('slugifyDistrito', () => {
  it('lowercases and removes accents', () => {
    expect(slugifyDistrito('Chamartín')).toBe('chamartin')
    expect(slugifyDistrito('Tetuán')).toBe('tetuan')
    expect(slugifyDistrito('Chamberí')).toBe('chamberi')
    expect(slugifyDistrito('Vicálvaro')).toBe('vicalvaro')
  })

  it('replaces spaces with hyphens', () => {
    expect(slugifyDistrito('Ciudad Lineal')).toBe('ciudad-lineal')
    expect(slugifyDistrito('Puente de Vallecas')).toBe('puente-de-vallecas')
    expect(slugifyDistrito('Villa de Vallecas')).toBe('villa-de-vallecas')
  })

  it('preserves existing hyphens', () => {
    expect(slugifyDistrito('Fuencarral-El Pardo')).toBe('fuencarral-el-pardo')
    expect(slugifyDistrito('Moncloa-Aravaca')).toBe('moncloa-aravaca')
    expect(slugifyDistrito('San Blas-Canillejas')).toBe('san-blas-canillejas')
  })
})

describe('DISTRITO_SLUGS', () => {
  it('covers all 21 official district names', () => {
    expect(DISTRITO_SLUGS.size).toBe(21)
    expect([...DISTRITO_SLUGS.values()]).toContain('centro')
    expect([...DISTRITO_SLUGS.values()]).toContain('fuencarral-el-pardo')
    expect([...DISTRITO_SLUGS.values()]).toContain('san-blas-canillejas')
  })
})

describe('resolveSlug', () => {
  it('resolves exact official names', () => {
    expect(resolveSlug('Chamartín')).toBe('chamartin')
    expect(resolveSlug('Centro')).toBe('centro')
  })

  it('falls back to slugify for unknown names', () => {
    expect(resolveSlug('Any Zone')).toBe('any-zone')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run __tests__/scripts/slugify.test.mjs
```
Expected: FAIL with `Cannot find module`

- [ ] **Step 3: Write implementation**

File: `scripts/sources/slugify.mjs`
```javascript
export function slugifyDistrito(nombre) {
  return nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

// Official Ayuntamiento names → slugs.
export const DISTRITO_SLUGS = new Map([
  ['Centro', 'centro'],
  ['Arganzuela', 'arganzuela'],
  ['Retiro', 'retiro'],
  ['Salamanca', 'salamanca'],
  ['Chamartín', 'chamartin'],
  ['Tetuán', 'tetuan'],
  ['Chamberí', 'chamberi'],
  ['Fuencarral-El Pardo', 'fuencarral-el-pardo'],
  ['Moncloa-Aravaca', 'moncloa-aravaca'],
  ['Latina', 'latina'],
  ['Carabanchel', 'carabanchel'],
  ['Usera', 'usera'],
  ['Puente de Vallecas', 'puente-de-vallecas'],
  ['Moratalaz', 'moratalaz'],
  ['Ciudad Lineal', 'ciudad-lineal'],
  ['Hortaleza', 'hortaleza'],
  ['Villaverde', 'villaverde'],
  ['Villa de Vallecas', 'villa-de-vallecas'],
  ['Vicálvaro', 'vicalvaro'],
  ['San Blas-Canillejas', 'san-blas-canillejas'],
  ['Barajas', 'barajas'],
])

// Resolves any variant name to its canonical slug.
// Tries exact map lookup first, then slugify fallback.
export function resolveSlug(nombre) {
  const trimmed = nombre.trim()
  if (DISTRITO_SLUGS.has(trimmed)) return DISTRITO_SLUGS.get(trimmed)
  return slugifyDistrito(trimmed)
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run __tests__/scripts/slugify.test.mjs
```
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add scripts/sources/slugify.mjs __tests__/scripts/slugify.test.mjs
git commit -m "feat: add slug normalization for distrito names"
```

---

## Task 2: Ayuntamiento alquiler source module

**Files:**
- Create: `scripts/sources/ayto-precios.mjs`
- Create: `__tests__/scripts/ayto-precios.test.mjs`
- Create: `__tests__/scripts/fixtures/ayto-alquiler.csv`

> **Before writing tests:** open the actual CSV from Task 0 and adjust the fixture below to match the real column names and values. The format shown is typical but may differ.

- [ ] **Step 1: Create fixture CSV**

File: `__tests__/scripts/fixtures/ayto-alquiler.csv`

Use a 6-row sample from the real CSV downloaded in Task 0. Typical Ayuntamiento format:
```
PERIODO;CODIGO_DISTRITO;NOMBRE_DISTRITO;PRECIO_MEDIO_M2;NUMERO_CONTRATOS
2025-Q4;01;Centro;22.5;450
2025-Q4;02;Arganzuela;18.8;310
2025-Q4;03;Retiro;21.4;280
2025-Q4;04;Salamanca;26.1;320
2025-Q4;11;Carabanchel;13.2;520
2025-Q4;12;Usera;14.7;380
```
**Replace column names and values with the real ones from Task 0.**

- [ ] **Step 2: Write failing test**

File: `__tests__/scripts/ayto-precios.test.mjs`
```javascript
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseAytoCsv } from '../../scripts/sources/ayto-precios.mjs'

const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), 'fixtures')

describe('parseAytoCsv', () => {
  const csv   = readFileSync(join(FIXTURES, 'ayto-alquiler.csv'), 'utf8')
  const url   = 'https://datos.madrid.es/egob/catalogo/test.csv'
  const fecha = '2026-05-19'

  it('returns a Map keyed by district slug', () => {
    const result = parseAytoCsv(csv, url, fecha)
    expect(result).toBeInstanceOf(Map)
    expect(result.has('centro')).toBe(true)
    expect(result.has('arganzuela')).toBe(true)
    expect(result.has('carabanchel')).toBe(true)
  })

  it('parses alquilerM2 as a finite number', () => {
    const result = parseAytoCsv(csv, url, fecha)
    expect(result.get('centro').alquilerM2).toBeCloseTo(22.5)
    expect(result.get('carabanchel').alquilerM2).toBeCloseTo(13.2)
  })

  it('includes fuente metadata', () => {
    const result  = parseAytoCsv(csv, url, fecha)
    const fuentes = result.get('centro').fuentes
    expect(fuentes).toHaveLength(1)
    expect(fuentes[0]).toMatchObject({
      campo: 'alquilerM2',
      fuente: 'Ayuntamiento de Madrid — Estadística del mercado de vivienda en alquiler',
      url,
      fechaConsulta: fecha,
    })
  })

  it('skips rows whose name does not match a known district', () => {
    const withJunk = csv + '\n2025-Q4;;Madrid Capital;20.0;5000\n'
    const result = parseAytoCsv(withJunk, url, fecha)
    expect(result.has('')).toBe(false)
    expect(result.has('madrid-capital')).toBe(false)
  })

  it('throws when district column is missing', () => {
    expect(() => parseAytoCsv('COL_A;COL_B\n1;2', url, fecha)).toThrow()
  })
})
```

- [ ] **Step 3: Run to verify it fails**

```bash
npx vitest run __tests__/scripts/ayto-precios.test.mjs
```
Expected: FAIL with `Cannot find module`

- [ ] **Step 4: Write implementation**

File: `scripts/sources/ayto-precios.mjs`
```javascript
import { resolveSlug, DISTRITO_SLUGS } from './slugify.mjs'

const VALID_SLUGS = new Set(DISTRITO_SLUGS.values())
const FUENTE_LABEL = 'Ayuntamiento de Madrid — Estadística del mercado de vivienda en alquiler'

export async function fetchAytoPrecios(csvUrl, opts = {}) {
  const { fetch: fetchFn = fetch, fecha = new Date().toISOString().slice(0, 10) } = opts
  const res = await fetchFn(csvUrl, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`fetchAytoPrecios: HTTP ${res.status} from ${csvUrl}`)
  const text = await res.text()
  return parseAytoCsv(text, csvUrl, fecha)
}

export function parseAytoCsv(csvText, url, fecha) {
  const lines = csvText.trim().split(/\r?\n/)
  if (lines.length < 2) throw new Error('parseAytoCsv: CSV has no data rows')

  const sep     = lines[0].includes(';') ? ';' : ','
  const headers = lines[0].split(sep).map((h) => h.trim().toUpperCase())

  const iDistrito = findCol(headers, ['NOMBRE_DISTRITO', 'DISTRITO', 'NOMBRE'])
  const iPrecio   = findCol(headers, ['PRECIO_MEDIO_M2', 'PRECIO_M2', 'PRECIO'])

  if (iDistrito === -1) throw new Error(`parseAytoCsv: no district column found. Headers: ${headers.join(', ')}`)
  if (iPrecio   === -1) throw new Error(`parseAytoCsv: no price column found. Headers: ${headers.join(', ')}`)

  const result = new Map()
  for (let i = 1; i < lines.length; i++) {
    const cols   = lines[i].split(sep).map((c) => c.trim().replace(/"/g, ''))
    const slug   = resolveSlug(cols[iDistrito] ?? '')
    if (!VALID_SLUGS.has(slug)) continue

    const alquilerM2 = parseFloat((cols[iPrecio] ?? '').replace(',', '.'))
    if (!Number.isFinite(alquilerM2)) continue

    result.set(slug, {
      alquilerM2,
      fuentes: [{ campo: 'alquilerM2', fuente: FUENTE_LABEL, url, fechaConsulta: fecha }],
    })
  }
  return result
}

function findCol(headers, candidates) {
  for (const c of candidates) {
    const i = headers.indexOf(c)
    if (i !== -1) return i
  }
  return -1
}
```

- [ ] **Step 5: Run tests**

```bash
npx vitest run __tests__/scripts/ayto-precios.test.mjs
```
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add scripts/sources/ayto-precios.mjs __tests__/scripts/ayto-precios.test.mjs __tests__/scripts/fixtures/ayto-alquiler.csv
git commit -m "feat: add Ayuntamiento alquiler CSV parser"
```

---

## Task 3: Mitma transacciones source module

**Files:**
- Create: `scripts/sources/mitma-transacciones.mjs`
- Create: `__tests__/scripts/mitma-transacciones.test.mjs`
- Create: `__tests__/scripts/fixtures/mitma-transacciones.csv`

> If Task 0 confirmed that Mitma does NOT publish district-level data for Madrid, create the fixture as the comment-only version below. The parser handles this gracefully by returning an empty Map.

- [ ] **Step 1: Create fixture CSV**

File: `__tests__/scripts/fixtures/mitma-transacciones.csv`

If district data is **not available** from Mitma:
```
# Mitma does not publish district-level transmisiones for Madrid.
# transaccionesUltimoAno will remain null in distritos.json.
```

If district data **is available**, use 3-4 rows from the real file (format from Task 0):
```
AÑO;TRIMESTRE;COMUNIDAD;PROVINCIA;MUNICIPIO;CODIGO_DISTRITO;NOMBRE_DISTRITO;TOTAL_TRANSMISIONES
2025;4;13;28;Madrid;01;Centro;3840
2025;4;13;28;Madrid;02;Arganzuela;2250
2025;4;13;28;Madrid;11;Carabanchel;4120
```

- [ ] **Step 2: Write failing test**

File: `__tests__/scripts/mitma-transacciones.test.mjs`
```javascript
import { describe, it, expect } from 'vitest'
import { parseMitmaCsv } from '../../scripts/sources/mitma-transacciones.mjs'

describe('parseMitmaCsv', () => {
  it('returns empty Map when file starts with # (data unavailable)', () => {
    const csv = '# Mitma does not publish district-level data for Madrid.'
    expect(parseMitmaCsv(csv, 'https://mitma.test', '2026-05-19').size).toBe(0)
  })

  it('parses transaccionesUltimoAno when data is available', () => {
    const csv = [
      'AÑO;TRIMESTRE;COMUNIDAD;PROVINCIA;MUNICIPIO;CODIGO_DISTRITO;NOMBRE_DISTRITO;TOTAL_TRANSMISIONES',
      '2025;4;13;28;Madrid;01;Centro;3840',
      '2025;4;13;28;Madrid;02;Arganzuela;2250',
    ].join('\n')
    const result = parseMitmaCsv(csv, 'https://mitma.test', '2026-05-19')
    expect(result.get('centro')?.transaccionesUltimoAno).toBe(3840)
    expect(result.get('arganzuela')?.transaccionesUltimoAno).toBe(2250)
  })

  it('sums multiple quarterly rows for the same district', () => {
    const csv = [
      'AÑO;TRIMESTRE;COMUNIDAD;PROVINCIA;MUNICIPIO;CODIGO_DISTRITO;NOMBRE_DISTRITO;TOTAL_TRANSMISIONES',
      '2025;1;13;28;Madrid;01;Centro;900',
      '2025;2;13;28;Madrid;01;Centro;950',
      '2025;3;13;28;Madrid;01;Centro;1000',
      '2025;4;13;28;Madrid;01;Centro;990',
    ].join('\n')
    const result = parseMitmaCsv(csv, 'https://mitma.test', '2026-05-19')
    expect(result.get('centro').transaccionesUltimoAno).toBe(3840)
  })

  it('includes fuente metadata', () => {
    const csv = [
      'AÑO;TRIMESTRE;COMUNIDAD;PROVINCIA;MUNICIPIO;CODIGO_DISTRITO;NOMBRE_DISTRITO;TOTAL_TRANSMISIONES',
      '2025;4;13;28;Madrid;01;Centro;3840',
    ].join('\n')
    const result = parseMitmaCsv(csv, 'https://mitma.test', '2026-05-19')
    expect(result.get('centro').fuentes[0]).toMatchObject({
      campo: 'transaccionesUltimoAno',
      fuente: 'Mitma — Estadística de transmisiones de derechos de la propiedad',
    })
  })
})
```

- [ ] **Step 3: Run to verify it fails**

```bash
npx vitest run __tests__/scripts/mitma-transacciones.test.mjs
```

- [ ] **Step 4: Write implementation**

File: `scripts/sources/mitma-transacciones.mjs`
```javascript
import { resolveSlug, DISTRITO_SLUGS } from './slugify.mjs'

const VALID_SLUGS  = new Set(DISTRITO_SLUGS.values())
const FUENTE_LABEL = 'Mitma — Estadística de transmisiones de derechos de la propiedad'

export async function fetchMitmaTransacciones(csvUrl, opts = {}) {
  const { fetch: fetchFn = fetch, fecha = new Date().toISOString().slice(0, 10) } = opts
  const res = await fetchFn(csvUrl, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`fetchMitmaTransacciones: HTTP ${res.status} from ${csvUrl}`)
  const text = await res.text()
  return parseMitmaCsv(text, csvUrl, fecha)
}

export function parseMitmaCsv(csvText, url, fecha) {
  const lines = csvText.trim().split(/\r?\n/)
  if (lines[0].startsWith('#')) return new Map()

  const sep     = lines[0].includes(';') ? ';' : ','
  const headers = lines[0].split(sep).map((h) => h.trim().toUpperCase())

  const iDistrito     = findCol(headers, ['NOMBRE_DISTRITO', 'DISTRITO', 'NOMBRE'])
  const iTransmisiones = findCol(headers, ['TOTAL_TRANSMISIONES', 'TRANSMISIONES', 'TOTAL'])
  if (iDistrito === -1 || iTransmisiones === -1) return new Map()

  const result = new Map()
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(sep).map((c) => c.trim().replace(/"/g, ''))
    const slug = resolveSlug(cols[iDistrito] ?? '')
    if (!VALID_SLUGS.has(slug)) continue

    const n = parseInt(cols[iTransmisiones] ?? '', 10)
    if (!Number.isFinite(n)) continue

    const prev = result.get(slug)
    result.set(slug, {
      transaccionesUltimoAno: (prev?.transaccionesUltimoAno ?? 0) + n,
      fuentes: [{ campo: 'transaccionesUltimoAno', fuente: FUENTE_LABEL, url, fechaConsulta: fecha }],
    })
  }
  return result
}

function findCol(headers, candidates) {
  for (const c of candidates) {
    const i = headers.indexOf(c)
    if (i !== -1) return i
  }
  return -1
}
```

- [ ] **Step 5: Run tests**

```bash
npx vitest run __tests__/scripts/mitma-transacciones.test.mjs
```
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add scripts/sources/mitma-transacciones.mjs __tests__/scripts/mitma-transacciones.test.mjs __tests__/scripts/fixtures/mitma-transacciones.csv
git commit -m "feat: add Mitma transmisiones CSV parser"
```

---

## Task 4: Idealista quarterly report parser

**Files:**
- Create: `scripts/sources/idealista-report.mjs`
- Create: `__tests__/scripts/idealista-report.test.mjs`
- Create: `__tests__/scripts/fixtures/idealista-2026-Q1.csv`

The Idealista quarterly report, saved as CSV from Excel, typically has one row per district zone with columns for price, annual variation, and 5-year variation. The fixture below uses placeholder prices — **replace with real values from the actual downloaded report**.

- [ ] **Step 1: Create fixture CSV**

File: `__tests__/scripts/fixtures/idealista-2026-Q1.csv`
```
Zona;Precio m²;Var. anual (%);Var. 5 años (%)
Madrid Capital;;;
Centro;8050;7,2;35,2
Arganzuela;5920;12,3;28,4
Retiro;7200;8,1;31,0
Salamanca;10900;5,8;42,1
Chamartín;7800;9,3;37,5
Tetuán;5600;11,2;29,8
Chamberí;8400;6,5;38,0
Fuencarral-El Pardo;5200;10,1;25,3
Moncloa-Aravaca;6800;8,7;33,1
Latina;3600;13,4;22,5
Carabanchel;3900;12,8;21,0
Usera;3500;14,2;20,8
Puente de Vallecas;2900;15,1;18,2
Moratalaz;3200;11,5;19,5
Ciudad Lineal;4500;10,8;24,3
Hortaleza;4800;9,6;26,7
Villaverde;2600;16,2;17,1
Villa de Vallecas;3100;14,5;18,9
Vicálvaro;3400;13,0;20,2
San Blas-Canillejas;3700;12,1;21,8
Barajas;4900;9,2;27,3
```
**After downloading the real report in Task 0, replace these placeholder values with real ones.**

- [ ] **Step 2: Write failing test**

File: `__tests__/scripts/idealista-report.test.mjs`
```javascript
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseIdealistaReport, findIdealistaFile } from '../../scripts/sources/idealista-report.mjs'

const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), 'fixtures')

describe('parseIdealistaReport', () => {
  const csv   = readFileSync(join(FIXTURES, 'idealista-2026-Q1.csv'), 'utf8')
  const url   = 'data/_sources/idealista-2026-Q1.csv'
  const fecha = '2026-05-19'

  it('returns a Map with 21 entries', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    expect(result).toBeInstanceOf(Map)
    expect(result.size).toBe(21)
  })

  it('parses precioMedio as integer', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    expect(result.get('centro').precioMedio).toBe(8050)
    expect(result.get('latina').precioMedio).toBe(3600)
  })

  it('parses variacionAnual as float', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    expect(result.get('centro').variacionAnual).toBeCloseTo(7.2)
  })

  it('parses variacionQuinquenal as float', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    expect(result.get('centro').variacionQuinquenal).toBeCloseTo(35.2)
  })

  it('skips non-district rows like "Madrid Capital"', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    expect(result.has('madrid-capital')).toBe(false)
    expect(result.has('madrid')).toBe(false)
  })

  it('includes a fuente entry per numeric field', () => {
    const result = parseIdealistaReport(csv, url, fecha)
    const campos = result.get('centro').fuentes.map((f) => f.campo)
    expect(campos).toContain('precioMedio')
    expect(campos).toContain('variacionAnual')
    expect(campos).toContain('variacionQuinquenal')
  })
})

describe('findIdealistaFile', () => {
  it('returns null when directory does not exist', () => {
    expect(findIdealistaFile('/nonexistent/path')).toBeNull()
  })

  it('returns null when no idealista-*.csv is present', () => {
    expect(findIdealistaFile(FIXTURES + '/subdir-that-doesnt-exist')).toBeNull()
  })
})
```

- [ ] **Step 3: Run to verify it fails**

```bash
npx vitest run __tests__/scripts/idealista-report.test.mjs
```

- [ ] **Step 4: Write implementation**

File: `scripts/sources/idealista-report.mjs`
```javascript
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { resolveSlug, DISTRITO_SLUGS } from './slugify.mjs'

const VALID_SLUGS  = new Set(DISTRITO_SLUGS.values())
const FUENTE_LABEL = 'Idealista — Informe trimestral de precios de vivienda en venta'

// Returns path of most-recent idealista-*.csv in sourcesDir, or null.
export function findIdealistaFile(sourcesDir) {
  let files
  try { files = readdirSync(sourcesDir) } catch { return null }
  const matches = files.filter((f) => /^idealista-.*\.csv$/.test(f)).sort().reverse()
  return matches.length > 0 ? join(sourcesDir, matches[0]) : null
}

// Reads most-recent Idealista CSV from sourcesDir and returns parsed data.
export function readIdealistaReport(sourcesDir, fecha) {
  const file = findIdealistaFile(sourcesDir)
  if (!file) return new Map()
  const csv = readFileSync(file, 'utf8')
  return parseIdealistaReport(csv, file, fecha ?? new Date().toISOString().slice(0, 10))
}

// Pure parser — accepts raw CSV text. Exported for testing.
export function parseIdealistaReport(csvText, url, fecha) {
  const lines = csvText.trim().split(/\r?\n/)
  if (lines.length < 2) return new Map()

  const sep     = lines[0].includes(';') ? ';' : ','
  const headers = lines[0].split(sep).map((h) => h.trim())

  const iPrecio    = findColKw(headers, ['Precio m²', 'Precio', 'Price'])
  const iVarAnual  = findColKw(headers, ['Var. anual', 'Var. 1 año', 'Anual'])
  const iVar5yr    = findColKw(headers, ['Var. 5 años', 'Var. 5', '5 años'])

  const result = new Map()
  for (let i = 1; i < lines.length; i++) {
    const cols   = lines[i].split(sep).map((c) => c.trim().replace(/"/g, ''))
    const slug   = resolveSlug(cols[0] ?? '')
    if (!VALID_SLUGS.has(slug)) continue

    const precioMedio         = parseNum(cols[iPrecio])
    const variacionAnual      = parseNum(cols[iVarAnual])
    const variacionQuinquenal = parseNum(cols[iVar5yr])

    const fuentes = []
    const addF = (campo) => fuentes.push({ campo, fuente: FUENTE_LABEL, url, fechaConsulta: fecha })
    if (precioMedio !== null)         addF('precioMedio')
    if (variacionAnual !== null)      addF('variacionAnual')
    if (variacionQuinquenal !== null) addF('variacionQuinquenal')

    result.set(slug, { precioMedio, variacionAnual, variacionQuinquenal, fuentes })
  }
  return result
}

function parseNum(str) {
  if (!str) return null
  const n = parseFloat(str.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

function findColKw(headers, keywords) {
  for (const kw of keywords) {
    const i = headers.findIndex((h) => h.includes(kw))
    if (i !== -1) return i
  }
  return -1
}
```

- [ ] **Step 5: Run tests**

```bash
npx vitest run __tests__/scripts/idealista-report.test.mjs
```
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add scripts/sources/idealista-report.mjs __tests__/scripts/idealista-report.test.mjs __tests__/scripts/fixtures/idealista-2026-Q1.csv
git commit -m "feat: add Idealista quarterly report CSV parser"
```

---

## Task 5: Merge logic and derived fields

**Files:**
- Create: `scripts/merge-distrito.mjs`
- Create: `__tests__/scripts/merge-distrito.test.mjs`

- [ ] **Step 1: Write failing test**

File: `__tests__/scripts/merge-distrito.test.mjs`
```javascript
import { describe, it, expect } from 'vitest'
import { mergeDistrito, calcDerived, buildDistritoRankings } from '../../scripts/merge-distrito.mjs'

const BASE = {
  codigo: '01', slug: 'centro', nombre: 'Centro',
  precioMedio: 8000, alquilerM2: 24, rentabilidadBrutaPct: 3.6,
  variacionAnual: 10, variacionQuinquenal: null, transaccionesUltimoAno: null,
  ranking: null, barrios: ['palacio'], perfil: 'texto', zonaTensionada: false,
  ultimaActualizacion: '2026-04', verified: true,
  fuentes: [{ campo: 'precioMedio', fuente: 'Old', url: 'x', fechaConsulta: '2026-01-01' }],
}

describe('mergeDistrito', () => {
  it('updates a field when source provides a new value', () => {
    const sources = { ayto: new Map([['centro', { alquilerM2: 22.5, fuentes: [{ campo: 'alquilerM2', fuente: 'A', url: 'u', fechaConsulta: '2026-05-19' }] }]]) }
    expect(mergeDistrito(BASE, sources).alquilerM2).toBe(22.5)
  })

  it('does not overwrite an existing value with null from source', () => {
    const sources = { ayto: new Map([['centro', { alquilerM2: null, fuentes: [] }]]) }
    expect(mergeDistrito(BASE, sources).alquilerM2).toBe(24)
  })

  it('appends new fuente entries without duplicating existing ones', () => {
    const newFuente = { campo: 'alquilerM2', fuente: 'A', url: 'u', fechaConsulta: '2026-05-19' }
    const sources = { ayto: new Map([['centro', { alquilerM2: 22.5, fuentes: [newFuente] }]]) }
    const result = mergeDistrito(BASE, sources)
    expect(result.fuentes.length).toBe(2)
    expect(result.fuentes.filter((f) => f.campo === 'alquilerM2').length).toBe(1)
  })

  it('does not add a duplicate fuente if same campo+fuente+fecha already in list', () => {
    const dup = { campo: 'precioMedio', fuente: 'Old', url: 'x', fechaConsulta: '2026-01-01' }
    const sources = { idealista: new Map([['centro', { precioMedio: 8100, variacionAnual: null, variacionQuinquenal: null, fuentes: [dup] }]]) }
    const result = mergeDistrito(BASE, sources)
    expect(result.fuentes.filter((f) => f.campo === 'precioMedio').length).toBe(1)
  })

  it('merges fields from multiple sources', () => {
    const sources = {
      ayto: new Map([['centro', { alquilerM2: 22.5, fuentes: [{ campo: 'alquilerM2', fuente: 'A', url: 'u1', fechaConsulta: '2026-05-19' }] }]]),
      idealista: new Map([['centro', { precioMedio: 8100, variacionAnual: 7.5, variacionQuinquenal: 35.0, fuentes: [
        { campo: 'precioMedio', fuente: 'I', url: 'u2', fechaConsulta: '2026-05-19' },
        { campo: 'variacionAnual', fuente: 'I', url: 'u2', fechaConsulta: '2026-05-19' },
        { campo: 'variacionQuinquenal', fuente: 'I', url: 'u2', fechaConsulta: '2026-05-19' },
      ]}]]),
    }
    const result = mergeDistrito(BASE, sources)
    expect(result.alquilerM2).toBeCloseTo(22.5)
    expect(result.precioMedio).toBe(8100)
    expect(result.variacionAnual).toBeCloseTo(7.5)
    expect(result.variacionQuinquenal).toBeCloseTo(35.0)
  })

  it('sets ultimaActualizacion to current YYYY-MM', () => {
    const sources = { ayto: new Map([['centro', { alquilerM2: 22.5, fuentes: [] }]]) }
    expect(mergeDistrito(BASE, sources).ultimaActualizacion).toMatch(/^\d{4}-\d{2}$/)
  })

  it('returns the distrito unchanged when no source has data for its slug', () => {
    const sources = { ayto: new Map([['latina', { alquilerM2: 15, fuentes: [] }]]) }
    const result = mergeDistrito(BASE, sources)
    expect(result.alquilerM2).toBe(24)
  })
})

describe('calcDerived', () => {
  it('calculates rentabilidadBrutaPct correctly', () => {
    const result = calcDerived({ ...BASE, precioMedio: 8000, alquilerM2: 20 })
    expect(result.rentabilidadBrutaPct).toBeCloseTo((20 * 12 / 8000) * 100, 2)
  })

  it('returns null when precioMedio is null', () => {
    expect(calcDerived({ ...BASE, precioMedio: null }).rentabilidadBrutaPct).toBeNull()
  })

  it('returns null when alquilerM2 is null', () => {
    expect(calcDerived({ ...BASE, alquilerM2: null }).rentabilidadBrutaPct).toBeNull()
  })
})

describe('buildDistritoRankings', () => {
  it('assigns ranking 1 to the most expensive district', () => {
    const ds = [
      { slug: 'centro',    precioMedio: 8000 },
      { slug: 'salamanca', precioMedio: 10000 },
      { slug: 'latina',    precioMedio: 3500 },
    ]
    const result = buildDistritoRankings(ds)
    expect(result.find((d) => d.slug === 'salamanca').ranking).toBe(1)
    expect(result.find((d) => d.slug === 'centro').ranking).toBe(2)
    expect(result.find((d) => d.slug === 'latina').ranking).toBe(3)
  })

  it('assigns null ranking when precioMedio is null', () => {
    const ds = [
      { slug: 'centro',  precioMedio: 8000 },
      { slug: 'unknown', precioMedio: null },
    ]
    expect(buildDistritoRankings(ds).find((d) => d.slug === 'unknown').ranking).toBeNull()
  })
})
```

- [ ] **Step 2: Run to verify it fails**

```bash
npx vitest run __tests__/scripts/merge-distrito.test.mjs
```

- [ ] **Step 3: Write implementation**

File: `scripts/merge-distrito.mjs`
```javascript
const MERGEABLE_FIELDS = [
  'precioMedio', 'alquilerM2', 'variacionAnual', 'variacionQuinquenal', 'transaccionesUltimoAno',
]

// Merges data from all sources into a single distrito object.
// sources: { ayto?, mitma?, idealista? } — each value is Map<slug, data>
export function mergeDistrito(current, sources) {
  let updated = { ...current }
  const newFuentes = [...(current.fuentes ?? [])]

  for (const sourceMap of Object.values(sources)) {
    if (!sourceMap) continue
    const data = sourceMap.get(current.slug)
    if (!data) continue

    for (const field of MERGEABLE_FIELDS) {
      if (data[field] != null) updated[field] = data[field]
    }

    for (const f of data.fuentes ?? []) {
      const dup = newFuentes.some(
        (e) => e.campo === f.campo && e.fuente === f.fuente && e.fechaConsulta === f.fechaConsulta
      )
      if (!dup) newFuentes.push(f)
    }
  }

  updated.fuentes = newFuentes
  updated.ultimaActualizacion = new Date().toISOString().slice(0, 7)
  return calcDerived(updated)
}

// Recalculates rentabilidadBrutaPct from precioMedio and alquilerM2.
export function calcDerived(d) {
  const renta =
    typeof d.precioMedio === 'number' && d.precioMedio > 0 &&
    typeof d.alquilerM2 === 'number'
      ? Math.round(((d.alquilerM2 * 12) / d.precioMedio) * 10000) / 100
      : null
  return { ...d, rentabilidadBrutaPct: renta }
}

// Assigns ranking (1 = most expensive). Districts with null precioMedio get null.
export function buildDistritoRankings(distritos) {
  const rankMap = new Map(
    [...distritos]
      .filter((d) => typeof d.precioMedio === 'number')
      .sort((a, b) => b.precioMedio - a.precioMedio)
      .map((d, i) => [d.slug, i + 1])
  )
  return distritos.map((d) => ({ ...d, ranking: rankMap.get(d.slug) ?? null }))
}
```

- [ ] **Step 4: Run tests**

```bash
npx vitest run __tests__/scripts/merge-distrito.test.mjs
```
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add scripts/merge-distrito.mjs __tests__/scripts/merge-distrito.test.mjs
git commit -m "feat: add distrito merge logic and derived field calculations"
```

---

## Task 6: Orchestrator — update-distritos.mjs

**Files:**
- Create: `scripts/update-distritos.mjs`

- [ ] **Step 1: Write orchestrator**

File: `scripts/update-distritos.mjs`
```javascript
#!/usr/bin/env node
// Fetches all sources and updates data/distritos.json.
// Aborts with a non-zero exit if any configured source fails — never writes partial data.
//
// Usage:
//   node scripts/update-distritos.mjs              # full update
//   node scripts/update-distritos.mjs --dry-run    # print to stdout, no write
//   node scripts/update-distritos.mjs --skip-ayto  # skip Ayuntamiento fetch (offline)
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fetchAytoPrecios }          from './sources/ayto-precios.mjs'
import { fetchMitmaTransacciones }   from './sources/mitma-transacciones.mjs'
import { readIdealistaReport }       from './sources/idealista-report.mjs'
import { mergeDistrito, buildDistritoRankings } from './merge-distrito.mjs'

const ROOT    = join(dirname(fileURLToPath(import.meta.url)), '..')
const D       = (p) => join(ROOT, p)
const SOURCES = D('data/_sources')

const DRY_RUN   = process.argv.includes('--dry-run')
const SKIP_AYTO = process.argv.includes('--skip-ayto')

// ── DATASET URLs — fill in after running scripts/probe-datos-madrid.mjs ──────
const AYTO_ALQUILER_URL     = process.env.AYTO_ALQUILER_URL ?? ''
const MITMA_TRANSACCIONES_URL = process.env.MITMA_URL       ?? ''
// ─────────────────────────────────────────────────────────────────────────────

const fecha = new Date().toISOString().slice(0, 10)

console.log('→ Loading current distritos.json...')
const distritos = JSON.parse(readFileSync(D('data/distritos.json'), 'utf8'))

console.log('→ Fetching sources...')

let aytoMap = new Map()
if (!SKIP_AYTO && AYTO_ALQUILER_URL) {
  console.log(`  Ayuntamiento alquiler: ${AYTO_ALQUILER_URL}`)
  aytoMap = await fetchAytoPrecios(AYTO_ALQUILER_URL, { fecha })
  console.log(`  → ${aytoMap.size} distritos`)
} else {
  console.log('  Ayuntamiento: skipped (set AYTO_ALQUILER_URL to enable)')
}

let mitmaMap = new Map()
if (MITMA_TRANSACCIONES_URL) {
  console.log(`  Mitma: ${MITMA_TRANSACCIONES_URL}`)
  mitmaMap = await fetchMitmaTransacciones(MITMA_TRANSACCIONES_URL, { fecha })
  console.log(`  → ${mitmaMap.size} distritos`)
} else {
  console.log('  Mitma: skipped (set MITMA_URL to enable)')
}

console.log(`  Idealista: scanning ${SOURCES}...`)
const idealistaMap = readIdealistaReport(SOURCES, fecha)
console.log(`  → ${idealistaMap.size} distritos`)

if (aytoMap.size === 0 && mitmaMap.size === 0 && idealistaMap.size === 0) {
  console.error('✗ No source returned data. Place idealista-*.csv in data/_sources/ or configure URL env vars.')
  process.exit(1)
}

console.log('→ Merging...')
const sources = { ayto: aytoMap, mitma: mitmaMap, idealista: idealistaMap }
let merged = distritos.map((d) => mergeDistrito(d, sources))
merged = buildDistritoRankings(merged)

const output = JSON.stringify(merged, null, 2) + '\n'

if (DRY_RUN) {
  process.stdout.write(output)
  console.error('\n✓ Dry run — file not written')
} else {
  writeFileSync(D('data/distritos.json'), output)
  console.log('✓ data/distritos.json updated')
  console.log('→ Run: npm run audit:data  to verify coherence')
}
```

- [ ] **Step 2: Smoke-test with fixture Idealista data only**

Copy the fixture so the script can find it:
```bash
cp __tests__/scripts/fixtures/idealista-2026-Q1.csv data/_sources/idealista-2026-Q1.csv
```
Then dry-run:
```bash
node scripts/update-distritos.mjs --dry-run --skip-ayto
```
Expected: JSON printed to stdout. All 21 districts have non-null `precioMedio`, `variacionAnual`, `variacionQuinquenal`. `alquilerM2` and `transaccionesUltimoAno` unchanged from current file.

- [ ] **Step 3: Commit**

```bash
git add scripts/update-distritos.mjs
git commit -m "feat: add update-distritos orchestrator"
```

---

## Task 7: Wire URLs, place real data, and run

**Files:**
- Modify: `package.json`
- Modify: `scripts/update-distritos.mjs` (fill in URLs)

- [ ] **Step 1: Add npm script**

In `package.json`, inside `"scripts"`, add:
```json
"update:distritos": "node scripts/update-distritos.mjs"
```

- [ ] **Step 2: Fill in dataset URLs**

After reviewing `data/_sources/DATASETS.md` from Task 0, update the two constants near the top of `scripts/update-distritos.mjs`:
```javascript
const AYTO_ALQUILER_URL       = 'https://datos.madrid.es/egob/catalogo/<real-id>.csv'
const MITMA_TRANSACCIONES_URL = ''   // leave empty if district-level data unavailable
```

- [ ] **Step 3: Replace fixture with real Idealista data**

Open `data/_sources/idealista-2026-Q1.csv` (downloaded in Task 0) and also update the test fixture to match:
```bash
cp data/_sources/idealista-2026-Q1.csv __tests__/scripts/fixtures/idealista-2026-Q1.csv
```
Run the Idealista tests to confirm the real file matches the expected format:
```bash
npx vitest run __tests__/scripts/idealista-report.test.mjs
```
If tests fail, adjust the fixture expectations in `__tests__/scripts/idealista-report.test.mjs` to match the actual column names and a sample of real values.

- [ ] **Step 4: Run full update**

```bash
npm run update:distritos
```
Expected output:
```
→ Loading current distritos.json...
→ Fetching sources...
  Ayuntamiento alquiler: https://datos.madrid.es/...
  → 21 distritos
  Idealista: scanning data/_sources...
  → 21 distritos
→ Merging...
✓ data/distritos.json updated
→ Run: npm run audit:data to verify coherence
```

- [ ] **Step 5: Run audit**

```bash
npm run audit:data
```
Expected: the `precio-incoherente` and `variacion-incoherente` criticals from `docs/audit-report.md` should be gone or reduced significantly once district prices are real.

- [ ] **Step 6: Run full test suite**

```bash
npm test
```
Expected: all existing tests plus new script tests pass.

- [ ] **Step 7: Commit everything**

```bash
git add package.json scripts/update-distritos.mjs data/distritos.json __tests__/scripts/fixtures/idealista-2026-Q1.csv
git commit -m "feat: populate distritos.json with real data from public sources"
```
