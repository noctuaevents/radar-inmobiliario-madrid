# Comparador de Zonas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Crear la ruta `/comparar` con selector de 4 distritos y tabla comparativa de 5 métricas, reutilizando exclusivamente datos y utilidades ya existentes.

**Architecture:** `app/comparar/page.tsx` (Server Component) lee `searchParams` de forma asíncrona, resuelve slugs con `getDistritoBySlug` y descarta los inválidos silenciosamente. Delega presentación a `ComparadorTabla` (server puro) y `ComparadorSelector` (client, usa `useRouter` para sincronizar con la URL). La URL es la única fuente de verdad — ningún `useState` para la selección.

**Tech Stack:** Next.js 16 App Router, TypeScript, Tailwind CSS v4, Vitest con entorno `node` (sin jsdom — tests de lógica pura únicamente).

---

## Mapa de archivos

| Archivo | Acción | Responsabilidad |
|---|---|---|
| `lib/format.ts` | Crear | `mesAnio(iso: string): string` — extraída de la página de distrito |
| `app/distritos/[slug]/page.tsx` | Modificar (líneas 31–36) | Eliminar `mesAnio` local, importar desde `lib/format` |
| `components/comparar/ComparadorTabla.tsx` | Crear | Tabla HTML semántica: 5 filas × N columnas, puro presentacional |
| `components/comparar/ComparadorSelector.tsx` | Crear | 4 `<select>` nativos, `onChange` → `router.replace` |
| `app/comparar/page.tsx` | Crear | Lee `searchParams`, resuelve distritos, orquesta selector + tabla |
| `__tests__/comparar.test.ts` | Crear | Tests de `mesAnio`, resolución de slugs y construcción de URL |

---

## Task 1: Extraer `mesAnio` a `lib/format.ts`

**Files:**
- Create: `lib/format.ts`
- Modify: `app/distritos/[slug]/page.tsx`
- Test: `__tests__/comparar.test.ts`

- [ ] **Step 1: Crear `__tests__/comparar.test.ts` con el test de `mesAnio` (debe fallar)**

```ts
import { describe, it, expect } from 'vitest'
import { mesAnio } from '@/lib/format'

describe('mesAnio', () => {
  it('convierte 2026-04-01 a "abril 2026"', () => {
    expect(mesAnio('2026-04-01')).toBe('abril 2026')
  })
  it('convierte 2025-01-15 a "enero 2025"', () => {
    expect(mesAnio('2025-01-15')).toBe('enero 2025')
  })
  it('convierte 2026-12-01 a "diciembre 2026"', () => {
    expect(mesAnio('2026-12-01')).toBe('diciembre 2026')
  })
})
```

- [ ] **Step 2: Ejecutar — verificar que falla**

```bash
cd /c/Users/zarog/Proyectos/radar-inmobiliario-madrid && npx vitest run __tests__/comparar.test.ts
```

Expected: FAIL con `Cannot find module '@/lib/format'`

- [ ] **Step 3: Crear `lib/format.ts`**

```ts
export function mesAnio(iso: string): string {
  const [yyyy, mm] = iso.split('-')
  const meses = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
  ]
  return `${meses[parseInt(mm, 10) - 1] ?? ''} ${yyyy}`.trim()
}
```

- [ ] **Step 4: Ejecutar — verificar que pasa**

```bash
npx vitest run __tests__/comparar.test.ts
```

Expected: PASS (3 tests)

- [ ] **Step 5: Actualizar `app/distritos/[slug]/page.tsx`**

Eliminar las líneas 31–36 (función `mesAnio` local):

```ts
// ELIMINAR estas líneas:
function mesAnio(iso: string): string {
  const [yyyy, mm] = iso.split('-')
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
  const i = parseInt(mm, 10) - 1
  return `${meses[i] ?? ''} ${yyyy}`.trim()
}
```

Y añadir el import en la sección de imports (línea ~11):

```ts
import { mesAnio } from '@/lib/format'
```

- [ ] **Step 6: Verificar build — sin errores de compilación**

```bash
npm run build 2>&1 | tail -20
```

Expected: build completo sin errores TypeScript.

- [ ] **Step 7: Commit**

```bash
git add lib/format.ts app/distritos/slug/page.tsx __tests__/comparar.test.ts
git commit -m "feat: extract mesAnio to lib/format.ts"
```

---

## Task 2: Tests de resolución de distritos y construcción de URL

**Files:**
- Modify: `__tests__/comparar.test.ts` (reemplazar con versión completa)

- [ ] **Step 1: Reemplazar `__tests__/comparar.test.ts` con el archivo completo**

```ts
import { describe, it, expect, vi } from 'vitest'
import { mesAnio } from '@/lib/format'
import type { Distrito } from '@/types'

// ── Mock de fs para que lib/data no lea el disco ─────────────────────────────

const mockDistritos: Distrito[] = [
  {
    slug: 'salamanca',
    nombre: 'Salamanca',
    precioMedio: 10189,
    variacionAnual: 6.3,
    ranking: 1,
    barrios: ['recoletos', 'goya', 'lista', 'fuente-del-berro'],
    ultimaActualizacion: '2026-04-01',
  },
  {
    slug: 'chamberi',
    nombre: 'Chamberí',
    precioMedio: 8992,
    variacionAnual: 14.2,
    ranking: 2,
    barrios: ['almagro', 'trafalgar', 'rios-rosas', 'arapiles'],
  },
  {
    slug: 'centro',
    nombre: 'Centro',
    precioMedio: 7800,
    variacionAnual: -2.1,
    ranking: 3,
    barrios: ['sol', 'embajadores'],
    ultimaActualizacion: '2026-04-01',
  },
  {
    slug: 'latina',
    nombre: 'Latina',
    precioMedio: 3200,
    variacionAnual: 3.5,
    ranking: 10,
    barrios: ['carabanchel'],
  },
]

vi.mock('fs', () => ({
  default: {
    readFileSync: vi.fn((filePath: string) => {
      if (String(filePath).includes('distritos')) return JSON.stringify(mockDistritos)
      return '[]'
    }),
  },
}))

const { getDistritoBySlug } = await import('@/lib/data')

// ── Helper que replica la lógica de resolución del page.tsx ──────────────────

function resolveDistritos(
  params: { a?: string; b?: string; c?: string; d?: string }
): Distrito[] {
  const slugs = [params.a, params.b, params.c, params.d].filter(Boolean) as string[]
  return slugs
    .map((slug) => getDistritoBySlug(slug))
    .filter((d): d is Distrito => Boolean(d))
}

// ── Helper que replica la lógica de buildUrl del ComparadorSelector ──────────

function buildUrl(params: Record<string, string | undefined>): string {
  const filtered = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v)
  ) as Record<string, string>
  return '/comparar?' + new URLSearchParams(filtered).toString()
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe('mesAnio', () => {
  it('convierte 2026-04-01 a "abril 2026"', () => {
    expect(mesAnio('2026-04-01')).toBe('abril 2026')
  })
  it('convierte 2025-01-15 a "enero 2025"', () => {
    expect(mesAnio('2025-01-15')).toBe('enero 2025')
  })
  it('convierte 2026-12-01 a "diciembre 2026"', () => {
    expect(mesAnio('2026-12-01')).toBe('diciembre 2026')
  })
})

describe('Comparador — resolución de distritos desde params', () => {
  it('2 slugs válidos → 2 distritos en orden', () => {
    const result = resolveDistritos({ a: 'salamanca', b: 'chamberi' })
    expect(result).toHaveLength(2)
    expect(result[0].slug).toBe('salamanca')
    expect(result[1].slug).toBe('chamberi')
  })

  it('4 slugs válidos → 4 distritos', () => {
    const result = resolveDistritos({ a: 'salamanca', b: 'chamberi', c: 'centro', d: 'latina' })
    expect(result).toHaveLength(4)
  })

  it('slug inválido "zzz" se ignora silenciosamente', () => {
    const result = resolveDistritos({ a: 'zzz', b: 'salamanca' })
    expect(result).toHaveLength(1)
    expect(result[0].slug).toBe('salamanca')
  })

  it('sin params → array vacío → UI muestra estado vacío', () => {
    expect(resolveDistritos({})).toHaveLength(0)
  })
})

describe('ComparadorSelector — buildUrl', () => {
  it('2 parámetros → URL correcta', () => {
    expect(buildUrl({ a: 'salamanca', b: 'chamberi' }))
      .toBe('/comparar?a=salamanca&b=chamberi')
  })

  it('slot vacío → no aparece en la URL', () => {
    expect(buildUrl({ a: 'salamanca', b: '' }))
      .toBe('/comparar?a=salamanca')
  })

  it('4 parámetros → URL con los 4 slugs', () => {
    expect(buildUrl({ a: 'salamanca', b: 'chamberi', c: 'centro', d: 'latina' }))
      .toBe('/comparar?a=salamanca&b=chamberi&c=centro&d=latina')
  })
})
```

- [ ] **Step 2: Ejecutar — verificar que todos pasan**

```bash
npx vitest run __tests__/comparar.test.ts
```

Expected: PASS (10 tests: 3 mesAnio + 4 resolución + 3 URL)

- [ ] **Step 3: Commit**

```bash
git add __tests__/comparar.test.ts
git commit -m "test: add comparador resolution and URL construction tests"
```

---

## Task 3: Crear `components/comparar/ComparadorTabla.tsx`

**Files:**
- Create: `components/comparar/ComparadorTabla.tsx`

- [ ] **Step 1: Crear el componente**

```tsx
import Link from 'next/link'
import type { Distrito } from '@/types'
import { mesAnio } from '@/lib/format'

interface Props {
  distritos: Distrito[]
}

export function ComparadorTabla({ distritos }: Props) {
  return (
    <div className="overflow-x-auto mt-8 rounded-2xl border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="py-3 px-5 text-left text-slate-400 font-medium w-44"></th>
            {distritos.map((d) => (
              <th key={d.slug} className="py-3 px-5 text-left">
                <p className="font-bold text-slate-900 text-base">{d.nombre}</p>
                <Link
                  href={`/distritos/${d.slug}`}
                  className="text-xs text-emerald-600 hover:underline font-normal"
                >
                  Ver detalle →
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-slate-50">
            <td className="py-3 px-5 text-slate-500 font-medium">Precio €/m²</td>
            {distritos.map((d) => (
              <td key={d.slug} className="py-3 px-5 font-bold text-slate-900 tabular-nums">
                {d.precioMedio.toLocaleString('es-ES')} €
              </td>
            ))}
          </tr>
          <tr className="border-b border-slate-50 bg-slate-50/50">
            <td className="py-3 px-5 text-slate-500 font-medium">Variación anual</td>
            {distritos.map((d) => (
              <td
                key={d.slug}
                className={`py-3 px-5 font-semibold tabular-nums ${
                  d.variacionAnual >= 0 ? 'text-emerald-600' : 'text-rose-500'
                }`}
              >
                {d.variacionAnual >= 0 ? '+' : ''}
                {d.variacionAnual.toFixed(1)}%
              </td>
            ))}
          </tr>
          <tr className="border-b border-slate-50">
            <td className="py-3 px-5 text-slate-500 font-medium">Ranking</td>
            {distritos.map((d) => (
              <td key={d.slug} className="py-3 px-5 font-bold text-slate-900">
                #{d.ranking}
              </td>
            ))}
          </tr>
          <tr className="border-b border-slate-50 bg-slate-50/50">
            <td className="py-3 px-5 text-slate-500 font-medium">Nº barrios</td>
            {distritos.map((d) => (
              <td key={d.slug} className="py-3 px-5 text-slate-900">
                {d.barrios.length}
              </td>
            ))}
          </tr>
          <tr>
            <td className="py-3 px-5 text-slate-500 font-medium">Datos</td>
            {distritos.map((d) => (
              <td key={d.slug} className="py-3 px-5">
                {d.ultimaActualizacion ? (
                  <span className="text-slate-600 tabular-nums">
                    {mesAnio(d.ultimaActualizacion)}
                  </span>
                ) : (
                  <span className="text-amber-600">Pendientes</span>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 2: Verificar tipos**

```bash
npx tsc --noEmit 2>&1 | head -30
```

Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add components/comparar/ComparadorTabla.tsx
git commit -m "feat: add ComparadorTabla server component"
```

---

## Task 4: Crear `components/comparar/ComparadorSelector.tsx`

**Files:**
- Create: `components/comparar/ComparadorSelector.tsx`

- [ ] **Step 1: Crear el componente**

```tsx
'use client'

import { useRouter } from 'next/navigation'
import type { Distrito } from '@/types'

interface Props {
  distritos: Distrito[]
  seleccion: (string | undefined)[]
}

const LABELS = ['Distrito A', 'Distrito B', 'Distrito C', 'Distrito D']
const KEYS = ['a', 'b', 'c', 'd'] as const

export function ComparadorSelector({ distritos, seleccion }: Props) {
  const router = useRouter()

  function handleChange(key: 'a' | 'b' | 'c' | 'd', value: string) {
    const current: Record<string, string | undefined> = {
      a: seleccion[0],
      b: seleccion[1],
      c: seleccion[2],
      d: seleccion[3],
    }
    const updated = { ...current, [key]: value || undefined }
    const filtered = Object.fromEntries(
      Object.entries(updated).filter(([, v]) => v)
    ) as Record<string, string>
    router.replace('/comparar?' + new URLSearchParams(filtered).toString())
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
      {KEYS.map((key, i) => (
        <div key={key} className="flex flex-col gap-1.5">
          <label
            htmlFor={`select-${key}`}
            className="text-xs text-slate-500 font-semibold uppercase tracking-wider"
          >
            {LABELS[i]}
          </label>
          <select
            id={`select-${key}`}
            value={seleccion[i] ?? ''}
            onChange={(e) => handleChange(key, e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="">— vacío —</option>
            {distritos.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.nombre}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Verificar tipos**

```bash
npx tsc --noEmit 2>&1 | head -30
```

Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add components/comparar/ComparadorSelector.tsx
git commit -m "feat: add ComparadorSelector client component"
```

---

## Task 5: Crear `app/comparar/page.tsx`

**Files:**
- Create: `app/comparar/page.tsx`

- [ ] **Step 1: Confirmar patrón de `searchParams` en Next.js 16**

Verificar que `searchParams` es `Promise<...>` igual que `params` en `app/distritos/[slug]/page.tsx:13`. Ambos se resuelven con `await`.

- [ ] **Step 2: Crear la página**

```tsx
import type { Metadata } from 'next'
import { getDistritoBySlug, getDistritos } from '@/lib/data'
import type { Distrito } from '@/types'
import { ComparadorSelector } from '@/components/comparar/ComparadorSelector'
import { ComparadorTabla } from '@/components/comparar/ComparadorTabla'

interface Props {
  searchParams: Promise<{ a?: string; b?: string; c?: string; d?: string }>
}

export const metadata: Metadata = {
  title: 'Comparador de distritos · Madrid',
  description:
    'Compara hasta 4 distritos de Madrid lado a lado: precio €/m², variación anual y ranking.',
}

export default async function ComparadorPage({ searchParams }: Props) {
  const params = await searchParams
  const slugs = [params.a, params.b, params.c, params.d].filter(Boolean) as string[]
  const distritos = slugs
    .map((slug) => getDistritoBySlug(slug))
    .filter((d): d is Distrito => Boolean(d))

  return (
    <div className="bg-stone-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-1">
          Comparador de distritos
        </h1>
        <p className="text-slate-500 text-sm mb-2">
          Selecciona hasta 4 distritos para comparar precio, variación anual y ranking.
        </p>
        <ComparadorSelector
          distritos={getDistritos()}
          seleccion={[params.a, params.b, params.c, params.d]}
        />
        {distritos.length >= 2 ? (
          <ComparadorTabla distritos={distritos} />
        ) : (
          <div className="mt-16 text-center space-y-2">
            <p className="text-lg font-medium text-slate-600">
              Elige al menos 2 distritos para comparar.
            </p>
            <p className="text-sm text-slate-400">
              Usa los desplegables de arriba para seleccionar los distritos.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Verificar tipos**

```bash
npx tsc --noEmit 2>&1 | head -30
```

Expected: sin errores.

- [ ] **Step 4: Commit**

```bash
git add app/comparar/page.tsx
git commit -m "feat: add /comparar page — district comparison with URL-as-state"
```

---

## Task 6: Validación final

**Files:** ninguno (solo verificación)

- [ ] **Step 1: Suite de tests completa**

```bash
npx vitest run
```

Expected: todos los tests pasan, incluidos `__tests__/comparar.test.ts` y los existentes en `__tests__/lib/`.

- [ ] **Step 2: Lint**

```bash
npm run lint
```

Expected: sin errores.

- [ ] **Step 3: Build de producción**

```bash
npm run build 2>&1 | tail -30
```

Expected: build completo. La ruta `/comparar` debe aparecer en la lista de rutas estáticas generadas.

- [ ] **Step 4: Nota sobre sitemap**

`app/sitemap.ts` no existe en el proyecto. La ruta `/comparar` no aparecerá en ningún sitemap automático. Queda pendiente para cuando se implemente el sitemap dinámico.

- [ ] **Step 5: Commit final (si quedan cambios sin commitear)**

```bash
git status
# Solo si hay cambios pendientes:
git add -A && git commit -m "chore: comparador de zonas complete"
```
