# Radar Inmobiliario Madrid — Spec de diseño

**Fecha:** 2026-05-17  
**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · shadcn/ui · MDX · Recharts  
**Deploy:** Vercel  
**Datos:** JSON locales (sin base de datos en MVP)

---

## 1. Contexto y objetivo

Sitio de inteligencia inmobiliaria sobre Madrid dirigido a una audiencia mixta: compradores/inquilinos particulares, inversores y analistas/periodistas. El contenido debe ser accesible para todos pero con profundidad de datos suficiente para usuarios avanzados.

El MVP arranca con datos mock de estructura correcta, listos para ser sustituidos por datos reales (Idealista, Fotocasa, INE) sin tocar los componentes.

---

## 2. Arquitectura general

**Patrón elegido: App Router con Server Components (Opción 2)**

Los Server Components leen los JSON directamente en servidor. Las rutas dinámicas usan `generateStaticParams` para prerenderizarse en build. La newsletter usa un Route Handler. Existe una capa de acceso a datos (`lib/data.ts`) que encapsula la lectura de JSON y devuelve tipos — los componentes nunca importan JSON directamente.

Esto permite migrar a una base de datos real en el futuro cambiando únicamente `lib/data.ts`.

---

## 3. Estructura de carpetas

```
radar-inmobiliario-madrid/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── distritos/page.tsx
│   ├── barrios/[slug]/page.tsx
│   ├── ranking/
│   │   ├── mas-caros/page.tsx
│   │   ├── mas-suben/page.tsx
│   │   └── mas-baratos/page.tsx
│   ├── articulos/
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   ├── newsletter/page.tsx
│   ├── sobre/page.tsx
│   ├── aviso-legal/page.tsx
│   ├── privacidad/page.tsx
│   ├── cookies/page.tsx
│   └── api/newsletter/route.ts
├── components/
│   ├── layout/          # Header, Footer, Nav
│   ├── map/             # MapaMadrid (SVG coroplético)
│   ├── data/            # DistritoCard, RankingTable, PriceChart, ArticuloCard, PriceBadge
│   └── ui/              # shadcn/ui re-exports
├── content/articulos/   # Archivos .mdx
├── data/
│   ├── distritos.json
│   ├── barrios.json
│   └── newsletter-subs.json
├── lib/
│   ├── data.ts
│   └── mdx.ts
└── types/
    └── index.ts
```

---

## 4. Modelo de datos

### `data/distritos.json`
Array de 21 objetos con la forma:
```ts
{
  slug: string           // "salamanca"
  nombre: string         // "Salamanca"
  precioMedio: number    // €/m² compra
  variacionAnual: number // porcentaje: 5.1 o -0.8
  ranking: number        // 1–21 por precio desc
  barrios: string[]      // slugs de barrios del distrito
}
```

### `data/barrios.json`
Array de ~40 barrios representativos (MVP, no los 131 oficiales):
```ts
{
  slug: string
  nombre: string
  distrito: string       // slug del distrito padre
  precioMedio: number
  variacionAnual: number
  descripcion: string    // 2-3 frases de contexto para la página de detalle
}
```

### `data/newsletter-subs.json`
Array de strings (emails). El Route Handler hace append-only. Si el archivo no existe, el handler lo crea.

---

## 5. Capa de acceso a datos (`lib/data.ts`)

Funciones puras síncronas que leen los JSON con `fs.readFileSync` (en servidor). Los Server Components solo llaman estas funciones, nunca importan JSON directamente.

```ts
getDistritos(): Distrito[]
getDistritoBySlug(slug: string): Distrito | undefined
getBarrios(): Barrio[]                // todos los barrios — usado por generateStaticParams
getBarriosByDistrito(slug: string): Barrio[]
getBarrioBySlug(slug: string): Barrio | undefined
getRankingMasCaros(): Distrito[]      // ordenado por precioMedio desc
getRankingMasSuben(): Distrito[]      // ordenado por variacionAnual desc
getRankingMasBaratos(): Distrito[]    // ordenado por precioMedio asc
```

---

## 6. Sistema visual

### Tokens de diseño
| Token | Valor |
|---|---|
| Fondo | `white` / `slate-50` |
| Texto principal | `slate-900` |
| Texto secundario | `slate-600` |
| Texto muted | `slate-400` |
| Acento primario | `emerald-600` |
| Fondo suave acento | `emerald-50` |
| Positivo (subida) | `emerald-600` + `▲` |
| Negativo (bajada) | `red-500` + `▼` |
| Bordes | `slate-200` |
| Tipografía | Inter (Google Fonts) |

### Header
- Logo: `Radar Inmobiliario` con punto `●` emerald como marca
- Nav desktop: `Distritos · Rankings ▾ · Artículos · Newsletter`
- Rankings tiene dropdown (Más caros / Más suben / Más baratos)
- Nav mobile: menú hamburguesa

### Footer
- Dos columnas: navegación principal + links legales
- Disclaimer: *"Los datos son orientativos y no constituyen asesoramiento financiero ni inmobiliario."*
- Copyright con año dinámico

---

## 7. Página de inicio (`/`)

Layout split en desktop (dos columnas), stack en móvil:

**Columna izquierda:** `MapaMadrid` — SVG coroplético de los 21 distritos de Madrid, coloreados en escala verde (barato) → naranja/rojo (caro). Hover muestra tooltip con nombre del distrito y precio €/m². Click navega a `/barrios/[slug]`.

**Columna derecha:**
1. Tres KPIs: precio medio Madrid, variación interanual, número de distritos
2. Mini-ranking de top 3 en cada categoría (más caros, más suben, más baratos) con links a `/ranking/*`
3. Últimos 3 artículos como cards con título, fecha y resumen

**Debajo del split:** CTA de newsletter (franja emerald-50 con formulario inline).

---

## 8. Componentes

| Componente | Descripción |
|---|---|
| `MapaMadrid` | SVG coroplético. Recibe `distritos[]` como prop. Escala de color calculada en render. Tooltips con nombre y precio. Los paths SVG de los 21 distritos se obtienen del GeoJSON público del Ayuntamiento de Madrid (datos.madrid.es) y se incrustan como paths inline en el componente. |
| `DistritoCard` | Tarjeta con nombre, precio €/m², PriceBadge de variación. Link al slug. |
| `RankingTable` | Tabla con columnas: posición, nombre, precio, variación. Acepta array de distritos ya ordenado. |
| `PriceChart` | `AreaChart` de Recharts con 12 meses de datos mock. Acento emerald. |
| `ArticuloCard` | Título, fecha formateada, resumen (max 2 líneas), link. |
| `NewsletterForm` | Input email + botón submit. Estado optimista: muestra éxito/error inline sin reload. |
| `PriceBadge` | Badge reutilizable: `▲ +5.1%` (emerald) o `▼ -0.8%` (red). Calcula color automáticamente. |

---

## 9. Rutas y renderizado

| Ruta | Renderizado | Notas |
|---|---|---|
| `/` | SSG | |
| `/distritos` | SSG | |
| `/barrios/[slug]` | SSG | `generateStaticParams` desde `getDistritos()` |
| `/ranking/mas-caros` | SSG | |
| `/ranking/mas-suben` | SSG | |
| `/ranking/mas-baratos` | SSG | |
| `/articulos` | SSG | |
| `/articulos/[slug]` | SSG | `generateStaticParams` desde slugs MDX |
| `/newsletter` | SSG | Formulario estático |
| `/sobre` | SSG | |
| `/aviso-legal` | SSG | |
| `/privacidad` | SSG | |
| `/cookies` | SSG | |
| `POST /api/newsletter` | Route Handler | Valida email, append a JSON |

### SEO
Todas las páginas exportan `metadata` o `generateMetadata`. Patrón de título: `"[Nombre] · Radar Inmobiliario Madrid"`. El `layout.tsx` define `metadataBase` con el dominio Vercel.

---

## 10. Newsletter Route Handler (`/api/newsletter/route.ts`)

1. Recibe `POST { email: string }`
2. Valida formato de email con regex básico
3. Lee `data/newsletter-subs.json` (crea array vacío si no existe)
4. Si el email ya existe, responde `{ success: true, alreadySubscribed: true }`
5. Si es nuevo, hace append y escribe el archivo
6. Responde `{ success: true }` o `{ error: string }` con status apropiado

---

## 11. Artículos MDX

### Frontmatter
```yaml
---
title: string
fecha: string        # ISO: "2025-05-01"
resumen: string      # Max ~160 chars (usado en cards y meta description)
autor: string
tags: string[]
---
```

### `lib/mdx.ts`
- `getArticulos(): ArticuloMeta[]` — lee todos los .mdx, extrae frontmatter, ordena por fecha desc
- `getArticuloBySlug(slug)` — lee el MDX completo para renderizar

### Artículos de ejemplo (MVP)
1. `"El mapa del precio del m² en Madrid: qué ha cambiado en 2025"` — análisis por distritos
2. `"Los 5 barrios donde más ha subido el precio este año"` — ranking con contexto

---

## 12. Configuración del proyecto

- **ESLint:** config de Next.js (`next/core-web-vitals`) + reglas TypeScript estrictas
- **Prettier:** `singleQuote: true`, `semi: false`, `tabWidth: 2`, `printWidth: 100`
- **Aliases de importación:** `@/` apunta a la raíz del proyecto (configurado en `tsconfig.json` y `next.config.ts`)
- **`.gitignore`:** incluye `data/newsletter-subs.json` (datos de usuarios), `.superpowers/`

---

## 13. Lo que queda fuera del MVP

- Datos reales (se añaden sustituyendo los JSON)
- Mapa interactivo de barrios dentro de un distrito
- Filtros en rankings (por variación, por precio)
- Búsqueda de barrios
- Integración con servicio de email real (Mailchimp, Resend)
- Panel de administración para actualizar datos
- Comentarios en artículos
