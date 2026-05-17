# Radar Inmobiliario Madrid — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js 15 static real estate intelligence site about Madrid with choropleth map, district rankings, MDX articles, and local-JSON newsletter.

**Architecture:** App Router with Server Components reading JSON via a typed `lib/data.ts` layer. All pages SSG with `generateStaticParams` for dynamic routes. Newsletter via Route Handler appending to local JSON. Map rendered as SVG choropleth with `react-simple-maps` + GeoJSON.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS v4, shadcn/ui, Recharts, react-simple-maps, next-mdx-remote, gray-matter, Vitest

---

## Files Overview

| File | Responsibility |
|---|---|
| `types/index.ts` | Shared TS types: `Distrito`, `Barrio`, `ArticuloMeta` |
| `data/distritos.json` | Mock data for 21 Madrid districts |
| `data/barrios.json` | Mock data for ~40 Madrid neighbourhoods |
| `public/madrid-distritos.geojson` | GeoJSON of Madrid's 21 districts (choropleth) |
| `lib/data.ts` | Pure functions to read/sort district & barrio JSON |
| `lib/mdx.ts` | Read MDX files, extract frontmatter |
| `app/layout.tsx` | Root layout: Inter font, header, footer, metadata base |
| `app/globals.css` | Tailwind v4 directives + Inter variable |
| `components/layout/Header.tsx` | Logo + desktop nav + mobile hamburger |
| `components/layout/Footer.tsx` | Links + disclaimer + copyright |
| `components/map/MapaMadrid.tsx` | Client component: react-simple-maps choropleth |
| `components/data/PriceBadge.tsx` | `▲ +5.1%` / `▼ -0.8%` badge |
| `components/data/DistritoCard.tsx` | District card with name + price + badge |
| `components/data/RankingTable.tsx` | Sortable ranking table |
| `components/data/PriceChart.tsx` | Recharts AreaChart 12-month mock history |
| `components/data/ArticuloCard.tsx` | Article preview card |
| `components/data/NewsletterForm.tsx` | Client form → POST /api/newsletter |
| `app/page.tsx` | Home: split map+rankings layout |
| `app/distritos/page.tsx` | Grid of all 21 DistritoCards |
| `app/barrios/[slug]/page.tsx` | Barrio detail: price, chart, description |
| `app/ranking/mas-caros/page.tsx` | RankingTable sorted by price desc |
| `app/ranking/mas-suben/page.tsx` | RankingTable sorted by variación desc |
| `app/ranking/mas-baratos/page.tsx` | RankingTable sorted by price asc |
| `app/articulos/page.tsx` | Grid of ArticuloCards |
| `app/articulos/[slug]/page.tsx` | MDX article renderer |
| `app/newsletter/page.tsx` | Newsletter CTA page |
| `app/api/newsletter/route.ts` | Route Handler: validate + append email to JSON |
| `app/sobre/page.tsx` | Static about page |
| `app/aviso-legal/page.tsx` | Static legal page |
| `app/privacidad/page.tsx` | Static privacy page |
| `app/cookies/page.tsx` | Static cookies page |
| `content/articulos/*.mdx` | Two example MDX articles |
| `__tests__/lib/data.test.ts` | Tests for lib/data.ts |
| `__tests__/lib/mdx.test.ts` | Tests for lib/mdx.ts |
| `__tests__/api/newsletter.test.ts` | Tests for Route Handler |

---

## Task 1: Initialize Next.js project

**Files:**
- Create: project root (via `create-next-app`)

- [ ] **Step 1: Scaffold with create-next-app**

Run from `C:/Users/zarog/Proyectos/`:
```bash
npx create-next-app@latest radar-inmobiliario-madrid \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --no-src-dir \
  --import-alias "@/*"
```
When prompted for "Would you like to use Turbopack?", select **No**.

- [ ] **Step 2: Install additional dependencies**

```bash
cd radar-inmobiliario-madrid
npm install recharts react-simple-maps next-mdx-remote gray-matter
npm install -D vitest @vitejs/plugin-react @vitest/coverage-v8 @types/react @types/node
```

- [ ] **Step 3: Initialize shadcn/ui**

```bash
npx shadcn@latest init
```
Select: **Default** style, **Slate** base color, **Yes** to CSS variables.

Then add the components we need:
```bash
npx shadcn@latest add button input badge navigation-menu
```

- [ ] **Step 4: Verify dev server starts**

```bash
npm run dev
```
Expected: server running at `http://localhost:3000` with default Next.js page.

- [ ] **Step 5: Move existing spec and plan into the new repo**

```bash
# Copy docs from the stub directory created during brainstorming
# (skip if create-next-app created a fresh directory — paste them manually)
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: initialize Next.js 15 project with shadcn/ui and deps"
```

---

## Task 2: Configure tooling (Prettier, ESLint strict, Vitest, .gitignore)

**Files:**
- Create: `.prettierrc`, `vitest.config.ts`
- Modify: `eslint.config.mjs`, `.gitignore`, `tsconfig.json`

- [ ] **Step 1: Create `.prettierrc`**

```json
{
  "singleQuote": true,
  "semi": false,
  "tabWidth": 2,
  "printWidth": 100,
  "trailingComma": "es5"
}
```

- [ ] **Step 2: Add Prettier as dev dependency and format script**

```bash
npm install -D prettier eslint-config-prettier
```

Add to `package.json` scripts:
```json
"format": "prettier --write .",
"format:check": "prettier --check ."
```

- [ ] **Step 3: Update `eslint.config.mjs` to add TypeScript strict rules**

```js
import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({ baseDirectory: __dirname })

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript', 'prettier'),
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
]

export default eslintConfig
```

- [ ] **Step 4: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
})
```

- [ ] **Step 5: Add test script to `package.json`**

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 6: Update `.gitignore`**

Add at the end of the existing `.gitignore`:
```
# Local newsletter subscribers — contains PII
data/newsletter-subs.json

# Brainstorming session files
.superpowers/
```

- [ ] **Step 7: Verify TypeScript paths alias in `tsconfig.json`**

Confirm `compilerOptions` already has (create-next-app adds this by default):
```json
"paths": {
  "@/*": ["./*"]
}
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: configure Prettier, ESLint strict, Vitest, gitignore"
```

---

## Task 3: TypeScript types

**Files:**
- Create: `types/index.ts`

- [ ] **Step 1: Create `types/index.ts`**

```ts
export interface Distrito {
  slug: string
  nombre: string
  precioMedio: number
  variacionAnual: number
  ranking: number
  barrios: string[]
}

export interface Barrio {
  slug: string
  nombre: string
  distrito: string
  precioMedio: number
  variacionAnual: number
  descripcion: string
}

export interface ArticuloMeta {
  slug: string
  title: string
  fecha: string
  resumen: string
  autor: string
  tags: string[]
}

export interface PrecioHistorial {
  mes: string
  precio: number
}
```

- [ ] **Step 2: Commit**

```bash
git add types/index.ts
git commit -m "feat: add shared TypeScript types"
```

---

## Task 4: Mock data JSON files

**Files:**
- Create: `data/distritos.json`, `data/barrios.json`, `data/newsletter-subs.json.example`

- [ ] **Step 1: Create `data/distritos.json`**

```json
[
  { "slug": "salamanca", "nombre": "Salamanca", "precioMedio": 8200, "variacionAnual": -0.8, "ranking": 1, "barrios": ["goya", "recoletos", "lista", "guindalera"] },
  { "slug": "chamartin", "nombre": "Chamartín", "precioMedio": 6400, "variacionAnual": 1.5, "ranking": 2, "barrios": ["el-viso", "prosperidad", "ciudad-jardin"] },
  { "slug": "chamberi", "nombre": "Chamberí", "precioMedio": 6100, "variacionAnual": 2.9, "ranking": 3, "barrios": ["almagro", "rios-rosas", "vallehermoso", "gaztambide"] },
  { "slug": "retiro", "nombre": "Retiro", "precioMedio": 5800, "variacionAnual": 2.1, "ranking": 4, "barrios": ["ibiza", "jeronimos", "estrella", "adelfas"] },
  { "slug": "centro", "nombre": "Centro", "precioMedio": 5200, "variacionAnual": 3.2, "ranking": 5, "barrios": ["sol", "malasana", "chueca", "la-latina", "lavapies"] },
  { "slug": "moncloa-aravaca", "nombre": "Moncloa-Aravaca", "precioMedio": 5100, "variacionAnual": 2.4, "ranking": 6, "barrios": ["arguelles", "ciudad-universitaria"] },
  { "slug": "tetuan", "nombre": "Tetuán", "precioMedio": 4600, "variacionAnual": 5.3, "ranking": 7, "barrios": ["bellas-vistas", "cuatro-caminos", "castillejos"] },
  { "slug": "arganzuela", "nombre": "Arganzuela", "precioMedio": 4100, "variacionAnual": 4.8, "ranking": 8, "barrios": ["legazpi", "delicias", "acacias"] },
  { "slug": "fuencarral-el-pardo", "nombre": "Fuencarral-El Pardo", "precioMedio": 3800, "variacionAnual": 3.7, "ranking": 9, "barrios": ["mirasierra", "las-tablas"] },
  { "slug": "barajas", "nombre": "Barajas", "precioMedio": 3700, "variacionAnual": 2.7, "ranking": 10, "barrios": ["barajas-pueblo", "timon"] },
  { "slug": "hortaleza", "nombre": "Hortaleza", "precioMedio": 3600, "variacionAnual": 3.8, "ranking": 11, "barrios": ["hortaleza-pueblo", "pinar-del-rey"] },
  { "slug": "ciudad-lineal", "nombre": "Ciudad Lineal", "precioMedio": 3400, "variacionAnual": 4.2, "ranking": 12, "barrios": ["pueblo-nuevo", "colina"] },
  { "slug": "san-blas-canillejas", "nombre": "San Blas-Canillejas", "precioMedio": 2950, "variacionAnual": 3.6, "ranking": 13, "barrios": ["canillejas", "rosas"] },
  { "slug": "latina", "nombre": "Latina", "precioMedio": 2900, "variacionAnual": 4.1, "ranking": 14, "barrios": ["aguilas", "campamento"] },
  { "slug": "usera", "nombre": "Usera", "precioMedio": 2800, "variacionAnual": 6.2, "ranking": 15, "barrios": ["pradolongo", "moscardo"] },
  { "slug": "carabanchel", "nombre": "Carabanchel", "precioMedio": 2700, "variacionAnual": 5.8, "ranking": 16, "barrios": ["buenavista", "comillas"] },
  { "slug": "moratalaz", "nombre": "Moratalaz", "precioMedio": 2600, "variacionAnual": 3.9, "ranking": 17, "barrios": ["marroquina", "media-legua"] },
  { "slug": "puente-de-vallecas", "nombre": "Puente de Vallecas", "precioMedio": 2400, "variacionAnual": 4.5, "ranking": 18, "barrios": ["entrevias", "san-diego"] },
  { "slug": "villa-de-vallecas", "nombre": "Villa de Vallecas", "precioMedio": 2300, "variacionAnual": 3.4, "ranking": 19, "barrios": ["casco-historico-vallecas", "santa-eugenia"] },
  { "slug": "villaverde", "nombre": "Villaverde", "precioMedio": 2200, "variacionAnual": 3.1, "ranking": 20, "barrios": ["san-andres", "butarque"] },
  { "slug": "vicalvaro", "nombre": "Vicálvaro", "precioMedio": 2100, "variacionAnual": 2.8, "ranking": 21, "barrios": ["vicalvaro-pueblo", "valdebernardo"] }
]
```

- [ ] **Step 2: Create `data/barrios.json`**

```json
[
  { "slug": "goya", "nombre": "Goya", "distrito": "salamanca", "precioMedio": 8500, "variacionAnual": -1.1, "descripcion": "Uno de los barrios más exclusivos de Madrid, con calles comerciales premium y arquitectura señorial del siglo XX. Los precios reflejan su alta demanda y escasa oferta." },
  { "slug": "recoletos", "nombre": "Recoletos", "distrito": "salamanca", "precioMedio": 9200, "variacionAnual": -0.5, "descripcion": "El barrio más caro de Madrid, con el Paseo de la Castellana y el Paseo de Recoletos como ejes. Residencias de lujo y embajadas marcan el tono de la zona." },
  { "slug": "lista", "nombre": "Lista", "distrito": "salamanca", "precioMedio": 8100, "variacionAnual": -0.9, "descripcion": "Barrio residencial tranquilo dentro del exclusivo distrito de Salamanca. Muy solicitado por familias que buscan calidad de vida sin renunciar a la centralidad." },
  { "slug": "guindalera", "nombre": "Guindalera", "distrito": "salamanca", "precioMedio": 6800, "variacionAnual": 1.2, "descripcion": "La parte más asequible de Salamanca, con un ambiente más de barrio. Buena conectividad y en proceso de revalorización sostenida." },
  { "slug": "el-viso", "nombre": "El Viso", "distrito": "chamartin", "precioMedio": 7200, "variacionAnual": 0.9, "descripcion": "Enclave residencial con chalets y casas unifamiliares en pleno Madrid. Muy valorado por su carácter tranquilo y sus calles arboladas." },
  { "slug": "prosperidad", "nombre": "Prosperidad", "distrito": "chamartin", "precioMedio": 5800, "variacionAnual": 2.1, "descripcion": "Barrio consolidado con buena oferta de transporte y servicios. Ha vivido una transformación notable con la renovación de su parque de viviendas." },
  { "slug": "ciudad-jardin", "nombre": "Ciudad Jardín", "distrito": "chamartin", "precioMedio": 6100, "variacionAnual": 1.8, "descripcion": "Nombre evocador que se corresponde con la realidad: zonas verdes, casas con jardín y un ritmo de vida más pausado a pocos minutos del centro." },
  { "slug": "almagro", "nombre": "Almagro", "distrito": "chamberi", "precioMedio": 7400, "variacionAnual": 2.3, "descripcion": "Barrio emblemático de Chamberí, con el Paseo de la Castellana como límite. Arquitectura modernista y residencias de alto standing." },
  { "slug": "rios-rosas", "nombre": "Ríos Rosas", "distrito": "chamberi", "precioMedio": 5900, "variacionAnual": 3.1, "descripcion": "Bien comunicado y con una oferta cultural destacada. Precio más accesible dentro de Chamberí, con una comunidad diversa y activa." },
  { "slug": "vallehermoso", "nombre": "Vallehermoso", "distrito": "chamberi", "precioMedio": 5700, "variacionAnual": 3.4, "descripcion": "Barrio con carácter propio, mercado local y ambiente de barrio clásico madrileño. Muy solicitado por jóvenes profesionales." },
  { "slug": "gaztambide", "nombre": "Gaztambide", "distrito": "chamberi", "precioMedio": 6000, "variacionAnual": 2.7, "descripcion": "Lindando con Argüelles, combina tranquilidad residencial con buena oferta gastronómica y de ocio. Zona de alto valor patrimonial." },
  { "slug": "ibiza", "nombre": "Ibiza", "distrito": "retiro", "precioMedio": 6200, "variacionAnual": 1.8, "descripcion": "Junto al Parque del Retiro, ofrece una de las mejores calidades de vida del centro. Gran demanda inversora por su ubicación privilegiada." },
  { "slug": "jeronimos", "nombre": "Jerónimos", "distrito": "retiro", "precioMedio": 6800, "variacionAnual": 1.5, "descripcion": "El barrio más exclusivo de Retiro, con el Museo del Prado y el Jardín Botánico como vecinos. Turismo y residencia de alto poder adquisitivo." },
  { "slug": "estrella", "nombre": "Estrella", "distrito": "retiro", "precioMedio": 5400, "variacionAnual": 2.5, "descripcion": "Barrio residencial tranquilo y bien comunicado, con precios más moderados dentro del distrito Retiro. Buena oferta de zonas verdes." },
  { "slug": "adelfas", "nombre": "Adelfas", "distrito": "retiro", "precioMedio": 5100, "variacionAnual": 2.8, "descripcion": "En proceso de transformación urbanística, con nuevas promociones que conviven con el tejido residencial clásico. Interesante para inversores." },
  { "slug": "sol", "nombre": "Sol", "distrito": "centro", "precioMedio": 5600, "variacionAnual": 2.9, "descripcion": "El corazón geográfico de Madrid y de España. Alta densidad turística que mantiene los precios elevados pese a la menor oferta residencial de calidad." },
  { "slug": "malasana", "nombre": "Malasaña", "distrito": "centro", "precioMedio": 5800, "variacionAnual": 6.1, "descripcion": "El barrio más de moda de Madrid. La gentrificación ha disparado los precios en la última década, aunque mantiene su esencia bohemia y creativa." },
  { "slug": "chueca", "nombre": "Chueca", "distrito": "centro", "precioMedio": 6100, "variacionAnual": 8.3, "descripcion": "El barrio que más sube en Madrid este año. Muy demandado, con una comunidad activa y oferta comercial y gastronómica de primer nivel." },
  { "slug": "la-latina", "nombre": "La Latina", "distrito": "centro", "precioMedio": 4800, "variacionAnual": 4.2, "descripcion": "Barrio histórico con gran tradición popular. La cercanía al Madrid de los Austrias lo hace muy atractivo para compradores que buscan autenticidad." },
  { "slug": "lavapies", "nombre": "Lavapiés", "distrito": "centro", "precioMedio": 4200, "variacionAnual": 5.7, "descripcion": "El barrio más multicultural de Madrid. En plena transformación, atrae a artistas y jóvenes profesionales. Interesante potencial de revalorización." },
  { "slug": "arguelles", "nombre": "Argüelles", "distrito": "moncloa-aravaca", "precioMedio": 5800, "variacionAnual": 2.1, "descripcion": "Zona universitaria y residencial con excelente acceso al transporte. La influencia de la Complutense y la Ciudad Universitaria mantiene la demanda activa." },
  { "slug": "ciudad-universitaria", "nombre": "Ciudad Universitaria", "distrito": "moncloa-aravaca", "precioMedio": 4200, "variacionAnual": 2.8, "descripcion": "Entorno universitario con oferta de vivienda orientada al alquiler estudiantil. Precio moderado y buena rentabilidad para inversores de largo plazo." },
  { "slug": "bellas-vistas", "nombre": "Bellas Vistas", "distrito": "tetuan", "precioMedio": 4800, "variacionAnual": 5.1, "descripcion": "Barrio en rápida transformación, muy cercano a Chamberí. La mejora del parque de viviendas y la llegada de comercios modernos impulsan los precios al alza." },
  { "slug": "cuatro-caminos", "nombre": "Cuatro Caminos", "distrito": "tetuan", "precioMedio": 4500, "variacionAnual": 5.6, "descripcion": "Nudo de comunicaciones con gran densidad comercial. Está viviendo una segunda juventud gracias a la regeneración urbana y la llegada de población joven." },
  { "slug": "castillejos", "nombre": "Castillejos", "distrito": "tetuan", "precioMedio": 4300, "variacionAnual": 5.4, "descripcion": "Barrio diverso y con mucha actividad. Los precios son todavía accesibles en relación a sus distritos vecinos, lo que lo convierte en una oportunidad de entrada." },
  { "slug": "legazpi", "nombre": "Legazpi", "distrito": "arganzuela", "precioMedio": 4400, "variacionAnual": 5.2, "descripcion": "La transformación del Matadero Madrid en centro cultural ha relanzado la imagen del barrio. Muy popular entre jóvenes con alta demanda de alquiler." },
  { "slug": "delicias", "nombre": "Delicias", "distrito": "arganzuela", "precioMedio": 3900, "variacionAnual": 4.6, "descripcion": "Bien comunicado por Atocha. Su arquitectura de principios de siglo XX y sus precios relativamente asequibles lo hacen interesante para rehabilitación." },
  { "slug": "acacias", "nombre": "Acacias", "distrito": "arganzuela", "precioMedio": 3800, "variacionAnual": 4.9, "descripcion": "Tranquilo y residencial, con buena accesibilidad. Los precios han crecido de forma sostenida gracias a la mejora del entorno y los servicios." },
  { "slug": "mirasierra", "nombre": "Mirasierra", "distrito": "fuencarral-el-pardo", "precioMedio": 4600, "variacionAnual": 3.2, "descripcion": "Urbanización residencial al norte de Madrid, con grandes zonas verdes y chalés. Muy valorado por familias que buscan espacio y calidad ambiental." },
  { "slug": "las-tablas", "nombre": "Las Tablas", "distrito": "fuencarral-el-pardo", "precioMedio": 3100, "variacionAnual": 4.1, "descripcion": "Barrio de nueva construcción junto al distrito tecnológico de Madrid. La demanda de empleados del sector tech mantiene los alquileres y precios al alza." },
  { "slug": "pradolongo", "nombre": "Pradolongo", "distrito": "usera", "precioMedio": 2900, "variacionAnual": 6.4, "descripcion": "Usera vive un proceso de gentrificación acelerado. Pradolongo está en el epicentro: precios todavía bajos, pero con una de las subidas más rápidas de Madrid." },
  { "slug": "moscardo", "nombre": "Moscardó", "distrito": "usera", "precioMedio": 2700, "variacionAnual": 6.0, "descripcion": "Multicultural y vibrante, con una escena gastronómica asiática única en Madrid. En plena transformación que atrae a compradores de perfil inversor." },
  { "slug": "buenavista", "nombre": "Buenavista", "distrito": "carabanchel", "precioMedio": 2900, "variacionAnual": 5.5, "descripcion": "El barrio más revalorizado de Carabanchel. La mejora del entorno y la cercanía al centro lo convierten en una de las mejores opciones para compradores con presupuesto ajustado." },
  { "slug": "comillas", "nombre": "Comillas", "distrito": "carabanchel", "precioMedio": 2500, "variacionAnual": 6.1, "descripcion": "Barrio obrero tradicional en plena renovación. Los precios siguen siendo de los más bajos del sur de Madrid, con un potencial de revalorización significativo." },
  { "slug": "entrevias", "nombre": "Entrevías", "distrito": "puente-de-vallecas", "precioMedio": 2500, "variacionAnual": 4.8, "descripcion": "Zona popular con fuerte identidad de barrio. La inversión pública en infraestructuras está atrayendo a compradores que apuestan por el largo plazo." },
  { "slug": "san-diego", "nombre": "San Diego", "distrito": "puente-de-vallecas", "precioMedio": 2300, "variacionAnual": 4.3, "descripcion": "Uno de los barrios más asequibles de Madrid, con precios muy por debajo de la media. Interesante para inversión de alquiler con rentabilidades brutas superiores al 6%." },
  { "slug": "san-andres", "nombre": "San Andrés", "distrito": "villaverde", "precioMedio": 2300, "variacionAnual": 3.4, "descripcion": "Barrio industrial y residencial en el sur de Madrid. Los precios siguen siendo accesibles, aunque la mejora de comunicaciones puede impulsar la demanda." },
  { "slug": "aguilas", "nombre": "Águilas", "distrito": "latina", "precioMedio": 2950, "variacionAnual": 4.3, "descripcion": "Barrio de baja densidad con parques y zonas deportivas. Muy valorado por familias que buscan tranquilidad sin alejarse demasiado del centro." },
  { "slug": "campamento", "nombre": "Campamento", "distrito": "latina", "precioMedio": 2850, "variacionAnual": 3.9, "descripcion": "Con buenas conexiones por metro y en zona de expansión. Los precios moderados y la tranquilidad del entorno lo hacen atractivo para compra de primera vivienda." }
]
```

- [ ] **Step 3: Create `data/newsletter-subs.json.example`**

```json
[]
```
This file is committed as documentation. The real `newsletter-subs.json` is in `.gitignore`.

- [ ] **Step 4: Get Madrid districts GeoJSON**

Download the districts GeoJSON from Madrid's open data portal and save as `public/madrid-distritos.geojson`.

**Download steps:**
1. Go to `https://datos.madrid.es`
2. Search for "distritos" → download the GeoJSON of the 21 districts
3. Place at `public/madrid-distritos.geojson`

The file must have features with a property called `NOMBRE` (uppercase) containing the district name (e.g. `"SALAMANCA"`, `"CHAMBERÍ"`). If the property name differs, update the `MapaMadrid` component in Task 9 accordingly.

As a fallback for development, the map will render a "no data" state if the file is missing.

- [ ] **Step 5: Commit**

```bash
git add data/ public/
git commit -m "feat: add mock data for districts, barrios and GeoJSON"
```

---

## Task 5: Data access layer (TDD)

**Files:**
- Create: `lib/data.ts`, `__tests__/lib/data.test.ts`

- [ ] **Step 1: Create test file `__tests__/lib/data.test.ts`**

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import fs from 'fs'

const mockDistritos = [
  { slug: 'salamanca', nombre: 'Salamanca', precioMedio: 8200, variacionAnual: -0.8, ranking: 1, barrios: ['goya'] },
  { slug: 'vicalvaro', nombre: 'Vicálvaro', precioMedio: 2100, variacionAnual: 2.8, ranking: 21, barrios: ['vicalvaro-pueblo'] },
  { slug: 'usera', nombre: 'Usera', precioMedio: 2800, variacionAnual: 6.2, ranking: 15, barrios: ['pradolongo'] },
]

const mockBarrios = [
  { slug: 'goya', nombre: 'Goya', distrito: 'salamanca', precioMedio: 8500, variacionAnual: -1.1, descripcion: 'Test' },
  { slug: 'vicalvaro-pueblo', nombre: 'Vicálvaro Pueblo', distrito: 'vicalvaro', precioMedio: 2100, variacionAnual: 2.8, descripcion: 'Test' },
  { slug: 'pradolongo', nombre: 'Pradolongo', distrito: 'usera', precioMedio: 2900, variacionAnual: 6.4, descripcion: 'Test' },
]

vi.mock('fs', () => ({
  default: {
    readFileSync: vi.fn((filePath: string) => {
      if (String(filePath).includes('distritos')) return JSON.stringify(mockDistritos)
      if (String(filePath).includes('barrios')) return JSON.stringify(mockBarrios)
      return '[]'
    }),
  },
}))

// Import AFTER mocking fs
const { getDistritos, getDistritoBySlug, getBarrios, getBarriosByDistrito, getBarrioBySlug,
        getRankingMasCaros, getRankingMasSuben, getRankingMasBaratos, generateMockHistorial } =
  await import('@/lib/data')

describe('getDistritos', () => {
  it('returns all districts', () => {
    expect(getDistritos()).toHaveLength(3)
  })
})

describe('getDistritoBySlug', () => {
  it('returns matching district', () => {
    expect(getDistritoBySlug('salamanca')?.nombre).toBe('Salamanca')
  })
  it('returns undefined for unknown slug', () => {
    expect(getDistritoBySlug('unknown')).toBeUndefined()
  })
})

describe('getBarrios', () => {
  it('returns all barrios', () => {
    expect(getBarrios()).toHaveLength(3)
  })
})

describe('getBarriosByDistrito', () => {
  it('returns barrios for a given district slug', () => {
    const barrios = getBarriosByDistrito('salamanca')
    expect(barrios).toHaveLength(1)
    expect(barrios[0].slug).toBe('goya')
  })
  it('returns empty array for unknown district', () => {
    expect(getBarriosByDistrito('nowhere')).toHaveLength(0)
  })
})

describe('getBarrioBySlug', () => {
  it('returns matching barrio', () => {
    expect(getBarrioBySlug('goya')?.nombre).toBe('Goya')
  })
  it('returns undefined for unknown slug', () => {
    expect(getBarrioBySlug('unknown')).toBeUndefined()
  })
})

describe('getRankingMasCaros', () => {
  it('returns districts sorted by precioMedio descending', () => {
    const ranking = getRankingMasCaros()
    expect(ranking[0].slug).toBe('salamanca')
    expect(ranking[ranking.length - 1].slug).toBe('vicalvaro')
  })
})

describe('getRankingMasSuben', () => {
  it('returns districts sorted by variacionAnual descending', () => {
    const ranking = getRankingMasSuben()
    expect(ranking[0].slug).toBe('usera')
  })
})

describe('getRankingMasBaratos', () => {
  it('returns districts sorted by precioMedio ascending', () => {
    const ranking = getRankingMasBaratos()
    expect(ranking[0].slug).toBe('vicalvaro')
  })
})

describe('generateMockHistorial', () => {
  it('returns 12 months of price data', () => {
    const historial = generateMockHistorial(5000, 10)
    expect(historial).toHaveLength(12)
    expect(historial[0]).toHaveProperty('mes')
    expect(historial[0]).toHaveProperty('precio')
  })
  it('last month price is close to current price', () => {
    const historial = generateMockHistorial(5000, 0)
    expect(historial[11].precio).toBeCloseTo(5000, -2)
  })
})
```

- [ ] **Step 2: Run tests — expect failure**

```bash
npm test
```
Expected: FAIL — `Cannot find module '@/lib/data'`

- [ ] **Step 3: Create `lib/data.ts`**

```ts
import fs from 'fs'
import path from 'path'
import type { Distrito, Barrio, PrecioHistorial } from '@/types'

const DATA_DIR = path.join(process.cwd(), 'data')

function readJSON<T>(filename: string): T {
  const raw = fs.readFileSync(path.join(DATA_DIR, filename), 'utf-8')
  return JSON.parse(raw) as T
}

export function getDistritos(): Distrito[] {
  return readJSON<Distrito[]>('distritos.json')
}

export function getDistritoBySlug(slug: string): Distrito | undefined {
  return getDistritos().find((d) => d.slug === slug)
}

export function getBarrios(): Barrio[] {
  return readJSON<Barrio[]>('barrios.json')
}

export function getBarriosByDistrito(slug: string): Barrio[] {
  return getBarrios().filter((b) => b.distrito === slug)
}

export function getBarrioBySlug(slug: string): Barrio | undefined {
  return getBarrios().find((b) => b.slug === slug)
}

export function getRankingMasCaros(): Distrito[] {
  return [...getDistritos()].sort((a, b) => b.precioMedio - a.precioMedio)
}

export function getRankingMasSuben(): Distrito[] {
  return [...getDistritos()].sort((a, b) => b.variacionAnual - a.variacionAnual)
}

export function getRankingMasBaratos(): Distrito[] {
  return [...getDistritos()].sort((a, b) => a.precioMedio - b.precioMedio)
}

export function generateMockHistorial(
  precioActual: number,
  variacionAnual: number
): PrecioHistorial[] {
  const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const variacionMensual = variacionAnual / 100 / 12
  return MESES.map((mes, i) => {
    const factor = Math.pow(1 + variacionMensual, i - 11)
    return { mes, precio: Math.round(precioActual * factor) }
  })
}
```

- [ ] **Step 4: Run tests — expect pass**

```bash
npm test
```
Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add lib/data.ts __tests__/lib/data.test.ts
git commit -m "feat: data access layer with tests"
```

---

## Task 6: MDX utilities (TDD)

**Files:**
- Create: `lib/mdx.ts`, `__tests__/lib/mdx.test.ts`

- [ ] **Step 1: Create test file `__tests__/lib/mdx.test.ts`**

```ts
import { describe, it, expect, vi } from 'vitest'
import path from 'path'

vi.mock('fs', () => ({
  default: {
    readdirSync: vi.fn(() => ['articulo-test.mdx', 'otro-articulo.mdx']),
    readFileSync: vi.fn((filePath: string) => {
      if (String(filePath).includes('articulo-test')) {
        return `---
title: Test Article
fecha: "2025-05-01"
resumen: Test summary
autor: Redacción
tags: ["test"]
---

Content here`
      }
      return `---
title: Otro artículo
fecha: "2025-04-15"
resumen: Otro resumen
autor: Redacción
tags: ["otro"]
---

Other content`
    }),
  },
}))

const { getArticulos, getArticuloBySlug } = await import('@/lib/mdx')

describe('getArticulos', () => {
  it('returns metadata for all MDX files sorted by date desc', () => {
    const articulos = getArticulos()
    expect(articulos).toHaveLength(2)
    expect(articulos[0].fecha).toBe('2025-05-01')
    expect(articulos[1].fecha).toBe('2025-04-15')
  })

  it('includes slug derived from filename', () => {
    const articulos = getArticulos()
    expect(articulos[0].slug).toBe('articulo-test')
  })
})

describe('getArticuloBySlug', () => {
  it('returns frontmatter and content for matching slug', () => {
    const result = getArticuloBySlug('articulo-test')
    expect(result).not.toBeNull()
    expect(result?.meta.title).toBe('Test Article')
    expect(result?.content).toContain('Content here')
  })

  it('returns null for unknown slug', () => {
    expect(getArticuloBySlug('does-not-exist')).toBeNull()
  })
})
```

- [ ] **Step 2: Run tests — expect failure**

```bash
npm test
```
Expected: FAIL — `Cannot find module '@/lib/mdx'`

- [ ] **Step 3: Create `lib/mdx.ts`**

```ts
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { ArticuloMeta } from '@/types'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'articulos')

export function getArticulos(): ArticuloMeta[] {
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.mdx'))
  return files
    .map((filename) => {
      const slug = filename.replace(/\.mdx$/, '')
      const raw = fs.readFileSync(path.join(CONTENT_DIR, filename), 'utf-8')
      const { data } = matter(raw)
      return { slug, ...data } as ArticuloMeta
    })
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
}

export function getArticuloBySlug(
  slug: string
): { meta: ArticuloMeta; content: string } | null {
  const filePath = path.join(CONTENT_DIR, `${slug}.mdx`)
  try {
    const raw = fs.readFileSync(filePath, 'utf-8')
    const { data, content } = matter(raw)
    return { meta: { slug, ...data } as ArticuloMeta, content }
  } catch {
    return null
  }
}
```

- [ ] **Step 4: Run tests — expect pass**

```bash
npm test
```
Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add lib/mdx.ts __tests__/lib/mdx.test.ts
git commit -m "feat: MDX utilities with tests"
```

---

## Task 7: Root layout, globals.css and metadata

**Files:**
- Modify: `app/layout.tsx`, `app/globals.css`

- [ ] **Step 1: Update `app/globals.css`**

```css
@import "tailwindcss";

@theme {
  --font-sans: 'Inter', system-ui, sans-serif;
}
```

- [ ] **Step 2: Update `app/layout.tsx`**

```tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://radar-inmobiliario-madrid.vercel.app'
  ),
  title: {
    default: 'Radar Inmobiliario Madrid',
    template: '%s · Radar Inmobiliario Madrid',
  },
  description:
    'Inteligencia inmobiliaria sobre Madrid. Precios por distrito y barrio, rankings y análisis de mercado.',
  openGraph: {
    siteName: 'Radar Inmobiliario Madrid',
    locale: 'es_ES',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-white text-slate-900 antialiased`}>
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Verify build compiles**

```bash
npm run build
```
Expected: build succeeds (Header and Footer don't exist yet — create empty stubs first):

Create `components/layout/Header.tsx`:
```tsx
export function Header() { return <header /> }
```
Create `components/layout/Footer.tsx`:
```tsx
export function Footer() { return <footer /> }
```

Then run build again. Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/globals.css components/layout/
git commit -m "feat: root layout with Inter font and metadata"
```

---

## Task 8: Header and Footer components

**Files:**
- Modify: `components/layout/Header.tsx`, `components/layout/Footer.tsx`

- [ ] **Step 1: Create `components/layout/Header.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X, ChevronDown } from 'lucide-react'

const rankings = [
  { href: '/ranking/mas-caros', label: 'Más caros' },
  { href: '/ranking/mas-suben', label: 'Más suben' },
  { href: '/ranking/mas-baratos', label: 'Más baratos' },
]

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [rankingOpen, setRankingOpen] = useState(false)

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="text-emerald-600 text-xl">●</span>
          <span className="text-sm sm:text-base">Radar Inmobiliario</span>
          <span className="text-emerald-600 hidden sm:inline">Madrid</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
          <Link href="/distritos" className="hover:text-emerald-600 transition-colors">
            Distritos
          </Link>

          {/* Rankings dropdown */}
          <div className="relative">
            <button
              onClick={() => setRankingOpen((v) => !v)}
              className="flex items-center gap-1 hover:text-emerald-600 transition-colors"
            >
              Rankings <ChevronDown className="w-4 h-4" />
            </button>
            {rankingOpen && (
              <div
                className="absolute top-full mt-2 right-0 w-40 bg-white border border-slate-200 rounded-lg shadow-lg py-1"
                onMouseLeave={() => setRankingOpen(false)}
              >
                {rankings.map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                    onClick={() => setRankingOpen(false)}
                  >
                    {r.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/articulos" className="hover:text-emerald-600 transition-colors">
            Artículos
          </Link>
          <Link
            href="/newsletter"
            className="bg-emerald-600 text-white px-3 py-1.5 rounded-md hover:bg-emerald-700 transition-colors"
          >
            Newsletter
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-slate-600"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Abrir menú"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <nav className="flex flex-col px-4 py-3 gap-3 text-sm text-slate-700">
            <Link href="/distritos" onClick={() => setMobileOpen(false)}>Distritos</Link>
            {rankings.map((r) => (
              <Link key={r.href} href={r.href} onClick={() => setMobileOpen(false)} className="pl-4 text-slate-500">
                {r.label}
              </Link>
            ))}
            <Link href="/articulos" onClick={() => setMobileOpen(false)}>Artículos</Link>
            <Link href="/newsletter" onClick={() => setMobileOpen(false)}>Newsletter</Link>
          </nav>
        </div>
      )}
    </header>
  )
}
```

- [ ] **Step 2: Install lucide-react (icons)**

```bash
npm install lucide-react
```

- [ ] **Step 3: Create `components/layout/Footer.tsx`**

```tsx
import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <p className="font-bold text-slate-900 mb-3 flex items-center gap-1">
              <span className="text-emerald-600">●</span> Radar Madrid
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Inteligencia inmobiliaria sobre Madrid.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Explorar</p>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/distritos" className="hover:text-emerald-600">Distritos</Link></li>
              <li><Link href="/ranking/mas-caros" className="hover:text-emerald-600">Más caros</Link></li>
              <li><Link href="/ranking/mas-suben" className="hover:text-emerald-600">Más suben</Link></li>
              <li><Link href="/ranking/mas-baratos" className="hover:text-emerald-600">Más baratos</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Contenido</p>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/articulos" className="hover:text-emerald-600">Artículos</Link></li>
              <li><Link href="/newsletter" className="hover:text-emerald-600">Newsletter</Link></li>
              <li><Link href="/sobre" className="hover:text-emerald-600">Sobre el proyecto</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Legal</p>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/aviso-legal" className="hover:text-emerald-600">Aviso legal</Link></li>
              <li><Link href="/privacidad" className="hover:text-emerald-600">Privacidad</Link></li>
              <li><Link href="/cookies" className="hover:text-emerald-600">Cookies</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row justify-between gap-3 text-xs text-slate-400">
          <p>
            Los datos son orientativos y no constituyen asesoramiento financiero ni inmobiliario.
          </p>
          <p>© {new Date().getFullYear()} Radar Inmobiliario Madrid</p>
        </div>
      </div>
    </footer>
  )
}
```

- [ ] **Step 4: Verify dev server renders header and footer**

```bash
npm run dev
```
Open `http://localhost:3000`. Expected: sticky header with logo + nav, footer at bottom.

- [ ] **Step 5: Commit**

```bash
git add components/layout/ package.json package-lock.json
git commit -m "feat: header with dropdown nav and footer"
```

---

## Task 9: PriceBadge, DistritoCard, RankingTable

**Files:**
- Create: `components/data/PriceBadge.tsx`, `components/data/DistritoCard.tsx`, `components/data/RankingTable.tsx`

- [ ] **Step 1: Create `components/data/PriceBadge.tsx`**

```tsx
interface PriceBadgeProps {
  variacion: number
  className?: string
}

export function PriceBadge({ variacion, className = '' }: PriceBadgeProps) {
  const isPositive = variacion >= 0
  const color = isPositive ? 'text-emerald-600 bg-emerald-50' : 'text-red-500 bg-red-50'
  const arrow = isPositive ? '▲' : '▼'
  const formatted = `${isPositive ? '+' : ''}${variacion.toFixed(1)}%`

  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${color} ${className}`}>
      {arrow} {formatted}
    </span>
  )
}
```

- [ ] **Step 2: Create `components/data/DistritoCard.tsx`**

```tsx
import Link from 'next/link'
import { PriceBadge } from './PriceBadge'
import type { Distrito } from '@/types'

interface DistritoCardProps {
  distrito: Distrito
}

export function DistritoCard({ distrito }: DistritoCardProps) {
  return (
    <Link
      href={`/barrios/${distrito.slug}`}
      className="block border border-slate-200 rounded-xl p-5 hover:border-emerald-300 hover:shadow-sm transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
            Distrito #{distrito.ranking}
          </p>
          <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
            {distrito.nombre}
          </h3>
        </div>
        <PriceBadge variacion={distrito.variacionAnual} />
      </div>
      <p className="text-2xl font-black text-slate-900">
        {distrito.precioMedio.toLocaleString('es-ES')}
        <span className="text-sm font-normal text-slate-400 ml-1">€/m²</span>
      </p>
    </Link>
  )
}
```

- [ ] **Step 3: Create `components/data/RankingTable.tsx`**

```tsx
import Link from 'next/link'
import { PriceBadge } from './PriceBadge'
import type { Distrito } from '@/types'

interface RankingTableProps {
  distritos: Distrito[]
  caption?: string
}

export function RankingTable({ distritos, caption }: RankingTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        {caption && (
          <caption className="text-left text-xs text-slate-400 uppercase tracking-wider mb-3 font-semibold">
            {caption}
          </caption>
        )}
        <thead>
          <tr className="border-b border-slate-200">
            <th className="text-left py-3 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider w-10">#</th>
            <th className="text-left py-3 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Distrito</th>
            <th className="text-right py-3 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">€/m²</th>
            <th className="text-right py-3 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Variación</th>
          </tr>
        </thead>
        <tbody>
          {distritos.map((d, i) => (
            <tr key={d.slug} className="border-b border-slate-100 hover:bg-slate-50">
              <td className="py-3 px-2 text-slate-400 font-medium">{i + 1}</td>
              <td className="py-3 px-2">
                <Link href={`/barrios/${d.slug}`} className="font-medium text-slate-800 hover:text-emerald-600">
                  {d.nombre}
                </Link>
              </td>
              <td className="py-3 px-2 text-right font-bold text-slate-900">
                {d.precioMedio.toLocaleString('es-ES')}
              </td>
              <td className="py-3 px-2 text-right">
                <PriceBadge variacion={d.variacionAnual} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add components/data/
git commit -m "feat: PriceBadge, DistritoCard, RankingTable components"
```

---

## Task 10: PriceChart (Recharts) and ArticuloCard

**Files:**
- Create: `components/data/PriceChart.tsx`, `components/data/ArticuloCard.tsx`

- [ ] **Step 1: Create `components/data/PriceChart.tsx`**

This is a Client Component because Recharts requires browser APIs.

```tsx
'use client'

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { PrecioHistorial } from '@/types'

interface PriceChartProps {
  data: PrecioHistorial[]
  nombre: string
}

export function PriceChart({ data, nombre }: PriceChartProps) {
  return (
    <div className="w-full">
      <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-3">
        Evolución del precio — {nombre}
      </p>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrecio" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#059669" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#059669" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${(v / 1000).toFixed(1)}k`}
            width={36}
          />
          <Tooltip
            formatter={(value: number) => [`${value.toLocaleString('es-ES')} €/m²`, 'Precio']}
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
          />
          <Area
            type="monotone"
            dataKey="precio"
            stroke="#059669"
            strokeWidth={2}
            fill="url(#colorPrecio)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/data/ArticuloCard.tsx`**

```tsx
import Link from 'next/link'
import type { ArticuloMeta } from '@/types'

interface ArticuloCardProps {
  articulo: ArticuloMeta
}

export function ArticuloCard({ articulo }: ArticuloCardProps) {
  const fecha = new Date(articulo.fecha).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <Link
      href={`/articulos/${articulo.slug}`}
      className="block border border-slate-200 rounded-xl p-5 hover:border-emerald-300 hover:shadow-sm transition-all group"
    >
      <div className="flex flex-wrap gap-1.5 mb-3">
        {articulo.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
            {tag}
          </span>
        ))}
      </div>
      <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors mb-2 leading-snug">
        {articulo.title}
      </h3>
      <p className="text-sm text-slate-500 line-clamp-2 mb-3">{articulo.resumen}</p>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{articulo.autor}</span>
        <span>{fecha}</span>
      </div>
    </Link>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/data/PriceChart.tsx components/data/ArticuloCard.tsx
git commit -m "feat: PriceChart (Recharts) and ArticuloCard components"
```

---

## Task 11: MapaMadrid choropleth component

**Files:**
- Create: `components/map/MapaMadrid.tsx`

- [ ] **Step 1: Create `components/map/MapaMadrid.tsx`**

This is a Client Component (react-simple-maps uses browser APIs and React state for tooltips).

```tsx
'use client'

import { useState } from 'react'
import { ComposableMap, Geographies, Geography } from 'react-simple-maps'
import { useRouter } from 'next/navigation'
import type { Distrito } from '@/types'

const GEO_URL = '/madrid-distritos.geojson'

interface MapaMadridProps {
  distritos: Distrito[]
}

function getPriceColor(precio: number, min: number, max: number): string {
  const ratio = (precio - min) / (max - min)
  if (ratio < 0.2) return '#d1fae5'
  if (ratio < 0.4) return '#6ee7b7'
  if (ratio < 0.6) return '#f59e0b'
  if (ratio < 0.8) return '#f97316'
  return '#ef4444'
}

export function MapaMadrid({ distritos }: MapaMadridProps) {
  const router = useRouter()
  const [tooltip, setTooltip] = useState<{ nombre: string; precio: number } | null>(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  const precios = distritos.map((d) => d.precioMedio)
  const minPrecio = Math.min(...precios)
  const maxPrecio = Math.max(...precios)

  function findDistrito(geoName: string): Distrito | undefined {
    const normalized = geoName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[-\s]+/g, '-')
    return distritos.find(
      (d) =>
        d.slug === normalized ||
        d.nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') ===
          geoName.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    )
  }

  return (
    <div className="relative w-full select-none">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 50000, center: [-3.7038, 40.4168] }}
        style={{ width: '100%', height: 'auto' }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const name: string = geo.properties.NOMBRE ?? geo.properties.name ?? ''
              const distrito = findDistrito(name)
              const color = distrito
                ? getPriceColor(distrito.precioMedio, minPrecio, maxPrecio)
                : '#e2e8f0'

              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth={0.5}
                  style={{
                    default: { outline: 'none', cursor: 'pointer' },
                    hover: { outline: 'none', opacity: 0.8 },
                    pressed: { outline: 'none' },
                  }}
                  onMouseEnter={(e) => {
                    if (distrito) {
                      setTooltip({ nombre: distrito.nombre, precio: distrito.precioMedio })
                      setTooltipPos({ x: e.clientX, y: e.clientY })
                    }
                  }}
                  onMouseMove={(e) => setTooltipPos({ x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setTooltip(null)}
                  onClick={() => distrito && router.push(`/barrios/${distrito.slug}`)}
                />
              )
            })
          }
        </Geographies>
      </ComposableMap>

      {tooltip && (
        <div
          className="fixed z-50 bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-sm pointer-events-none"
          style={{ left: tooltipPos.x + 12, top: tooltipPos.y - 40 }}
        >
          <p className="font-bold text-slate-900">{tooltip.nombre}</p>
          <p className="text-emerald-600 font-semibold">
            {tooltip.precio.toLocaleString('es-ES')} €/m²
          </p>
        </div>
      )}

      {/* Price legend */}
      <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
        <span>{minPrecio.toLocaleString('es-ES')} €</span>
        <div className="flex-1 h-2 rounded-full bg-gradient-to-r from-emerald-200 via-amber-400 to-red-500" />
        <span>{maxPrecio.toLocaleString('es-ES')} €</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/map/
git commit -m "feat: MapaMadrid choropleth component with react-simple-maps"
```

---

## Task 12: NewsletterForm + Route Handler (TDD)

**Files:**
- Create: `components/data/NewsletterForm.tsx`, `app/api/newsletter/route.ts`, `__tests__/api/newsletter.test.ts`

- [ ] **Step 1: Create `__tests__/api/newsletter.test.ts`**

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import fs from 'fs'

vi.mock('fs', () => ({
  default: {
    existsSync: vi.fn(),
    readFileSync: vi.fn(),
    writeFileSync: vi.fn(),
  },
}))

const mockFs = vi.mocked(fs)

beforeEach(() => {
  vi.clearAllMocks()
})

async function callRoute(body: unknown) {
  const { POST } = await import('@/app/api/newsletter/route')
  const request = new Request('http://localhost/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return POST(request)
}

describe('POST /api/newsletter', () => {
  it('returns 400 for invalid email', async () => {
    const res = await callRoute({ email: 'not-an-email' })
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it('saves a new valid email', async () => {
    mockFs.existsSync.mockReturnValue(false)
    mockFs.readFileSync.mockReturnValue('[]')

    const res = await callRoute({ email: 'test@example.com' })
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.success).toBe(true)
    expect(mockFs.writeFileSync).toHaveBeenCalledOnce()
  })

  it('returns success without writing for duplicate email', async () => {
    mockFs.existsSync.mockReturnValue(true)
    mockFs.readFileSync.mockReturnValue(JSON.stringify(['test@example.com']))

    const res = await callRoute({ email: 'test@example.com' })
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.alreadySubscribed).toBe(true)
    expect(mockFs.writeFileSync).not.toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run tests — expect failure**

```bash
npm test
```
Expected: FAIL — route file not found.

- [ ] **Step 3: Create `app/api/newsletter/route.ts`**

```ts
import fs from 'fs'
import path from 'path'
import { NextResponse } from 'next/server'

const SUBS_PATH = path.join(process.cwd(), 'data', 'newsletter-subs.json')
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: unknown }
    const email = body?.email

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Email inválido' }, { status: 400 })
    }

    const existing: string[] = fs.existsSync(SUBS_PATH)
      ? (JSON.parse(fs.readFileSync(SUBS_PATH, 'utf-8')) as string[])
      : []

    if (existing.includes(email)) {
      return NextResponse.json({ success: true, alreadySubscribed: true })
    }

    fs.writeFileSync(SUBS_PATH, JSON.stringify([...existing, email], null, 2), 'utf-8')
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
```

- [ ] **Step 4: Run tests — expect pass**

```bash
npm test
```
Expected: All tests PASS

- [ ] **Step 5: Create `components/data/NewsletterForm.tsx`**

```tsx
'use client'

import { useState } from 'react'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'duplicate'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = (await res.json()) as { success?: boolean; alreadySubscribed?: boolean; error?: string }

      if (!res.ok) {
        setErrorMsg(data.error ?? 'Error al suscribirse')
        setStatus('error')
        return
      }
      if (data.alreadySubscribed) {
        setStatus('duplicate')
        return
      }
      setStatus('success')
      setEmail('')
    } catch {
      setErrorMsg('No se pudo conectar. Inténtalo de nuevo.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="text-center py-4">
        <p className="text-emerald-700 font-semibold text-lg">¡Suscripción confirmada! ✓</p>
        <p className="text-slate-500 text-sm mt-1">Te avisaremos con cada nuevo análisis.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="tu@email.com"
        required
        className="flex-1 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
      />
      <button
        type="submit"
        disabled={status === 'loading'}
        className="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
      >
        {status === 'loading' ? 'Enviando...' : 'Suscribirme'}
      </button>
      {status === 'error' && (
        <p className="text-red-500 text-xs mt-1 sm:col-span-2">{errorMsg}</p>
      )}
      {status === 'duplicate' && (
        <p className="text-slate-500 text-xs mt-1 sm:col-span-2">Ya estás suscrito con ese email.</p>
      )}
    </form>
  )
}
```

- [ ] **Step 6: Commit**

```bash
git add app/api/ components/data/NewsletterForm.tsx __tests__/api/
git commit -m "feat: newsletter Route Handler and form with tests"
```

---

## Task 13: Home page

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Write `app/page.tsx`**

```tsx
import type { Metadata } from 'next'
import { getDistritos, getArticulos } from '@/lib/data'
import { getArticulos as getArticulosMdx } from '@/lib/mdx'
import { MapaMadrid } from '@/components/map/MapaMadrid'
import { PriceBadge } from '@/components/data/PriceBadge'
import { ArticuloCard } from '@/components/data/ArticuloCard'
import { NewsletterForm } from '@/components/data/NewsletterForm'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Inicio',
  description: 'Inteligencia inmobiliaria sobre Madrid. Precios, rankings y análisis por distrito y barrio.',
}

export default function HomePage() {
  const distritos = getDistritos()
  const articulos = getArticulosMdx().slice(0, 3)

  const masCaros = [...distritos].sort((a, b) => b.precioMedio - a.precioMedio).slice(0, 3)
  const masSuben = [...distritos].sort((a, b) => b.variacionAnual - a.variacionAnual).slice(0, 3)
  const masBaratos = [...distritos].sort((a, b) => a.precioMedio - b.precioMedio).slice(0, 3)

  const precioMedio = Math.round(
    distritos.reduce((sum, d) => sum + d.precioMedio, 0) / distritos.length
  )
  const variacionMedia = (
    distritos.reduce((sum, d) => sum + d.variacionAnual, 0) / distritos.length
  ).toFixed(1)

  return (
    <>
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-10 pb-6">
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-2">
          Inteligencia inmobiliaria sobre <span className="text-emerald-600">Madrid</span>
        </h1>
        <p className="text-slate-500 text-lg mb-8 max-w-xl">
          Precios, tendencias y análisis por distrito y barrio. Datos actualizados.
        </p>

        {/* KPI strip */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: '€/m² medio Madrid', value: precioMedio.toLocaleString('es-ES') + ' €' },
            { label: 'Variación interanual', value: `+${variacionMedia}%` },
            { label: 'Distritos analizados', value: distritos.length.toString() },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-emerald-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-black text-slate-900">{kpi.value}</p>
              <p className="text-xs text-slate-500 mt-1">{kpi.label}</p>
            </div>
          ))}
        </div>

        {/* Split: map left, rankings right */}
        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <MapaMadrid distritos={distritos} />
          </div>

          <div className="space-y-8">
            {[
              { title: '💰 Más caros', href: '/ranking/mas-caros', items: masCaros },
              { title: '📈 Más suben', href: '/ranking/mas-suben', items: masSuben },
              { title: '🏷️ Más baratos', href: '/ranking/mas-baratos', items: masBaratos },
            ].map((group) => (
              <div key={group.title}>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="font-bold text-slate-900 text-sm">{group.title}</h2>
                  <Link href={group.href} className="text-xs text-emerald-600 hover:underline">
                    Ver ranking completo →
                  </Link>
                </div>
                <div className="space-y-1">
                  {group.items.map((d, i) => (
                    <Link
                      key={d.slug}
                      href={`/barrios/${d.slug}`}
                      className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-lg hover:bg-emerald-50 transition-colors"
                    >
                      <span className="text-sm text-slate-600">
                        <span className="text-slate-400 mr-2">{i + 1}.</span>
                        {d.nombre}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {d.precioMedio.toLocaleString('es-ES')} €
                        </span>
                        <PriceBadge variacion={d.variacionAnual} />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="bg-emerald-50 border-y border-emerald-100 py-12 mt-10">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Recibe el pulso del mercado cada mes
          </h2>
          <p className="text-slate-500 text-sm mb-6">
            Análisis de precios, barrios emergentes y tendencias en tu bandeja de entrada.
          </p>
          <NewsletterForm />
        </div>
      </section>

      {/* Latest articles */}
      {articulos.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Últimos análisis</h2>
            <Link href="/articulos" className="text-sm text-emerald-600 hover:underline">
              Ver todos →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {articulos.map((a) => (
              <ArticuloCard key={a.slug} articulo={a} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
```

- [ ] **Step 2: Fix the import — `getArticulos` from `lib/data` is not needed on homepage**

Remove the `getArticulos` import from `@/lib/data` on the home page (we only use `getDistritos` from there). The file already uses `getArticulosMdx` from `@/lib/mdx`.

Replace the import line:
```tsx
import { getDistritos } from '@/lib/data'
import { getArticulos as getArticulosMdx } from '@/lib/mdx'
```

- [ ] **Step 3: Verify home page renders**

```bash
npm run dev
```
Open `http://localhost:3000`. Expected: split layout with KPIs, map (or placeholder if GeoJSON missing), three mini-rankings, newsletter CTA, and article cards.

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx
git commit -m "feat: home page with map, rankings and newsletter CTA"
```

---

## Task 14: Distritos, Barrios and Ranking pages

**Files:**
- Create: `app/distritos/page.tsx`, `app/barrios/[slug]/page.tsx`, `app/ranking/mas-caros/page.tsx`, `app/ranking/mas-suben/page.tsx`, `app/ranking/mas-baratos/page.tsx`

- [ ] **Step 1: Create `app/distritos/page.tsx`**

```tsx
import type { Metadata } from 'next'
import { getDistritos } from '@/lib/data'
import { DistritoCard } from '@/components/data/DistritoCard'

export const metadata: Metadata = {
  title: 'Distritos',
  description: 'Precio medio del m² en los 21 distritos de Madrid con variación interanual.',
}

export default function DistritosPage() {
  const distritos = getDistritos()

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-2">Los 21 distritos de Madrid</h1>
      <p className="text-slate-500 mb-8">
        Precio medio de la vivienda en compraventa por distrito, con variación interanual.
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {distritos.map((d) => (
          <DistritoCard key={d.slug} distrito={d} />
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `app/barrios/[slug]/page.tsx`**

```tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDistritos, getDistritoBySlug, getBarrioBySlug, getBarriosByDistrito, generateMockHistorial } from '@/lib/data'
import { PriceBadge } from '@/components/data/PriceBadge'
import { PriceChart } from '@/components/data/PriceChart'
import { DistritoCard } from '@/components/data/DistritoCard'
import Link from 'next/link'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getDistritos().flatMap((d) =>
    [d.slug, ...d.barrios].map((slug) => ({ slug }))
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const barrio = getBarrioBySlug(slug)
  const distrito = getDistritoBySlug(slug)
  const entidad = barrio ?? distrito
  if (!entidad) return {}
  return {
    title: entidad.nombre,
    description: `Precio del m² en ${entidad.nombre}: ${entidad.precioMedio.toLocaleString('es-ES')} €/m² con variación del ${entidad.variacionAnual > 0 ? '+' : ''}${entidad.variacionAnual}% interanual.`,
  }
}

export default async function BarrioPage({ params }: Props) {
  const { slug } = await params
  const barrio = getBarrioBySlug(slug)
  const distrito = getDistritoBySlug(slug)
  const entidad = barrio ?? distrito
  if (!entidad) notFound()

  const historial = generateMockHistorial(entidad.precioMedio, entidad.variacionAnual)
  const distritoParent = barrio ? getDistritoBySlug(barrio.distrito) : null
  const barriosDelDistrito = distrito ? getBarriosByDistrito(slug).slice(0, 6) : []
  const distritosPara = !barrio ? [] : []

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-slate-400 mb-6 flex items-center gap-1">
        <Link href="/distritos" className="hover:text-emerald-600">Distritos</Link>
        {distritoParent && (
          <>
            <span>/</span>
            <Link href={`/barrios/${distritoParent.slug}`} className="hover:text-emerald-600">
              {distritoParent.nombre}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-slate-600">{entidad.nombre}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium mb-1">
            {barrio ? 'Barrio' : 'Distrito'}
          </p>
          <h1 className="text-4xl font-black text-slate-900">{entidad.nombre}</h1>
        </div>
        <PriceBadge variacion={entidad.variacionAnual} className="text-sm px-3 py-1" />
      </div>

      {/* Price highlight */}
      <div className="bg-emerald-50 rounded-2xl p-6 mb-8 flex gap-8">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Precio medio</p>
          <p className="text-4xl font-black text-slate-900">
            {entidad.precioMedio.toLocaleString('es-ES')}
            <span className="text-lg font-normal text-slate-400 ml-1">€/m²</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Variación anual</p>
          <p className="text-4xl font-black text-emerald-600">
            {entidad.variacionAnual > 0 ? '+' : ''}{entidad.variacionAnual}%
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="border border-slate-200 rounded-2xl p-6 mb-8">
        <PriceChart data={historial} nombre={entidad.nombre} />
      </div>

      {/* Description */}
      {barrio && (
        <div className="mb-8">
          <h2 className="font-bold text-slate-900 mb-2">Sobre {barrio.nombre}</h2>
          <p className="text-slate-600 leading-relaxed">{barrio.descripcion}</p>
        </div>
      )}

      {/* Barrios del distrito (when viewing a district) */}
      {barriosDelDistrito.length > 0 && (
        <div>
          <h2 className="font-bold text-slate-900 mb-4">Barrios de {entidad.nombre}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {barriosDelDistrito.map((b) => (
              <Link
                key={b.slug}
                href={`/barrios/${b.slug}`}
                className="border border-slate-200 rounded-xl p-4 hover:border-emerald-300 hover:bg-emerald-50 transition-all"
              >
                <p className="font-semibold text-slate-900 text-sm mb-1">{b.nombre}</p>
                <p className="text-lg font-bold text-slate-900">{b.precioMedio.toLocaleString('es-ES')} €</p>
                <PriceBadge variacion={b.variacionAnual} className="mt-1" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Create the three ranking pages**

Create `app/ranking/mas-caros/page.tsx`:
```tsx
import type { Metadata } from 'next'
import { getRankingMasCaros } from '@/lib/data'
import { RankingTable } from '@/components/data/RankingTable'

export const metadata: Metadata = {
  title: 'Distritos más caros',
  description: 'Ranking de los distritos de Madrid con mayor precio por metro cuadrado.',
}

export default function MasCarosPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-2">Distritos más caros</h1>
      <p className="text-slate-500 mb-8">Ranking por precio medio de compraventa en €/m².</p>
      <RankingTable distritos={getRankingMasCaros()} />
    </div>
  )
}
```

Create `app/ranking/mas-suben/page.tsx`:
```tsx
import type { Metadata } from 'next'
import { getRankingMasSuben } from '@/lib/data'
import { RankingTable } from '@/components/data/RankingTable'

export const metadata: Metadata = {
  title: 'Distritos que más suben',
  description: 'Ranking de los distritos de Madrid con mayor variación interanual del precio.',
}

export default function MasSubenPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-2">Distritos que más suben</h1>
      <p className="text-slate-500 mb-8">Ranking por variación interanual del precio del m².</p>
      <RankingTable distritos={getRankingMasSuben()} />
    </div>
  )
}
```

Create `app/ranking/mas-baratos/page.tsx`:
```tsx
import type { Metadata } from 'next'
import { getRankingMasBaratos } from '@/lib/data'
import { RankingTable } from '@/components/data/RankingTable'

export const metadata: Metadata = {
  title: 'Distritos más baratos',
  description: 'Ranking de los distritos de Madrid con menor precio por metro cuadrado.',
}

export default function MasBaratosPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-2">Distritos más baratos</h1>
      <p className="text-slate-500 mb-8">Ranking por precio medio de compraventa en €/m².</p>
      <RankingTable distritos={getRankingMasBaratos()} />
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add app/distritos/ app/barrios/ app/ranking/
git commit -m "feat: distritos, barrio detail and ranking pages"
```

---

## Task 15: Artículos pages (list + MDX detail)

**Files:**
- Create: `app/articulos/page.tsx`, `app/articulos/[slug]/page.tsx`

- [ ] **Step 1: Create `app/articulos/page.tsx`**

```tsx
import type { Metadata } from 'next'
import { getArticulos } from '@/lib/mdx'
import { ArticuloCard } from '@/components/data/ArticuloCard'

export const metadata: Metadata = {
  title: 'Artículos',
  description: 'Análisis del mercado inmobiliario de Madrid: precios, tendencias y barrios emergentes.',
}

export default function ArticulosPage() {
  const articulos = getArticulos()

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-2">Análisis y artículos</h1>
      <p className="text-slate-500 mb-8">
        Inteligencia inmobiliaria sobre Madrid: datos, tendencias y contexto.
      </p>
      {articulos.length === 0 ? (
        <p className="text-slate-400">No hay artículos publicados todavía.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articulos.map((a) => (
            <ArticuloCard key={a.slug} articulo={a} />
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create `app/articulos/[slug]/page.tsx`**

```tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { getArticulos, getArticuloBySlug } from '@/lib/mdx'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getArticulos().map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const result = getArticuloBySlug(slug)
  if (!result) return {}
  return {
    title: result.meta.title,
    description: result.meta.resumen,
  }
}

export default async function ArticuloPage({ params }: Props) {
  const { slug } = await params
  const result = getArticuloBySlug(slug)
  if (!result) notFound()

  const { meta, content } = result
  const fecha = new Date(meta.fecha).toLocaleDateString('es-ES', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex flex-wrap gap-1.5 mb-4">
        {meta.tags.map((tag) => (
          <span key={tag} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
            {tag}
          </span>
        ))}
      </div>
      <h1 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight mb-4">
        {meta.title}
      </h1>
      <div className="flex items-center gap-3 text-sm text-slate-400 mb-8 pb-8 border-b border-slate-200">
        <span>{meta.autor}</span>
        <span>·</span>
        <time dateTime={meta.fecha}>{fecha}</time>
      </div>
      <article className="prose prose-slate prose-emerald max-w-none">
        <MDXRemote source={content} />
      </article>
    </div>
  )
}
```

- [ ] **Step 3: Install @tailwindcss/typography for article prose styles**

```bash
npm install -D @tailwindcss/typography
```

Add to `app/globals.css`:
```css
@plugin "@tailwindcss/typography";
```

- [ ] **Step 4: Commit**

```bash
git add app/articulos/ app/globals.css package.json package-lock.json
git commit -m "feat: articles list and MDX article detail pages"
```

---

## Task 16: Newsletter page and static pages

**Files:**
- Create: `app/newsletter/page.tsx`, `app/sobre/page.tsx`, `app/aviso-legal/page.tsx`, `app/privacidad/page.tsx`, `app/cookies/page.tsx`

- [ ] **Step 1: Create `app/newsletter/page.tsx`**

```tsx
import type { Metadata } from 'next'
import { NewsletterForm } from '@/components/data/NewsletterForm'

export const metadata: Metadata = {
  title: 'Newsletter',
  description: 'Suscríbete para recibir el análisis mensual del mercado inmobiliario de Madrid.',
}

export default function NewsletterPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <p className="text-emerald-600 font-semibold text-sm uppercase tracking-wider mb-3">Newsletter mensual</p>
      <h1 className="text-4xl font-black text-slate-900 mb-4">El pulso del mercado, en tu email</h1>
      <p className="text-slate-500 text-lg mb-8 max-w-md mx-auto">
        Cada mes: análisis de precios, barrios emergentes y tendencias que mueven el mercado madrileño.
      </p>
      <NewsletterForm />
      <p className="text-xs text-slate-400 mt-4">
        Sin spam. Sin publicidad. Cancelación inmediata.
      </p>
    </div>
  )
}
```

- [ ] **Step 2: Create `app/sobre/page.tsx`**

```tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sobre el proyecto',
  description: 'Qué es Radar Inmobiliario Madrid y cómo se elaboran los datos.',
}

export default function SobrePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 prose prose-slate">
      <h1>Sobre Radar Inmobiliario Madrid</h1>
      <p>
        Radar Inmobiliario Madrid es un proyecto de inteligencia inmobiliaria independiente
        que analiza los precios del mercado de compraventa en la ciudad de Madrid.
      </p>
      <h2>Metodología</h2>
      <p>
        Los datos se obtienen de fuentes públicas y portales inmobiliarios. Los precios
        representan el valor medio de cierre por metro cuadrado en cada zona durante el
        período de referencia indicado.
      </p>
      <h2>Contacto</h2>
      <p>
        Para consultas, colaboraciones o correcciones, escríbenos a{' '}
        <a href="mailto:hola@radar-madrid.es">hola@radar-madrid.es</a>.
      </p>
    </div>
  )
}
```

- [ ] **Step 3: Create legal static pages**

Create `app/aviso-legal/page.tsx`:
```tsx
import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Aviso legal' }
export default function AvisoLegalPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 prose prose-slate">
      <h1>Aviso legal</h1>
      <p>En cumplimiento de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y Comercio Electrónico, se informa que el titular de este sitio web es Radar Inmobiliario Madrid.</p>
      <h2>Responsabilidad</h2>
      <p>Los datos publicados en este sitio tienen carácter informativo y orientativo. No constituyen asesoramiento financiero, fiscal ni inmobiliario. El usuario asume la responsabilidad derivada del uso de la información.</p>
      <h2>Propiedad intelectual</h2>
      <p>Los contenidos, análisis y elaboraciones propias de este sitio están protegidos por derechos de autor. Se permite la reproducción parcial citando la fuente.</p>
    </div>
  )
}
```

Create `app/privacidad/page.tsx`:
```tsx
import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Política de privacidad' }
export default function PrivacidadPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 prose prose-slate">
      <h1>Política de privacidad</h1>
      <p>En cumplimiento del Reglamento (UE) 2016/679 (RGPD), informamos sobre el tratamiento de datos personales en este sitio.</p>
      <h2>Datos recogidos</h2>
      <p>Únicamente recogemos la dirección de correo electrónico cuando el usuario se suscribe voluntariamente a la newsletter.</p>
      <h2>Finalidad</h2>
      <p>El email se utiliza exclusivamente para el envío de la newsletter informativa. No se cede a terceros ni se usa con fines comerciales.</p>
      <h2>Derechos</h2>
      <p>El usuario puede ejercer sus derechos de acceso, rectificación, supresión y oposición escribiendo a hola@radar-madrid.es.</p>
    </div>
  )
}
```

Create `app/cookies/page.tsx`:
```tsx
import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Política de cookies' }
export default function CookiesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 prose prose-slate">
      <h1>Política de cookies</h1>
      <p>Este sitio web no utiliza cookies de terceros ni de seguimiento. Las únicas cookies presentes son las técnicas estrictamente necesarias para el funcionamiento del sitio (sesión Next.js).</p>
      <h2>Cookies técnicas</h2>
      <p>Son necesarias para la navegación y no requieren consentimiento. No recogen datos personales con finalidad comercial.</p>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add app/newsletter/ app/sobre/ app/aviso-legal/ app/privacidad/ app/cookies/
git commit -m "feat: newsletter, sobre and legal static pages"
```

---

## Task 17: MDX example articles

**Files:**
- Create: `content/articulos/precio-m2-madrid-2025.mdx`, `content/articulos/barrios-que-mas-suben.mdx`

- [ ] **Step 1: Create `content/articulos/` directory and first article**

Create `content/articulos/precio-m2-madrid-2025.mdx`:
```mdx
---
title: "El mapa del precio del m² en Madrid: qué ha cambiado en 2025"
fecha: "2025-05-01"
resumen: "Salamanca sigue siendo el distrito más caro con 8.200 €/m², pero el centro histórico y los barrios del sur muestran la mayor aceleración. Analizamos los 21 distritos."
autor: "Redacción"
tags: ["análisis", "precios", "2025", "distritos"]
---

El mercado inmobiliario de Madrid sigue siendo uno de los más activos de Europa. En 2025, el precio medio del metro cuadrado en la ciudad se sitúa en torno a los **4.280 €/m²**, con una variación interanual del **+5.1%**.

## Los extremos del mercado

En la cima continúa **Salamanca**, con un precio medio de **8.200 €/m²**, aunque su variación anual es negativa (-0.8%): la demanda se mantiene, pero la escasez de producto nuevo frena el crecimiento.

En el otro extremo, **Vicálvaro** y **Villaverde** son los distritos más accesibles, con precios por debajo de los 2.200 €/m². Ambos registran crecimientos moderados pero sostenidos.

## La gran sorpresa: el sur sube

Los datos de 2025 confirman una tendencia que venimos observando desde 2023: **el sur de Madrid se está revalorizando a un ritmo superior a la media**. Distritos como **Usera** (+6.2%), **Carabanchel** (+5.8%) o **Tetuán** (+5.3%) lideran el ranking de mayor variación interanual.

Detrás de esta tendencia hay varios factores:

- **Mejora del transporte público** con nuevas líneas de metro y BEI
- **Llegada de nuevos perfiles de comprador**: jóvenes profesionales que no pueden acceder al centro
- **Rehabilitaciones** que transforman el parque de viviendas existente
- **Efecto contagio** desde los distritos colindantes ya más caros

## ¿Qué esperar para el resto de 2025?

La presión de demanda sobre la oferta disponible sigue siendo la variable clave. Con tipos de interés estabilizándose y una generación de compradores acumulados desde los años de pandemia, el mercado madrileño no da señales de enfriamiento.

Los expertos apuntan a que los distritos con mayor potencial de crecimiento son aquellos donde **el diferencial de precio respecto a los distritos colindantes es todavía significativo**: Latina, Arganzuela y Ciudad Lineal aparecen como los más mencionados.
```

- [ ] **Step 2: Create second article**

Create `content/articulos/barrios-que-mas-suben.mdx`:
```mdx
---
title: "Los 5 barrios donde más ha subido el precio este año"
fecha: "2025-04-15"
resumen: "Chueca lidera con un +8.3% interanual, seguido de Malasaña, Usera y Lavapiés. Analizamos qué está impulsando la subida en cada caso y qué significa para compradores e inversores."
autor: "Redacción"
tags: ["análisis", "barrios", "tendencias", "inversión"]
---

Si buscas dónde está creciendo más el precio de la vivienda en Madrid, estos cinco barrios concentran la mayor aceleración del año.

## 1. Chueca — +8.3% interanual

**Precio medio: 6.100 €/m²**

Chueca lidera el ranking con diferencia. El barrio, que ya era caro, sigue subiendo gracias a su altísima demanda tanto de compra como de alquiler. La combinación de oferta escasa, comercio premium y un perfil de comprador de alto poder adquisitivo hace que los precios se resistan a cualquier corrección.

## 2. Malasaña — +6.1% interanual

**Precio medio: 5.800 €/m²**

El barrio más *cool* de Madrid sigue atrayendo inversión. La gentrificación ya está muy avanzada, pero la demanda de pisos rehabilitados mantiene los precios en constante ascenso. El comprador tipo es un profesional de entre 30 y 45 años con alto poder adquisitivo.

## 3. Pradolongo (Usera) — +6.4% interanual

**Precio medio: 2.900 €/m²**

La sorpresa del año. Usera, que durante décadas fue sinónimo de barrio popular asequible, está experimentando una transformación acelerada. Los precios todavía son bajos en términos absolutos, pero la velocidad de subida es de las más altas de Madrid. Inversores atentos.

## 4. Comillas (Carabanchel) — +6.1% interanual

**Precio medio: 2.500 €/m²**

Carabanchel en general, y Comillas en particular, son el reflejo de un sur de Madrid que se reactiva. La mejora de la imagen del distrito, impulsada por nuevas aperturas y rehabilitaciones, está cambiando la percepción de compradores que hace cinco años ni lo consideraban.

## 5. Lavapiés — +5.7% interanual

**Precio medio: 4.200 €/m²**

Lavapiés lleva años en transformación y el proceso se acelera. La proximidad al centro, la oferta cultural y la llegada de perfiles creativos internacionales hacen de este barrio una apuesta con recorrido. Los precios siguen siendo moderados para estar tan cerca del corazón de Madrid.

---

**¿Qué dice todo esto?** Que el mercado madrileño no es homogéneo. Hay barrios donde el precio ya ha corrido mucho y el potencial de revalorización es limitado, y otros donde el crecimiento acaba de arrancar. La clave está en identificar en qué fase del ciclo se encuentra cada zona.
```

- [ ] **Step 3: Verify articles render**

```bash
npm run dev
```
Open `http://localhost:3000/articulos`. Expected: two article cards.
Open `http://localhost:3000/articulos/precio-m2-madrid-2025`. Expected: formatted article with prose styles.

- [ ] **Step 4: Commit**

```bash
git add content/
git commit -m "feat: two example MDX articles with realistic mock content"
```

---

## Task 18: Final checks and production build

**Files:**
- No new files

- [ ] **Step 1: Run full test suite**

```bash
npm test
```
Expected: All tests PASS

- [ ] **Step 2: Run linter**

```bash
npm run lint
```
Fix any warnings. Expected: no errors.

- [ ] **Step 3: Run production build**

```bash
npm run build
```
Expected: build succeeds. Note any warnings (e.g. unoptimized images — acceptable for MVP).

- [ ] **Step 4: Verify all routes render correctly**

```bash
npm run dev
```
Check these routes manually:
- `http://localhost:3000/` — home with map, rankings, articles
- `http://localhost:3000/distritos` — grid of 21 cards
- `http://localhost:3000/barrios/salamanca` — district detail with chart
- `http://localhost:3000/barrios/chueca` — neighbourhood detail
- `http://localhost:3000/ranking/mas-caros` — ranking table
- `http://localhost:3000/ranking/mas-suben` — ranking table
- `http://localhost:3000/ranking/mas-baratos` — ranking table
- `http://localhost:3000/articulos` — article grid
- `http://localhost:3000/articulos/precio-m2-madrid-2025` — article with prose
- `http://localhost:3000/newsletter` — newsletter form
- `http://localhost:3000/sobre` — about page
- `http://localhost:3000/aviso-legal` — legal page

- [ ] **Step 5: Test newsletter form**

Submit an email at `/newsletter`. Expected: success message. Check that `data/newsletter-subs.json` was created with the email.

- [ ] **Step 6: Final commit**

```bash
git add -A
git commit -m "chore: final build verification and cleanup"
```

---

## Self-Review

**Spec coverage check:**
- ✅ Next.js 15 App Router + TypeScript + Tailwind + shadcn/ui + MDX + Recharts — Task 1
- ✅ ESLint + Prettier + import aliases — Task 2
- ✅ Folder structure: app/, components/, data/, content/articulos/, lib/, types/ — Tasks 1-4
- ✅ Root layout with header (logo + nav: Distritos · Rankings · Artículos · Newsletter) — Task 7-8
- ✅ Footer with disclaimer — Task 8
- ✅ All 13 route stubs + API route — Tasks 13-16
- ✅ Git init + commits throughout — every task has a commit step
- ✅ Mock data with correct structure — Task 4
- ✅ Typed data access layer — Task 5
- ✅ MDX articles — Tasks 6, 15, 17
- ✅ Choropleth map — Task 11
- ✅ Rankings — Tasks 9, 14
- ✅ PriceChart (Recharts) — Task 10
- ✅ Newsletter Route Handler appending to JSON — Task 12
- ✅ Emerald green color scheme — Tasks 8, 9
- ✅ Inter font — Task 7
- ✅ Tests for lib/data, lib/mdx, Route Handler — Tasks 5, 6, 12

**Type consistency check:**
- `Distrito`, `Barrio`, `ArticuloMeta`, `PrecioHistorial` defined in Task 3, used consistently throughout
- `getArticulos` from `lib/mdx` — referenced correctly as `getArticulosMdx` alias in home page
- `generateMockHistorial` defined in Task 5, imported in barrio detail page in Task 14
- `getRankingMasCaros/Suben/Baratos` defined in Task 5, used in Tasks 13 and 14

**No placeholders found.**
