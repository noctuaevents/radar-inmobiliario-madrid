# Indicadores de Contexto Urbano — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Añadir indicadores de contexto urbano (seguridad, equipamientos, verde/movilidad, demografía) a cada ficha de distrito y sustituir el widget de predicciones con voto por un bloque de "Movimientos destacados" cross-distrito.

**Architecture:** Fichero `data/distritos-indicadores.json` (21 registros) paralelo a `distritos.json`, accedido con dos funciones síncronas en `lib/data.ts`. UI como Server Components insertados sin modificar el resto de la ficha. `MovimientosDestacados` reemplaza `NoticiasMercadoPrediccion` en el side panel de `NoticiasSection`.

**Tech Stack:** Next.js App Router (Server Components), TypeScript, Vitest, lucide-react, Tailwind CSS.

---

> ⚠️ **EJECUCIÓN POR FASES**: Cada fase termina con `### ⛔ STOP`. Detente ahí y espera revisión antes de continuar.

---

## Mapa de ficheros

| Fichero | Acción | Responsabilidad |
|---------|--------|-----------------|
| `types/index.ts` | Modificar | Añadir `MetricaTemporal` e `IndicadoresDistrito` |
| `data/distritos-indicadores.json` | Crear | 21 registros skeleton (todo null) |
| `lib/data.ts` | Modificar | `getIndicadores()`, `getIndicadoresByDistrito()` |
| `data/SCHEMA.md` | Modificar | Documentar el nuevo fichero |
| `__tests__/lib/data.test.ts` | Modificar | Tests para las dos nuevas funciones |
| `scripts/sources/indicadores-seguridad.mjs` | Crear | Parser CSV infracciones penales |
| `scripts/update-seguridad.mjs` | Crear | CLI dry-run/--write seguridad |
| `scripts/sources/indicadores-equipamientos.mjs` | Crear | Parser CSV equipamientos |
| `scripts/update-equipamientos.mjs` | Crear | CLI dry-run/--write equipamientos |
| `scripts/sources/indicadores-verde-movilidad.mjs` | Crear | Parser CSV zonas verdes + estaciones |
| `scripts/update-verde-movilidad.mjs` | Crear | CLI dry-run/--write verde/movilidad |
| `scripts/sources/indicadores-demografia.mjs` | Crear | Parser CSV padrón + INE renta |
| `scripts/update-demografia.mjs` | Crear | CLI dry-run/--write demografía + derivados |
| `data/_sources/README-indicadores.md` | Crear | Tabla de URLs verificadas |
| `__tests__/scripts/indicadores-seguridad.test.mjs` | Crear | Tests parser seguridad |
| `__tests__/scripts/indicadores-equipamientos.test.mjs` | Crear | Tests parser equipamientos |
| `__tests__/scripts/indicadores-verde-movilidad.test.mjs` | Crear | Tests parser verde/movilidad |
| `__tests__/scripts/indicadores-demografia.test.mjs` | Crear | Tests parser demografía |
| `components/data/DistritoIndicadores.tsx` | Crear | 4 tarjetas contexto urbano (Server Component) |
| `app/distritos/[slug]/page.tsx` | Modificar | Insertar `<DistritoIndicadores>` |
| `components/data/MovimientosDestacados.tsx` | Crear | Top 6 cambios inter-distrito (Server Component) |
| `components/data/NoticiasSection.tsx` | Modificar | Sustituir `NoticiasMercadoPrediccion` |
| `components/data/NoticiasMercadoPrediccion.tsx` | Eliminar | — |
| `__tests__/movimientos-destacados.test.ts` | Crear | Tests lógica de selección y ordenación |
| `scripts/cross-check-sources.mjs` | Modificar | Añadir cobertura de indicadores |

---

## FASE 1 — Modelo de datos

### Task 1: Añadir tipos a types/index.ts

**Files:**
- Modify: `types/index.ts`

- [ ] **Step 1: Añadir al final del fichero (después de `PrecioHistorial`)**

```ts
export interface MetricaTemporal {
  valor: number | null
  valorAnterior: number | null
  periodo: string | null
}

export interface IndicadoresDistrito {
  slug: string
  nombre: string

  infraccionesPenales: MetricaTemporal
  infraccionesPor1000Hab: MetricaTemporal

  centrosEducativos: number | null
  centrosSalud: number | null
  bibliotecas: number | null
  instalacionesDeportivas: number | null

  superficieVerdeHa: number | null
  superficieVerdePorHab: number | null
  estacionesMetroCercanias: number | null
  estacionesBicimad: number | null

  poblacion: MetricaTemporal
  densidadHabKm2: number | null
  edadMedia: number | null
  rentaMediaHogar: MetricaTemporal

  verified: boolean
  ultimaActualizacion: string | null
  fuentes: Fuente[]
}
```

- [ ] **Step 2: Verificar tipos**

```bash
npx tsc --noEmit
```

Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add types/index.ts
git commit -m "feat(types): add MetricaTemporal and IndicadoresDistrito"
```

---

### Task 2: Tests para getIndicadores y getIndicadoresByDistrito (TDD)

**Files:**
- Modify: `__tests__/lib/data.test.ts`

- [ ] **Step 1: Reemplazar el fichero completo con la versión actualizada**

El mock actual usa `includes('distritos')` que también matchea `distritos-indicadores`. Hay que ordenar los checks: primero el más específico.

```ts
import { describe, it, expect, vi } from 'vitest'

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

const nullMetrica = { valor: null, valorAnterior: null, periodo: null }

const mockIndicadores = [
  {
    slug: 'salamanca', nombre: 'Salamanca',
    infraccionesPenales: { valor: 1200, valorAnterior: 1300, periodo: '2023' },
    infraccionesPor1000Hab: { valor: 7.2, valorAnterior: 7.8, periodo: '2023' },
    centrosEducativos: 45, centrosSalud: 12, bibliotecas: 3, instalacionesDeportivas: 8,
    superficieVerdeHa: 210, superficieVerdePorHab: 14.1,
    estacionesMetroCercanias: 9, estacionesBicimad: 15,
    poblacion: { valor: 148000, valorAnterior: 145000, periodo: '2023' },
    densidadHabKm2: 24000, edadMedia: 43.2,
    rentaMediaHogar: { valor: 48000, valorAnterior: 45000, periodo: '2021' },
    verified: true, ultimaActualizacion: '2024-01', fuentes: [],
  },
  {
    slug: 'usera', nombre: 'Usera',
    infraccionesPenales: nullMetrica, infraccionesPor1000Hab: nullMetrica,
    centrosEducativos: null, centrosSalud: null, bibliotecas: null, instalacionesDeportivas: null,
    superficieVerdeHa: null, superficieVerdePorHab: null,
    estacionesMetroCercanias: null, estacionesBicimad: null,
    poblacion: nullMetrica, densidadHabKm2: null, edadMedia: null,
    rentaMediaHogar: nullMetrica,
    verified: false, ultimaActualizacion: null, fuentes: [],
  },
]

vi.mock('fs', () => ({
  default: {
    readFileSync: vi.fn((filePath: string) => {
      const p = String(filePath)
      if (p.includes('distritos-indicadores')) return JSON.stringify(mockIndicadores)
      if (p.includes('distritos'))             return JSON.stringify(mockDistritos)
      if (p.includes('barrios'))               return JSON.stringify(mockBarrios)
      return '[]'
    }),
  },
}))

// Import AFTER mocking fs
const { getDistritos, getDistritoBySlug, getBarrios, getBarriosByDistrito, getBarrioBySlug,
        getRankingMasCaros, getRankingMasSuben, getRankingMasBaratos, generateMockHistorial,
        getIndicadores, getIndicadoresByDistrito } =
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

describe('getIndicadores', () => {
  it('returns all indicators', () => {
    expect(getIndicadores()).toHaveLength(2)
  })
})

describe('getIndicadoresByDistrito', () => {
  it('returns indicators for matching slug', () => {
    const ind = getIndicadoresByDistrito('salamanca')
    expect(ind).toBeDefined()
    expect(ind?.infraccionesPenales.valor).toBe(1200)
  })
  it('returns undefined for unknown slug', () => {
    expect(getIndicadoresByDistrito('unknown')).toBeUndefined()
  })
  it('returns record with all-null metrics for unpopulated district', () => {
    const ind = getIndicadoresByDistrito('usera')
    expect(ind?.verified).toBe(false)
    expect(ind?.centrosEducativos).toBeNull()
  })
})
```

- [ ] **Step 2: Ejecutar el test — debe fallar porque las funciones no existen aún**

```bash
npm test -- __tests__/lib/data.test.ts
```

Expected: FAIL con "getIndicadores is not a function" o similar.

- [ ] **Step 3: Commit del test**

```bash
git add __tests__/lib/data.test.ts
git commit -m "test(lib/data): add tests for getIndicadores and getIndicadoresByDistrito"
```

---

### Task 3: Crear data/distritos-indicadores.json

**Files:**
- Create: `data/distritos-indicadores.json`

- [ ] **Step 1: Crear el fichero**

```json
[
  { "slug": "centro",               "nombre": "Centro",               "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "arganzuela",           "nombre": "Arganzuela",           "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "retiro",               "nombre": "Retiro",               "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "salamanca",            "nombre": "Salamanca",            "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "chamartin",            "nombre": "Chamartín",            "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "tetuan",               "nombre": "Tetuán",               "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "chamberi",             "nombre": "Chamberí",             "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "fuencarral-el-pardo",  "nombre": "Fuencarral-El Pardo",  "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "moncloa-aravaca",      "nombre": "Moncloa-Aravaca",      "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "latina",               "nombre": "Latina",               "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "carabanchel",          "nombre": "Carabanchel",          "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "usera",                "nombre": "Usera",                "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "puente-de-vallecas",   "nombre": "Puente de Vallecas",   "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "moratalaz",            "nombre": "Moratalaz",            "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "ciudad-lineal",        "nombre": "Ciudad Lineal",        "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "hortaleza",            "nombre": "Hortaleza",            "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "villaverde",           "nombre": "Villaverde",           "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "villa-de-vallecas",    "nombre": "Villa de Vallecas",    "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "vicalvaro",            "nombre": "Vicálvaro",            "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "san-blas-canillejas",  "nombre": "San Blas-Canillejas",  "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] },
  { "slug": "barajas",              "nombre": "Barajas",              "infraccionesPenales": { "valor": null, "valorAnterior": null, "periodo": null }, "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null }, "centrosEducativos": null, "centrosSalud": null, "bibliotecas": null, "instalacionesDeportivas": null, "superficieVerdeHa": null, "superficieVerdePorHab": null, "estacionesMetroCercanias": null, "estacionesBicimad": null, "poblacion": { "valor": null, "valorAnterior": null, "periodo": null }, "densidadHabKm2": null, "edadMedia": null, "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null }, "verified": false, "ultimaActualizacion": null, "fuentes": [] }
]
```

- [ ] **Step 2: Commit**

```bash
git add data/distritos-indicadores.json
git commit -m "feat(data): add distritos-indicadores.json skeleton (21 districts, all null)"
```

---

### Task 4: Añadir funciones a lib/data.ts

**Files:**
- Modify: `lib/data.ts`

- [ ] **Step 1: Actualizar el import de tipos en la primera línea**

Reemplazar:
```ts
import type { Distrito, Barrio, PrecioHistorial } from '@/types'
```
Por:
```ts
import type { Distrito, Barrio, PrecioHistorial, IndicadoresDistrito } from '@/types'
```

- [ ] **Step 2: Añadir las dos funciones al final del fichero**

```ts
export function getIndicadores(): IndicadoresDistrito[] {
  return readJSON<IndicadoresDistrito[]>('distritos-indicadores.json')
}

export function getIndicadoresByDistrito(slug: string): IndicadoresDistrito | undefined {
  return getIndicadores().find((i) => i.slug === slug)
}
```

- [ ] **Step 3: Ejecutar el test — debe pasar ahora**

```bash
npm test -- __tests__/lib/data.test.ts
```

Expected: todos los tests PASS, incluyendo los 3 nuevos de `getIndicadores*`.

- [ ] **Step 4: Commit**

```bash
git add lib/data.ts
git commit -m "feat(lib/data): add getIndicadores and getIndicadoresByDistrito"
```

---

### Task 5: Documentar en data/SCHEMA.md

**Files:**
- Modify: `data/SCHEMA.md`

- [ ] **Step 1: Añadir nueva sección antes del apartado `## Workflow recomendado`**

```markdown
## `distritos-indicadores.json`

Indicadores de contexto urbano, uno por distrito (21 registros). Paralelo a
`distritos.json` — mismo `slug` como clave de join. Se actualiza por categoría
con los scripts de la Fase 2; cada script hace dry-run por defecto y escribe
solo con `--write`.

Métricas derivadas (`infraccionesPor1000Hab`, `superficieVerdePorHab`) se
calculan en el script de ingesta a partir de los valores base y la población
del padrón. **No se calculan en runtime.**

`fuentes[].campo` referencia la categoría completa del dataset, no el campo
individual: `"seguridad"` | `"equipamientos"` | `"verde-movilidad"` | `"demografia"`.

```ts
type MetricaTemporal = {
  valor: number | null          // valor más reciente disponible
  valorAnterior: number | null  // periodo anterior (para MovimientosDestacados)
  periodo: string | null        // "YYYY" o "YYYY-MM"
}

type IndicadoresDistrito = {
  slug: string
  nombre: string

  // Seguridad — fuente: datos.madrid.es (Anuario / Infracciones penales)
  infraccionesPenales: MetricaTemporal
  infraccionesPor1000Hab: MetricaTemporal  // derivado

  // Equipamiento — fuente: datos.madrid.es (catálogos de equipamientos)
  centrosEducativos: number | null
  centrosSalud: number | null
  bibliotecas: number | null
  instalacionesDeportivas: number | null

  // Verde y movilidad — fuente: datos.madrid.es + Metro de Madrid + EMT BiciMAD
  superficieVerdeHa: number | null
  superficieVerdePorHab: number | null      // m²/hab, derivado
  estacionesMetroCercanias: number | null
  estacionesBicimad: number | null

  // Demografía y renta — fuente: Padrón Municipal (datos.madrid.es) + INE Atlas Renta
  poblacion: MetricaTemporal
  densidadHabKm2: number | null
  edadMedia: number | null
  rentaMediaHogar: MetricaTemporal          // €/año por hogar

  verified: boolean
  ultimaActualizacion: string | null
  fuentes: Fuente[]
}
```
```

- [ ] **Step 2: Commit**

```bash
git add data/SCHEMA.md
git commit -m "docs(schema): document distritos-indicadores.json"
```

---

### Task 6: Verificar suite completa + build

- [ ] **Step 1: Ejecutar todos los tests**

```bash
npm test
```

Expected: todos los tests existentes en verde + los 3 nuevos de `getIndicadores*`.

- [ ] **Step 2: Build**

```bash
npx next build
```

Expected: build sin errores.

---

### ⛔ STOP FASE 1 — Espera revisión antes de continuar

---

## FASE 2 — Scripts de ingesta

> En esta fase **cada dataset requiere verificación previa**. El primer step de cada script es confirmar la URL real y descargar el fichero a `data/_sources/`. No implementes el parser hasta tener el fichero.
>
> La tabla de equivalencias `SLUG_MAP` es idéntica en los 4 scripts — cópiala sin modificar.

### SLUG_MAP (reutilizar en los 4 scripts)

```js
const SLUG_MAP = {
  'Centro':               'centro',
  'Arganzuela':           'arganzuela',
  'Retiro':               'retiro',
  'Salamanca':            'salamanca',
  'Chamartín':            'chamartin',
  'Tetuán':               'tetuan',
  'Chamberí':             'chamberi',
  'Fuencarral-El Pardo':  'fuencarral-el-pardo',
  'Moncloa-Aravaca':      'moncloa-aravaca',
  'Latina':               'latina',
  'Carabanchel':          'carabanchel',
  'Usera':                'usera',
  'Puente de Vallecas':   'puente-de-vallecas',
  'Moratalaz':            'moratalaz',
  'Ciudad Lineal':        'ciudad-lineal',
  'Hortaleza':            'hortaleza',
  'Villaverde':           'villaverde',
  'Villa de Vallecas':    'villa-de-vallecas',
  'Vicálvaro':            'vicalvaro',
  'San Blas-Canillejas':  'san-blas-canillejas',
  'Barajas':              'barajas',
}
```

---

### Task 7: Script seguridad

**Files:**
- Create: `data/_sources/README-indicadores.md`
- Create: `scripts/sources/indicadores-seguridad.mjs`
- Create: `scripts/update-seguridad.mjs`
- Create: `__tests__/scripts/indicadores-seguridad.test.mjs`

- [ ] **Step 1: Verificar y descargar dataset de infracciones penales**

Buscar en `https://datos.madrid.es` el dataset "Infracciones penales por distrito". También disponible en el Anuario Estadístico del Ayuntamiento. Descargar a `data/_sources/infracciones-penales-distrito.csv`.

Si el dataset no está disponible por distrito, documentarlo en el README y dejar `infraccionesPenales` en null para esta fase.

- [ ] **Step 2: Crear data/_sources/README-indicadores.md**

```markdown
# Fuentes para distritos-indicadores.json

| Campo | Dataset | URL real | Formato | Descarga |
|-------|---------|----------|---------|----------|
| seguridad | Infracciones penales por distrito | (rellenar tras verificar) | CSV | 2026-05-22 |
| equipamientos | Catálogos equipamientos municipales | https://datos.madrid.es | CSV | — |
| verde-movilidad | Zonas verdes + estaciones | https://datos.madrid.es | CSV | — |
| demografia | Padrón Municipal + INE Atlas Renta | https://datos.madrid.es / ine.es | CSV | — |

## Notas sobre campos no disponibles por distrito

_Anotar aquí si algún campo no tiene dataset a nivel de distrito._
```

- [ ] **Step 3: Escribir el test (antes del parser)**

```js
import { describe, it, expect } from 'vitest'
import { parseInfraccionesCsv } from '../../scripts/sources/indicadores-seguridad.mjs'

// Ajustar separador y nombres de columna tras inspeccionar el CSV real
const CSV_MUESTRA = [
  'Distrito;Infracciones 2023;Infracciones 2022',
  'Centro;12345;13200',
  'Arganzuela;5678;5900',
].join('\n')

describe('parseInfraccionesCsv', () => {
  it('parsea infracciones penales por distrito', () => {
    const result = parseInfraccionesCsv(CSV_MUESTRA, '2026-05-22')
    const centro = result.get('centro')
    expect(centro).toBeDefined()
    expect(centro.infraccionesPenales.valor).toBe(12345)
    expect(centro.infraccionesPenales.valorAnterior).toBe(13200)
    expect(centro.infraccionesPenales.periodo).toBe('2023')
  })
  it('devuelve Map vacío con input vacío', () => {
    expect(parseInfraccionesCsv('', '2026-05-22').size).toBe(0)
  })
  it('mapea nombre oficial Ayto a slug del proyecto', () => {
    const result = parseInfraccionesCsv(CSV_MUESTRA, '2026-05-22')
    expect(result.has('centro')).toBe(true)
    expect(result.has('arganzuela')).toBe(true)
  })
  it('ignora filas sin slug conocido', () => {
    const csv = ['Distrito;N 2023;N 2022', 'DistritoInventado;999;888'].join('\n')
    expect(parseInfraccionesCsv(csv, '2026-05-22').size).toBe(0)
  })
})
```

- [ ] **Step 4: Ejecutar test — debe fallar**

```bash
npm test -- __tests__/scripts/indicadores-seguridad.test.mjs
```

Expected: FAIL "Cannot find module".

- [ ] **Step 5: Implementar scripts/sources/indicadores-seguridad.mjs**

```js
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')

const SLUG_MAP = {
  'Centro': 'centro', 'Arganzuela': 'arganzuela', 'Retiro': 'retiro',
  'Salamanca': 'salamanca', 'Chamartín': 'chamartin', 'Tetuán': 'tetuan',
  'Chamberí': 'chamberi', 'Fuencarral-El Pardo': 'fuencarral-el-pardo',
  'Moncloa-Aravaca': 'moncloa-aravaca', 'Latina': 'latina',
  'Carabanchel': 'carabanchel', 'Usera': 'usera',
  'Puente de Vallecas': 'puente-de-vallecas', 'Moratalaz': 'moratalaz',
  'Ciudad Lineal': 'ciudad-lineal', 'Hortaleza': 'hortaleza',
  'Villaverde': 'villaverde', 'Villa de Vallecas': 'villa-de-vallecas',
  'Vicálvaro': 'vicalvaro', 'San Blas-Canillejas': 'san-blas-canillejas',
  'Barajas': 'barajas',
}

/**
 * @param {string} csvText
 * @param {string} fechaConsulta  YYYY-MM-DD
 * @param {{ sep?: string, colDistrito?: number, colActual?: number, colAnterior?: number }} opts
 * @returns {Map<string, { infraccionesPenales: object, fuente: object }>}
 */
export function parseInfraccionesCsv(csvText, fechaConsulta, opts = {}) {
  const { sep = ';', colDistrito = 0, colActual = 1, colAnterior = 2 } = opts
  const result = new Map()
  if (!csvText?.trim()) return result

  const lines = csvText.trim().split('\n')
  if (lines.length < 2) return result

  const headers = lines[0].split(sep)
  const periodoActual   = headers[colActual]?.match(/\d{4}/)?.[0] ?? null
  const periodoAnterior = headers[colAnterior]?.match(/\d{4}/)?.[0] ?? null

  for (const line of lines.slice(1)) {
    const cols = line.split(sep).map(c => c.trim())
    const slug = SLUG_MAP[cols[colDistrito]]
    if (!slug) continue

    const parse = (s) => {
      const n = parseFloat((s ?? '').replace(/\./g, '').replace(',', '.'))
      return isNaN(n) ? null : n
    }

    result.set(slug, {
      infraccionesPenales: {
        valor:         parse(cols[colActual]),
        valorAnterior: parse(cols[colAnterior]),
        periodo:       periodoActual,
      },
      fuente: {
        campo: 'seguridad',
        fuente: 'Anuario Estadístico — Ayuntamiento de Madrid',
        url: 'https://datos.madrid.es',
        fechaConsulta,
      },
    })
  }
  return result
}

export function readInfraccionesCsv(sourcesDir = join(ROOT, 'data/_sources')) {
  try { return readFileSync(join(sourcesDir, 'infracciones-penales-distrito.csv'), 'utf-8') }
  catch { return null }
}
```

- [ ] **Step 6: Ejecutar test — debe pasar**

```bash
npm test -- __tests__/scripts/indicadores-seguridad.test.mjs
```

Expected: PASS.

- [ ] **Step 7: Implementar scripts/update-seguridad.mjs**

```js
#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseInfraccionesCsv, readInfraccionesCsv } from './sources/indicadores-seguridad.mjs'

const ROOT  = join(dirname(fileURLToPath(import.meta.url)), '..')
const D     = (p) => join(ROOT, p)
const FECHA = new Date().toISOString().slice(0, 10)
const WRITE = process.argv.includes('--write')

const csvText = readInfraccionesCsv()
if (!csvText) {
  console.error('❌  No encontrado: data/_sources/infracciones-penales-distrito.csv')
  process.exit(1)
}

const parsed = parseInfraccionesCsv(csvText, FECHA)
if (parsed.size === 0) {
  console.error('❌  El parser no extrajo datos. Revisa separador y columnas.')
  process.exit(1)
}

const indicadores = JSON.parse(readFileSync(D('data/distritos-indicadores.json'), 'utf8'))

let updated = 0
for (const ind of indicadores) {
  const data = parsed.get(ind.slug)
  if (!data) continue
  ind.infraccionesPenales = data.infraccionesPenales
  const fIdx = ind.fuentes.findIndex(f => f.campo === 'seguridad')
  if (fIdx >= 0) ind.fuentes[fIdx] = data.fuente
  else ind.fuentes.push(data.fuente)
  ind.ultimaActualizacion = FECHA.slice(0, 7)
  updated++
}

console.log(`\n📊  Seguridad — ${parsed.size} parseados, ${updated} actualizados`)
for (const [slug, d] of parsed) {
  console.log(`  ${slug.padEnd(22)} ${d.infraccionesPenales.valor}`)
}

if (!WRITE) {
  console.log('\n⚠️   DRY RUN — ejecuta con --write para persistir')
  process.exit(0)
}

writeFileSync(D('data/distritos-indicadores.json'), JSON.stringify(indicadores, null, 2) + '\n')
console.log('✅  data/distritos-indicadores.json actualizado (seguridad)')
```

- [ ] **Step 8: Dry-run**

```bash
node scripts/update-seguridad.mjs
```

Expected: tabla con infracciones, línea "DRY RUN".

- [ ] **Step 9: Commit**

```bash
git add scripts/sources/indicadores-seguridad.mjs scripts/update-seguridad.mjs \
        __tests__/scripts/indicadores-seguridad.test.mjs \
        data/_sources/README-indicadores.md
git commit -m "feat(scripts): add update-seguridad with parser and dry-run CLI"
```

---

### Task 8: Script equipamientos

**Files:**
- Create: `scripts/sources/indicadores-equipamientos.mjs`
- Create: `scripts/update-equipamientos.mjs`
- Create: `__tests__/scripts/indicadores-equipamientos.test.mjs`

- [ ] **Step 1: Verificar y descargar datasets**

Buscar en `https://datos.madrid.es` los 4 datasets. Descargar a:
- `data/_sources/centros-educativos-distrito.csv`
- `data/_sources/centros-salud-distrito.csv`
- `data/_sources/bibliotecas-distrito.csv`
- `data/_sources/instalaciones-deportivas-distrito.csv`

Si el dataset tiene registros individuales (un equipamiento por fila con columna de distrito), se cuenta por distrito. Si ya viene agrupado, se lee directamente.

Actualizar `data/_sources/README-indicadores.md` con las URLs.

- [ ] **Step 2: Escribir el test**

```js
import { describe, it, expect } from 'vitest'
import { parseEquipamientosCsv } from '../../scripts/sources/indicadores-equipamientos.mjs'

const CSV_AGRUPADO = [
  'Distrito;Centros',
  'Centro;42',
  'Arganzuela;28',
].join('\n')

const CSV_POR_EQUIPAMIENTO = [
  'NOMBRE;DISTRITO',
  'IES Cervantes;Centro',
  'CEIP Pradolongo;Centro',
  'IES Vallecas;Arganzuela',
].join('\n')

describe('parseEquipamientosCsv — agrupado', () => {
  it('lee total por distrito directamente', () => {
    const r = parseEquipamientosCsv(CSV_AGRUPADO, { sep: ';', colDistrito: 0, colValor: 1, countRows: false })
    expect(r.get('centro')?.value).toBe(42)
    expect(r.get('arganzuela')?.value).toBe(28)
  })
})

describe('parseEquipamientosCsv — por equipamiento', () => {
  it('cuenta registros por distrito', () => {
    const r = parseEquipamientosCsv(CSV_POR_EQUIPAMIENTO, { sep: ';', colDistrito: 1, countRows: true })
    expect(r.get('centro')?.value).toBe(2)
    expect(r.get('arganzuela')?.value).toBe(1)
  })
})

describe('parseEquipamientosCsv — edge cases', () => {
  it('devuelve Map vacío con input vacío', () => {
    expect(parseEquipamientosCsv('', {}).size).toBe(0)
  })
  it('ignora filas con distrito desconocido', () => {
    const csv = ['Distrito;N', 'DistritoFalso;10'].join('\n')
    expect(parseEquipamientosCsv(csv, { sep: ';', colDistrito: 0, colValor: 1 }).size).toBe(0)
  })
})
```

- [ ] **Step 3: Ejecutar test — debe fallar**

```bash
npm test -- __tests__/scripts/indicadores-equipamientos.test.mjs
```

Expected: FAIL "Cannot find module".

- [ ] **Step 4: Implementar scripts/sources/indicadores-equipamientos.mjs**

```js
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')

const SLUG_MAP = {
  'Centro': 'centro', 'Arganzuela': 'arganzuela', 'Retiro': 'retiro',
  'Salamanca': 'salamanca', 'Chamartín': 'chamartin', 'Tetuán': 'tetuan',
  'Chamberí': 'chamberi', 'Fuencarral-El Pardo': 'fuencarral-el-pardo',
  'Moncloa-Aravaca': 'moncloa-aravaca', 'Latina': 'latina',
  'Carabanchel': 'carabanchel', 'Usera': 'usera',
  'Puente de Vallecas': 'puente-de-vallecas', 'Moratalaz': 'moratalaz',
  'Ciudad Lineal': 'ciudad-lineal', 'Hortaleza': 'hortaleza',
  'Villaverde': 'villaverde', 'Villa de Vallecas': 'villa-de-vallecas',
  'Vicálvaro': 'vicalvaro', 'San Blas-Canillejas': 'san-blas-canillejas',
  'Barajas': 'barajas',
}

/**
 * @param {string} csvText
 * @param {{ sep?: string, colDistrito?: number, colValor?: number, countRows?: boolean }} opts
 * @returns {Map<string, { value: number }>}
 */
export function parseEquipamientosCsv(csvText, opts = {}) {
  const { sep = ';', colDistrito = 0, colValor = 1, countRows = false } = opts
  const result = new Map()
  if (!csvText?.trim()) return result

  const lines = csvText.trim().split('\n').slice(1)
  for (const line of lines) {
    const cols = line.split(sep).map(c => c.trim())
    const slug = SLUG_MAP[cols[colDistrito]]
    if (!slug) continue

    if (countRows) {
      result.set(slug, { value: (result.get(slug)?.value ?? 0) + 1 })
    } else {
      const value = parseInt(cols[colValor], 10)
      if (!isNaN(value)) result.set(slug, { value })
    }
  }
  return result
}

export function readEquipamientoCsv(filename, sourcesDir = join(ROOT, 'data/_sources')) {
  try { return readFileSync(join(sourcesDir, filename), 'utf-8') } catch { return null }
}
```

- [ ] **Step 5: Ejecutar test — debe pasar**

```bash
npm test -- __tests__/scripts/indicadores-equipamientos.test.mjs
```

Expected: PASS.

- [ ] **Step 6: Implementar scripts/update-equipamientos.mjs**

```js
#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseEquipamientosCsv, readEquipamientoCsv } from './sources/indicadores-equipamientos.mjs'

const ROOT  = join(dirname(fileURLToPath(import.meta.url)), '..')
const D     = (p) => join(ROOT, p)
const FECHA = new Date().toISOString().slice(0, 10)
const WRITE = process.argv.includes('--write')

// Ajustar opts según formato real de cada CSV tras Step 1
const DATASETS = [
  { file: 'centros-educativos-distrito.csv',       campo: 'centrosEducativos',      opts: { sep: ';', colDistrito: 0, colValor: 1 } },
  { file: 'centros-salud-distrito.csv',            campo: 'centrosSalud',           opts: { sep: ';', colDistrito: 0, colValor: 1 } },
  { file: 'bibliotecas-distrito.csv',              campo: 'bibliotecas',            opts: { sep: ';', colDistrito: 0, colValor: 1 } },
  { file: 'instalaciones-deportivas-distrito.csv', campo: 'instalacionesDeportivas', opts: { sep: ';', colDistrito: 0, colValor: 1 } },
]

const indicadores = JSON.parse(readFileSync(D('data/distritos-indicadores.json'), 'utf8'))
let anyData = false

for (const { file, campo, opts } of DATASETS) {
  const csv = readEquipamientoCsv(file)
  if (!csv) { console.warn(`⚠️  Sin fichero: data/_sources/${file} — ${campo} omitido`); continue }
  const parsed = parseEquipamientosCsv(csv, opts)
  if (parsed.size === 0) { console.warn(`⚠️  Parser vacío para ${file}`); continue }
  anyData = true
  for (const ind of indicadores) {
    const d = parsed.get(ind.slug)
    if (d != null) ind[campo] = d.value
  }
  console.log(`✓  ${campo.padEnd(28)} ${parsed.size} distritos`)
}

if (!anyData) { console.error('❌  Ningún dataset disponible.'); process.exit(1) }

const fuente = {
  campo: 'equipamientos',
  fuente: 'Portal de Datos Abiertos — Ayuntamiento de Madrid',
  url: 'https://datos.madrid.es',
  fechaConsulta: FECHA,
}
for (const ind of indicadores) {
  const idx = ind.fuentes.findIndex(f => f.campo === 'equipamientos')
  if (idx >= 0) ind.fuentes[idx] = fuente
  else ind.fuentes.push(fuente)
  ind.ultimaActualizacion = FECHA.slice(0, 7)
}

if (!WRITE) { console.log('\n⚠️   DRY RUN — ejecuta con --write para persistir'); process.exit(0) }
writeFileSync(D('data/distritos-indicadores.json'), JSON.stringify(indicadores, null, 2) + '\n')
console.log('✅  data/distritos-indicadores.json actualizado (equipamientos)')
```

- [ ] **Step 7: Dry-run**

```bash
node scripts/update-equipamientos.mjs
```

- [ ] **Step 8: Commit**

```bash
git add scripts/sources/indicadores-equipamientos.mjs scripts/update-equipamientos.mjs \
        __tests__/scripts/indicadores-equipamientos.test.mjs
git commit -m "feat(scripts): add update-equipamientos with parser and dry-run CLI"
```

---

### Task 9: Script verde y movilidad

**Files:**
- Create: `scripts/sources/indicadores-verde-movilidad.mjs`
- Create: `scripts/update-verde-movilidad.mjs`
- Create: `__tests__/scripts/indicadores-verde-movilidad.test.mjs`

- [ ] **Step 1: Verificar y descargar datasets**

- Zonas verdes: `https://datos.madrid.es` → buscar "zonas verdes municipales". Si el dataset tiene una zona verde por fila con columna `DISTRITO` y `SUPERFICIE_HA`, agregar por distrito sumando superficies.
- Estaciones Metro/Cercanías: `https://datos.madrid.es` → "estaciones metro" o "red de Metro". Si solo hay coordenadas, puede que sea necesario usar el campo de distrito si existe; si no, documentarlo como campo pendiente.
- BiciMAD estaciones: `https://datos.madrid.es` → "BiciMAD estaciones".

Descargar a:
- `data/_sources/zonas-verdes-distrito.csv`
- `data/_sources/estaciones-metro-cercanias.csv`
- `data/_sources/estaciones-bicimad.csv`

Actualizar `data/_sources/README-indicadores.md`.

- [ ] **Step 2: Escribir el test**

```js
import { describe, it, expect } from 'vitest'
import { parseZonasVerdesCsv, parseEstacionesCsv } from '../../scripts/sources/indicadores-verde-movilidad.mjs'

// Ajustar según formato real. Dos variantes: agrupado por distrito o por zona.
const CSV_VERDE_AGRUPADO = [
  'Distrito;Superficie_ha',
  'Centro;85.3',
  'Arganzuela;210.7',
].join('\n')

const CSV_VERDE_POR_ZONA = [
  'Nombre;Distrito;Superficie_ha',
  'El Retiro;Retiro;118.0',
  'Parque Sur;Arganzuela;50.0',
  'Parque Norte;Arganzuela;30.0',
].join('\n')

const CSV_ESTACIONES = [
  'Nombre;Distrito',
  'Sol;Centro',
  'Opera;Centro',
  'Lavapiés;Arganzuela',
].join('\n')

describe('parseZonasVerdesCsv — agrupado', () => {
  it('lee superficie por distrito', () => {
    const r = parseZonasVerdesCsv(CSV_VERDE_AGRUPADO, '2026-05-22', { colDistrito: 0, colSuperficie: 1, agrupar: false })
    expect(r.get('centro')?.superficieVerdeHa).toBeCloseTo(85.3)
  })
})

describe('parseZonasVerdesCsv — por zona', () => {
  it('suma superficies de zonas del mismo distrito', () => {
    const r = parseZonasVerdesCsv(CSV_VERDE_POR_ZONA, '2026-05-22', { colDistrito: 1, colSuperficie: 2, agrupar: true })
    expect(r.get('arganzuela')?.superficieVerdeHa).toBeCloseTo(80.0)
  })
})

describe('parseEstacionesCsv', () => {
  it('cuenta estaciones por distrito', () => {
    const r = parseEstacionesCsv(CSV_ESTACIONES, '2026-05-22', { colDistrito: 1 })
    expect(r.get('centro')?.count).toBe(2)
    expect(r.get('arganzuela')?.count).toBe(1)
  })
  it('devuelve Map vacío con input vacío', () => {
    expect(parseEstacionesCsv('', '2026-05-22', {}).size).toBe(0)
  })
})
```

- [ ] **Step 3: Ejecutar test — debe fallar**

```bash
npm test -- __tests__/scripts/indicadores-verde-movilidad.test.mjs
```

- [ ] **Step 4: Implementar scripts/sources/indicadores-verde-movilidad.mjs**

```js
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')

const SLUG_MAP = {
  'Centro': 'centro', 'Arganzuela': 'arganzuela', 'Retiro': 'retiro',
  'Salamanca': 'salamanca', 'Chamartín': 'chamartin', 'Tetuán': 'tetuan',
  'Chamberí': 'chamberi', 'Fuencarral-El Pardo': 'fuencarral-el-pardo',
  'Moncloa-Aravaca': 'moncloa-aravaca', 'Latina': 'latina',
  'Carabanchel': 'carabanchel', 'Usera': 'usera',
  'Puente de Vallecas': 'puente-de-vallecas', 'Moratalaz': 'moratalaz',
  'Ciudad Lineal': 'ciudad-lineal', 'Hortaleza': 'hortaleza',
  'Villaverde': 'villaverde', 'Villa de Vallecas': 'villa-de-vallecas',
  'Vicálvaro': 'vicalvaro', 'San Blas-Canillejas': 'san-blas-canillejas',
  'Barajas': 'barajas',
}

/**
 * @param {string} csvText
 * @param {string} fechaConsulta
 * @param {{ sep?: string, colDistrito?: number, colSuperficie?: number, agrupar?: boolean }} opts
 * agrupar=true: cada fila es una zona verde → sumar por distrito
 * agrupar=false: cada fila ya tiene el total del distrito
 */
export function parseZonasVerdesCsv(csvText, fechaConsulta, opts = {}) {
  const { sep = ';', colDistrito = 0, colSuperficie = 1, agrupar = false } = opts
  const result = new Map()
  if (!csvText?.trim()) return result

  for (const line of csvText.trim().split('\n').slice(1)) {
    const cols = line.split(sep).map(c => c.trim())
    const slug = SLUG_MAP[cols[colDistrito]]
    if (!slug) continue
    const val = parseFloat(cols[colSuperficie]?.replace(',', '.'))
    if (isNaN(val)) continue

    if (agrupar) {
      const prev = result.get(slug)?.superficieVerdeHa ?? 0
      result.set(slug, { superficieVerdeHa: +(prev + val).toFixed(2) })
    } else {
      result.set(slug, { superficieVerdeHa: val })
    }
  }
  return result
}

/**
 * @param {string} csvText
 * @param {string} fechaConsulta
 * @param {{ sep?: string, colDistrito?: number }} opts
 */
export function parseEstacionesCsv(csvText, fechaConsulta, opts = {}) {
  const { sep = ';', colDistrito = 1 } = opts
  const result = new Map()
  if (!csvText?.trim()) return result

  for (const line of csvText.trim().split('\n').slice(1)) {
    const cols = line.split(sep).map(c => c.trim())
    const slug = SLUG_MAP[cols[colDistrito]]
    if (!slug) continue
    result.set(slug, { count: (result.get(slug)?.count ?? 0) + 1 })
  }
  return result
}

export function readCsv(filename, sourcesDir = join(ROOT, 'data/_sources')) {
  try { return readFileSync(join(sourcesDir, filename), 'utf-8') } catch { return null }
}
```

- [ ] **Step 5: Ejecutar test — debe pasar**

```bash
npm test -- __tests__/scripts/indicadores-verde-movilidad.test.mjs
```

Expected: PASS.

- [ ] **Step 6: Implementar scripts/update-verde-movilidad.mjs**

```js
#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseZonasVerdesCsv, parseEstacionesCsv, readCsv } from './sources/indicadores-verde-movilidad.mjs'

const ROOT  = join(dirname(fileURLToPath(import.meta.url)), '..')
const D     = (p) => join(ROOT, p)
const FECHA = new Date().toISOString().slice(0, 10)
const WRITE = process.argv.includes('--write')

const indicadores = JSON.parse(readFileSync(D('data/distritos-indicadores.json'), 'utf8'))

// Zonas verdes
const csvVerde = readCsv('zonas-verdes-distrito.csv')
if (csvVerde) {
  // Ajustar opts tras inspeccionar el CSV real
  const parsedVerde = parseZonasVerdesCsv(csvVerde, FECHA, { sep: ';', colDistrito: 0, colSuperficie: 1, agrupar: false })
  for (const ind of indicadores) {
    const d = parsedVerde.get(ind.slug)
    if (!d) continue
    ind.superficieVerdeHa = d.superficieVerdeHa
    if (ind.poblacion?.valor) {
      ind.superficieVerdePorHab = +(d.superficieVerdeHa * 10000 / ind.poblacion.valor).toFixed(2)
    }
  }
  console.log(`✓  superficieVerdeHa           ${parsedVerde.size} distritos`)
} else {
  console.warn('⚠️  Sin fichero: zonas-verdes-distrito.csv')
}

// Estaciones Metro/Cercanías
const csvMetro = readCsv('estaciones-metro-cercanias.csv')
if (csvMetro) {
  const parsedMetro = parseEstacionesCsv(csvMetro, FECHA, { sep: ';', colDistrito: 1 })
  for (const ind of indicadores) {
    const d = parsedMetro.get(ind.slug)
    if (d) ind.estacionesMetroCercanias = d.count
  }
  console.log(`✓  estacionesMetroCercanias    ${parsedMetro.size} distritos`)
} else {
  console.warn('⚠️  Sin fichero: estaciones-metro-cercanias.csv')
}

// BiciMAD
const csvBici = readCsv('estaciones-bicimad.csv')
if (csvBici) {
  const parsedBici = parseEstacionesCsv(csvBici, FECHA, { sep: ';', colDistrito: 1 })
  for (const ind of indicadores) {
    const d = parsedBici.get(ind.slug)
    if (d) ind.estacionesBicimad = d.count
  }
  console.log(`✓  estacionesBicimad           ${parsedBici.size} distritos`)
} else {
  console.warn('⚠️  Sin fichero: estaciones-bicimad.csv')
}

const fuente = { campo: 'verde-movilidad', fuente: 'Datos Abiertos Madrid + Metro de Madrid + EMT BiciMAD', url: 'https://datos.madrid.es', fechaConsulta: FECHA }
for (const ind of indicadores) {
  const idx = ind.fuentes.findIndex(f => f.campo === 'verde-movilidad')
  if (idx >= 0) ind.fuentes[idx] = fuente
  else ind.fuentes.push(fuente)
  ind.ultimaActualizacion = FECHA.slice(0, 7)
}

if (!WRITE) { console.log('\n⚠️   DRY RUN — ejecuta con --write para persistir'); process.exit(0) }
writeFileSync(D('data/distritos-indicadores.json'), JSON.stringify(indicadores, null, 2) + '\n')
console.log('✅  data/distritos-indicadores.json actualizado (verde y movilidad)')
```

- [ ] **Step 7: Dry-run**

```bash
node scripts/update-verde-movilidad.mjs
```

- [ ] **Step 8: Commit**

```bash
git add scripts/sources/indicadores-verde-movilidad.mjs scripts/update-verde-movilidad.mjs \
        __tests__/scripts/indicadores-verde-movilidad.test.mjs
git commit -m "feat(scripts): add update-verde-movilidad with parsers and dry-run CLI"
```

---

### Task 10: Script demografía y renta

**Files:**
- Create: `scripts/sources/indicadores-demografia.mjs`
- Create: `scripts/update-demografia.mjs`
- Create: `__tests__/scripts/indicadores-demografia.test.mjs`

- [ ] **Step 1: Verificar y descargar datasets**

- Padrón Municipal: `https://datos.madrid.es` → buscar "estadística padrón municipal distritos". Suele tener población, edad media y densidad.
- INE Atlas Renta: `https://www.ine.es/experimental/atlas/experimental_atlas.htm` → descargar tabla de renta media por hogar a nivel de sección censal o municipio. Si solo está a nivel municipal, anotar en README que `rentaMediaHogar` queda en null.

Descargar a:
- `data/_sources/padron-distritos.csv`
- `data/_sources/ine-renta-hogares-distritos.csv` (si existe a ese nivel)

- [ ] **Step 2: Escribir el test**

```js
import { describe, it, expect } from 'vitest'
import { parsePadronCsv, parseRentaCsv } from '../../scripts/sources/indicadores-demografia.mjs'

const CSV_PADRON = [
  'Distrito;Poblacion_2023;Poblacion_2022;Densidad_hab_km2;Edad_media',
  'Centro;138000;136500;54000;42.1',
  'Arganzuela;155000;153000;28000;40.8',
].join('\n')

const CSV_RENTA = [
  'Distrito;Renta_media_hogar_2021;Renta_media_hogar_2019',
  'Centro;48500;44000',
  'Arganzuela;35200;32000',
].join('\n')

describe('parsePadronCsv', () => {
  it('parsea población actual y anterior', () => {
    const r = parsePadronCsv(CSV_PADRON, '2026-05-22')
    expect(r.get('centro')?.poblacion.valor).toBe(138000)
    expect(r.get('centro')?.poblacion.valorAnterior).toBe(136500)
    expect(r.get('centro')?.poblacion.periodo).toBe('2023')
  })
  it('parsea densidad y edad media', () => {
    const r = parsePadronCsv(CSV_PADRON, '2026-05-22')
    expect(r.get('centro')?.densidadHabKm2).toBe(54000)
    expect(r.get('centro')?.edadMedia).toBeCloseTo(42.1)
  })
  it('devuelve Map vacío con input vacío', () => {
    expect(parsePadronCsv('', '2026-05-22').size).toBe(0)
  })
})

describe('parseRentaCsv', () => {
  it('parsea renta media hogar con comparativa', () => {
    const r = parseRentaCsv(CSV_RENTA, '2026-05-22')
    expect(r.get('centro')?.rentaMediaHogar.valor).toBe(48500)
    expect(r.get('centro')?.rentaMediaHogar.valorAnterior).toBe(44000)
    expect(r.get('centro')?.rentaMediaHogar.periodo).toBe('2021')
  })
})
```

- [ ] **Step 3: Ejecutar test — debe fallar**

```bash
npm test -- __tests__/scripts/indicadores-demografia.test.mjs
```

- [ ] **Step 4: Implementar scripts/sources/indicadores-demografia.mjs**

```js
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')

const SLUG_MAP = {
  'Centro': 'centro', 'Arganzuela': 'arganzuela', 'Retiro': 'retiro',
  'Salamanca': 'salamanca', 'Chamartín': 'chamartin', 'Tetuán': 'tetuan',
  'Chamberí': 'chamberi', 'Fuencarral-El Pardo': 'fuencarral-el-pardo',
  'Moncloa-Aravaca': 'moncloa-aravaca', 'Latina': 'latina',
  'Carabanchel': 'carabanchel', 'Usera': 'usera',
  'Puente de Vallecas': 'puente-de-vallecas', 'Moratalaz': 'moratalaz',
  'Ciudad Lineal': 'ciudad-lineal', 'Hortaleza': 'hortaleza',
  'Villaverde': 'villaverde', 'Villa de Vallecas': 'villa-de-vallecas',
  'Vicálvaro': 'vicalvaro', 'San Blas-Canillejas': 'san-blas-canillejas',
  'Barajas': 'barajas',
}

/**
 * @param {string} csvText — padrón con columnas Distrito;Pob_actual;Pob_anterior;Densidad;EdadMedia
 * @param {string} fechaConsulta
 * @param {{ sep?: string, cols?: { distrito:number, pobActual:number, pobAnterior:number, densidad:number, edadMedia:number } }} opts
 */
export function parsePadronCsv(csvText, fechaConsulta, opts = {}) {
  const sep = opts.sep ?? ';'
  const c = opts.cols ?? { distrito: 0, pobActual: 1, pobAnterior: 2, densidad: 3, edadMedia: 4 }
  const result = new Map()
  if (!csvText?.trim()) return result

  const lines = csvText.trim().split('\n')
  const headers = lines[0].split(sep)
  const periodoActual   = headers[c.pobActual]?.match(/\d{4}/)?.[0] ?? null
  const periodoAnterior = headers[c.pobAnterior]?.match(/\d{4}/)?.[0] ?? null

  for (const line of lines.slice(1)) {
    const cols = line.split(sep).map(x => x.trim())
    const slug = SLUG_MAP[cols[c.distrito]]
    if (!slug) continue

    const num = (i) => { const n = parseFloat(cols[i]?.replace(',', '.')); return isNaN(n) ? null : n }

    result.set(slug, {
      poblacion: { valor: num(c.pobActual), valorAnterior: num(c.pobAnterior), periodo: periodoActual },
      densidadHabKm2: num(c.densidad),
      edadMedia: num(c.edadMedia),
    })
  }
  return result
}

/**
 * @param {string} csvText — renta con columnas Distrito;Renta_actual;Renta_anterior
 * @param {string} fechaConsulta
 * @param {{ sep?: string, cols?: { distrito:number, actual:number, anterior:number } }} opts
 */
export function parseRentaCsv(csvText, fechaConsulta, opts = {}) {
  const sep = opts.sep ?? ';'
  const c = opts.cols ?? { distrito: 0, actual: 1, anterior: 2 }
  const result = new Map()
  if (!csvText?.trim()) return result

  const lines = csvText.trim().split('\n')
  const headers = lines[0].split(sep)
  const periodo = headers[c.actual]?.match(/\d{4}/)?.[0] ?? null

  for (const line of lines.slice(1)) {
    const cols = line.split(sep).map(x => x.trim())
    const slug = SLUG_MAP[cols[c.distrito]]
    if (!slug) continue
    const num = (i) => { const n = parseFloat(cols[i]?.replace(',', '.')); return isNaN(n) ? null : n }
    result.set(slug, {
      rentaMediaHogar: { valor: num(c.actual), valorAnterior: num(c.anterior), periodo },
    })
  }
  return result
}

export function readCsv(filename, sourcesDir = join(ROOT, 'data/_sources')) {
  try { return readFileSync(join(sourcesDir, filename), 'utf-8') } catch { return null }
}
```

- [ ] **Step 5: Ejecutar test — debe pasar**

```bash
npm test -- __tests__/scripts/indicadores-demografia.test.mjs
```

Expected: PASS.

- [ ] **Step 6: Implementar scripts/update-demografia.mjs**

```js
#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parsePadronCsv, parseRentaCsv, readCsv } from './sources/indicadores-demografia.mjs'

const ROOT  = join(dirname(fileURLToPath(import.meta.url)), '..')
const D     = (p) => join(ROOT, p)
const FECHA = new Date().toISOString().slice(0, 10)
const WRITE = process.argv.includes('--write')

const indicadores = JSON.parse(readFileSync(D('data/distritos-indicadores.json'), 'utf8'))

// Padrón
const csvPadron = readCsv('padron-distritos.csv')
if (csvPadron) {
  const parsed = parsePadronCsv(csvPadron, FECHA)
  for (const ind of indicadores) {
    const d = parsed.get(ind.slug)
    if (!d) continue
    ind.poblacion      = d.poblacion
    ind.densidadHabKm2 = d.densidadHabKm2
    ind.edadMedia      = d.edadMedia
  }
  console.log(`✓  poblacion / densidad / edadMedia  ${parsed.size} distritos`)
} else {
  console.warn('⚠️  Sin fichero: padron-distritos.csv')
}

// Renta
const csvRenta = readCsv('ine-renta-hogares-distritos.csv')
if (csvRenta) {
  const parsed = parseRentaCsv(csvRenta, FECHA)
  for (const ind of indicadores) {
    const d = parsed.get(ind.slug)
    if (d) ind.rentaMediaHogar = d.rentaMediaHogar
  }
  console.log(`✓  rentaMediaHogar                   ${parsed.size} distritos`)
} else {
  console.warn('⚠️  Sin fichero: ine-renta-hogares-distritos.csv — rentaMediaHogar queda null')
}

// Recalcular derivados que dependen de la población
for (const ind of indicadores) {
  const pob = ind.poblacion?.valor
  if (!pob) continue

  if (ind.infraccionesPenales?.valor !== null && ind.infraccionesPenales?.valor !== undefined) {
    ind.infraccionesPor1000Hab = {
      valor:         +(ind.infraccionesPenales.valor / pob * 1000).toFixed(2),
      valorAnterior: (ind.infraccionesPenales.valorAnterior && ind.poblacion?.valorAnterior)
        ? +(ind.infraccionesPenales.valorAnterior / ind.poblacion.valorAnterior * 1000).toFixed(2)
        : null,
      periodo: ind.infraccionesPenales.periodo,
    }
  }

  if (ind.superficieVerdeHa !== null && ind.superficieVerdeHa !== undefined) {
    ind.superficieVerdePorHab = +(ind.superficieVerdeHa * 10000 / pob).toFixed(2)
  }
}

// Marcar verified donde hay al menos población
for (const ind of indicadores) {
  if (ind.poblacion?.valor !== null) ind.verified = true
}

const fuente = { campo: 'demografia', fuente: 'Padrón Municipal — Ayuntamiento de Madrid / INE Atlas Renta', url: 'https://datos.madrid.es', fechaConsulta: FECHA }
for (const ind of indicadores) {
  const idx = ind.fuentes.findIndex(f => f.campo === 'demografia')
  if (idx >= 0) ind.fuentes[idx] = fuente
  else ind.fuentes.push(fuente)
  ind.ultimaActualizacion = FECHA.slice(0, 7)
}

if (!WRITE) { console.log('\n⚠️   DRY RUN — ejecuta con --write para persistir'); process.exit(0) }
writeFileSync(D('data/distritos-indicadores.json'), JSON.stringify(indicadores, null, 2) + '\n')
console.log('✅  data/distritos-indicadores.json actualizado (demografía + derivados recalculados)')
```

- [ ] **Step 7: Dry-run**

```bash
node scripts/update-demografia.mjs
```

- [ ] **Step 8: Ejecutar suite completa**

```bash
npm test
```

Expected: todos los tests en verde.

- [ ] **Step 9: Commit**

```bash
git add scripts/sources/indicadores-demografia.mjs scripts/update-demografia.mjs \
        __tests__/scripts/indicadores-demografia.test.mjs \
        data/_sources/README-indicadores.md
git commit -m "feat(scripts): add update-demografia with parsers, derived metrics, and verified flag"
```

---

### ⛔ STOP FASE 2 — Espera revisión antes de continuar

---

## FASE 3 — UI: DistritoIndicadores

### Task 11: Crear components/data/DistritoIndicadores.tsx

**Files:**
- Create: `components/data/DistritoIndicadores.tsx`

- [ ] **Step 1: Crear el componente**

```tsx
import { Shield, Building2, Leaf, Users } from 'lucide-react'
import type { IndicadoresDistrito } from '@/types'

function fmt(value: number | null, decimals = 0, suffix = ''): string {
  if (value === null) return '—'
  return value.toLocaleString('es-ES', { maximumFractionDigits: decimals }) + (suffix ? ` ${suffix}` : '')
}

function Delta({ actual, anterior }: { actual: number | null; anterior: number | null }) {
  if (actual === null || anterior === null || anterior === 0) return null
  const pct = ((actual - anterior) / anterior) * 100
  const sube = pct > 0
  return (
    <span className={`text-[11px] font-bold tabular-nums ml-1.5 ${sube ? 'text-emerald-600' : 'text-rose-600'}`}>
      {sube ? '+' : ''}{pct.toFixed(1)}%
    </span>
  )
}

function MetricRow({
  label,
  value,
  metrica,
}: {
  label: string
  value: string
  metrica?: { valor: number | null; valorAnterior: number | null }
}) {
  return (
    <div className="flex items-baseline justify-between py-2 border-b border-slate-100 last:border-0">
      <span className="text-[13px] text-slate-500">{label}</span>
      <span className="text-[13px] font-semibold text-slate-900 tabular-nums">
        {value}
        {metrica && <Delta actual={metrica.valor} anterior={metrica.valorAnterior} />}
      </span>
    </div>
  )
}

function Card({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
        <h3 className="text-sm font-bold text-slate-900 tracking-tight">{title}</h3>
      </div>
      <div>{children}</div>
    </div>
  )
}

export function DistritoIndicadores({ ind }: { ind: IndicadoresDistrito }) {
  return (
    <section>
      <h2 className="text-lg font-bold text-slate-900 mb-4 tracking-tight">Contexto urbano</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card icon={<Shield className="w-4 h-4 text-rose-600" />} title="Seguridad">
          <MetricRow
            label="Infracciones penales"
            value={fmt(ind.infraccionesPenales.valor)}
            metrica={ind.infraccionesPenales}
          />
          <MetricRow
            label="Por 1.000 habitantes"
            value={fmt(ind.infraccionesPor1000Hab.valor, 1)}
            metrica={ind.infraccionesPor1000Hab}
          />
        </Card>

        <Card icon={<Building2 className="w-4 h-4 text-sky-600" />} title="Equipamiento">
          <MetricRow label="Centros educativos"      value={fmt(ind.centrosEducativos)} />
          <MetricRow label="Centros de salud"        value={fmt(ind.centrosSalud)} />
          <MetricRow label="Bibliotecas"             value={fmt(ind.bibliotecas)} />
          <MetricRow label="Instalaciones deportivas" value={fmt(ind.instalacionesDeportivas)} />
        </Card>

        <Card icon={<Leaf className="w-4 h-4 text-emerald-600" />} title="Verde y movilidad">
          <MetricRow label="Zonas verdes (ha)"           value={fmt(ind.superficieVerdeHa, 1)} />
          <MetricRow label="m² verde por habitante"      value={fmt(ind.superficieVerdePorHab, 1)} />
          <MetricRow label="Estaciones Metro/Cercanías"  value={fmt(ind.estacionesMetroCercanias)} />
          <MetricRow label="Estaciones BiciMAD"          value={fmt(ind.estacionesBicimad)} />
        </Card>

        <Card icon={<Users className="w-4 h-4 text-violet-600" />} title="Demografía y renta">
          <MetricRow
            label="Población"
            value={fmt(ind.poblacion.valor)}
            metrica={ind.poblacion}
          />
          <MetricRow label="Densidad (hab/km²)"        value={fmt(ind.densidadHabKm2)} />
          <MetricRow label="Edad media"                value={fmt(ind.edadMedia, 1)} />
          <MetricRow
            label="Renta media hogar (€/año)"
            value={fmt(ind.rentaMediaHogar.valor)}
            metrica={ind.rentaMediaHogar}
          />
        </Card>
      </div>

      {ind.fuentes.length > 0 && (
        <p className="text-[11px] text-slate-400 mt-3">
          Fuentes:{' '}
          {ind.fuentes.map((f, i) => (
            <span key={f.campo}>
              {i > 0 && ' · '}
              <a
                href={f.url}
                target="_blank"
                rel="noopener"
                className="underline underline-offset-2 hover:text-slate-600"
              >
                {f.fuente}
              </a>{' '}
              ({f.fechaConsulta})
            </span>
          ))}
        </p>
      )}
    </section>
  )
}
```

- [ ] **Step 2: Verificar tipos**

```bash
npx tsc --noEmit
```

Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add components/data/DistritoIndicadores.tsx
git commit -m "feat(ui): add DistritoIndicadores server component (4 category cards)"
```

---

### Task 12: Integrar DistritoIndicadores en la ficha de distrito

**Files:**
- Modify: `app/distritos/[slug]/page.tsx`

- [ ] **Step 1: Añadir imports (al inicio del fichero, junto a los existentes)**

```tsx
import { DistritoIndicadores } from '@/components/data/DistritoIndicadores'
import { getIndicadoresByDistrito } from '@/lib/data'
```

- [ ] **Step 2: Obtener indicadores en DistritoPage**

Después de `const historial = ...` (línea ~48), añadir:

```tsx
const indicadores = getIndicadoresByDistrito(slug)
```

- [ ] **Step 3: Insertar bloque en el JSX**

Localizar el comentario `{/* Calculadora de rentabilidad */}` y añadir justo antes:

```tsx
{/* Contexto urbano */}
{indicadores && (
  <section className="mb-12">
    <DistritoIndicadores ind={indicadores} />
  </section>
)}
```

- [ ] **Step 4: Build de Next.js**

```bash
npx next build
```

Expected: build sin errores, 21 páginas de distrito generadas estáticamente.

- [ ] **Step 5: Commit**

```bash
git add app/distritos/[slug]/page.tsx
git commit -m "feat(distrito-page): integrate DistritoIndicadores section before calculadora"
```

---

### ⛔ STOP FASE 3 — Espera revisión antes de continuar

---

## FASE 4 — MovimientosDestacados

### Task 13: Crear components/data/MovimientosDestacados.tsx

**Files:**
- Create: `components/data/MovimientosDestacados.tsx`

- [ ] **Step 1: Crear el componente**

```tsx
import Link from 'next/link'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { getIndicadores } from '@/lib/data'
import type { IndicadoresDistrito, MetricaTemporal } from '@/types'

interface Movimiento {
  slug: string
  nombre: string
  label: string
  valorActual: string
  variacionPct: number
  tipo: 'mejora' | 'empeora'
}

function calcVariacion(m: MetricaTemporal): number | null {
  if (m.valor === null || m.valorAnterior === null || m.valorAnterior === 0) return null
  return ((m.valor - m.valorAnterior) / Math.abs(m.valorAnterior)) * 100
}

function fmt(value: number | null, decimals = 0, suffix = ''): string {
  if (value === null) return '—'
  return value.toLocaleString('es-ES', { maximumFractionDigits: decimals }) + (suffix ? ` ${suffix}` : '')
}

export function extraerMovimientos(todos: IndicadoresDistrito[]): Movimiento[] {
  const movimientos: Movimiento[] = []

  for (const ind of todos) {
    const varInf = calcVariacion(ind.infraccionesPenales)
    if (varInf !== null) {
      movimientos.push({
        slug: ind.slug, nombre: ind.nombre,
        label: 'Infracciones penales',
        valorActual: fmt(ind.infraccionesPenales.valor),
        variacionPct: varInf,
        tipo: varInf < 0 ? 'mejora' : 'empeora',
      })
    }

    const varPob = calcVariacion(ind.poblacion)
    if (varPob !== null && Math.abs(varPob) > 0.5) {
      movimientos.push({
        slug: ind.slug, nombre: ind.nombre,
        label: 'Crecimiento de población',
        valorActual: fmt(ind.poblacion.valor),
        variacionPct: varPob,
        tipo: varPob > 0 ? 'mejora' : 'empeora',
      })
    }

    const varRenta = calcVariacion(ind.rentaMediaHogar)
    if (varRenta !== null) {
      movimientos.push({
        slug: ind.slug, nombre: ind.nombre,
        label: 'Renta media hogar',
        valorActual: fmt(ind.rentaMediaHogar.valor, 0, '€'),
        variacionPct: varRenta,
        tipo: varRenta > 0 ? 'mejora' : 'empeora',
      })
    }
  }

  return movimientos
    .sort((a, b) => Math.abs(b.variacionPct) - Math.abs(a.variacionPct))
    .slice(0, 6)
}

export function MovimientosDestacados() {
  const todos = getIndicadores()
  const movimientos = extraerMovimientos(todos)

  if (movimientos.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold mb-1">
          Movimientos destacados
        </p>
        <p className="text-slate-400 text-sm mt-3">
          Disponible cuando haya datos históricos comparables.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold mb-1">
        Movimientos destacados
      </p>
      <h3 className="text-base font-bold text-slate-900 mb-5">
        Cambios más llamativos entre distritos
      </h3>

      <div className="space-y-3">
        {movimientos.map((m, i) => {
          const Icon = m.variacionPct > 0 ? TrendingUp : TrendingDown
          const color = m.tipo === 'mejora' ? 'text-emerald-600' : 'text-rose-600'
          const bg    = m.tipo === 'mejora' ? 'bg-emerald-50' : 'bg-rose-50'
          return (
            <Link
              key={i}
              href={`/distritos/${m.slug}`}
              className="flex items-center justify-between gap-3 group"
            >
              <div className="flex-1 min-w-0">
                <p className="text-[11px] uppercase tracking-[0.1em] text-slate-400 font-semibold truncate">
                  {m.nombre}
                </p>
                <p className="text-[13px] text-slate-700 leading-tight truncate group-hover:text-emerald-700 transition-colors">
                  {m.label}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-[13px] font-bold text-slate-900 tabular-nums">{m.valorActual}</p>
                <div className={`inline-flex items-center gap-1 text-[11px] font-bold tabular-nums ${color} ${bg} px-1.5 py-0.5 rounded`}>
                  <Icon className="w-3 h-3" />
                  {m.variacionPct > 0 ? '+' : ''}{m.variacionPct.toFixed(1)}%
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verificar tipos**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/data/MovimientosDestacados.tsx
git commit -m "feat(ui): add MovimientosDestacados server component"
```

---

### Task 14: Reemplazar NoticiasMercadoPrediccion en NoticiasSection.tsx

**Files:**
- Modify: `components/data/NoticiasSection.tsx`
- Delete: `components/data/NoticiasMercadoPrediccion.tsx`

- [ ] **Step 1: Actualizar import en NoticiasSection.tsx**

Reemplazar la línea:
```tsx
import { NoticiasMercadoPrediccion } from './NoticiasMercadoPrediccion'
```
Por:
```tsx
import { MovimientosDestacados } from './MovimientosDestacados'
```

- [ ] **Step 2: Sustituir el uso del componente**

Reemplazar:
```tsx
<NoticiasMercadoPrediccion />
```
Por:
```tsx
<MovimientosDestacados />
```

- [ ] **Step 3: Verificar que no quedan referencias a NoticiasMercadoPrediccion**

```bash
grep -r "NoticiasMercadoPrediccion" --include="*.tsx" --include="*.ts" .
```

Expected: solo aparece en `NoticiasMercadoPrediccion.tsx` (que vamos a borrar).

- [ ] **Step 4: Eliminar el fichero**

```bash
git rm components/data/NoticiasMercadoPrediccion.tsx
```

- [ ] **Step 5: Build final**

```bash
npx next build
```

Expected: sin errores.

- [ ] **Step 6: Commit**

```bash
git add components/data/NoticiasSection.tsx
git commit -m "feat(ui): replace NoticiasMercadoPrediccion with MovimientosDestacados"
```

---

### ⛔ STOP FASE 4 — Espera revisión antes de continuar

---

## FASE 5 — Tests y auditoría

### Task 15: Tests para la lógica de MovimientosDestacados

**Files:**
- Create: `__tests__/movimientos-destacados.test.ts`

- [ ] **Step 1: Crear el fichero de tests**

```ts
import { describe, it, expect } from 'vitest'
import type { IndicadoresDistrito } from '@/types'
import { extraerMovimientos } from '@/components/data/MovimientosDestacados'

const nullMetrica = { valor: null, valorAnterior: null, periodo: null }

function makeInd(slug: string, overrides: Partial<IndicadoresDistrito> = {}): IndicadoresDistrito {
  return {
    slug, nombre: slug,
    infraccionesPenales: nullMetrica, infraccionesPor1000Hab: nullMetrica,
    centrosEducativos: null, centrosSalud: null, bibliotecas: null, instalacionesDeportivas: null,
    superficieVerdeHa: null, superficieVerdePorHab: null,
    estacionesMetroCercanias: null, estacionesBicimad: null,
    poblacion: nullMetrica, densidadHabKm2: null, edadMedia: null,
    rentaMediaHogar: nullMetrica,
    verified: false, ultimaActualizacion: null, fuentes: [],
    ...overrides,
  }
}

describe('extraerMovimientos', () => {
  it('devuelve array vacío si todos los valorAnterior son null', () => {
    expect(extraerMovimientos([makeInd('centro'), makeInd('retiro')])).toHaveLength(0)
  })

  it('detecta bajada de infracciones como tipo mejora', () => {
    const ind = makeInd('centro', {
      infraccionesPenales: { valor: 1000, valorAnterior: 1200, periodo: '2023' },
    })
    const result = extraerMovimientos([ind])
    expect(result[0].tipo).toBe('mejora')
    expect(result[0].variacionPct).toBeCloseTo(-16.67, 1)
  })

  it('detecta subida de infracciones como tipo empeora', () => {
    const ind = makeInd('centro', {
      infraccionesPenales: { valor: 1400, valorAnterior: 1200, periodo: '2023' },
    })
    expect(extraerMovimientos([ind])[0].tipo).toBe('empeora')
  })

  it('detecta subida de renta como tipo mejora', () => {
    const ind = makeInd('centro', {
      rentaMediaHogar: { valor: 50000, valorAnterior: 45000, periodo: '2021' },
    })
    expect(extraerMovimientos([ind])[0].tipo).toBe('mejora')
  })

  it('ordena por magnitud absoluta de variación descendente', () => {
    const grande  = makeInd('grande',  { infraccionesPenales: { valor: 500,  valorAnterior: 1000, periodo: '2023' } })
    const pequeño = makeInd('pequeño', { infraccionesPenales: { valor: 950,  valorAnterior: 1000, periodo: '2023' } })
    const result = extraerMovimientos([pequeño, grande])
    expect(result[0].slug).toBe('grande')
  })

  it('limita a 6 movimientos aunque haya más candidatos', () => {
    const inds = Array.from({ length: 10 }, (_, i) =>
      makeInd(`d${i}`, { infraccionesPenales: { valor: 1000 + i * 50, valorAnterior: 1000, periodo: '2023' } })
    )
    expect(extraerMovimientos(inds)).toHaveLength(6)
  })

  it('ignora variación de población < 0.5% (ruido estadístico)', () => {
    const ind = makeInd('centro', {
      poblacion: { valor: 150300, valorAnterior: 150000, periodo: '2023' },
    })
    expect(extraerMovimientos([ind])).toHaveLength(0)
  })

  it('incluye variación de población >= 0.5%', () => {
    const ind = makeInd('centro', {
      poblacion: { valor: 151500, valorAnterior: 150000, periodo: '2023' },
    })
    expect(extraerMovimientos([ind])).toHaveLength(1)
  })
})
```

- [ ] **Step 2: Ejecutar tests**

```bash
npm test -- __tests__/movimientos-destacados.test.ts
```

Expected: todos PASS.

- [ ] **Step 3: Commit**

```bash
git add __tests__/movimientos-destacados.test.ts
git commit -m "test(ui): add tests for extraerMovimientos selection and ordering logic"
```

---

### Task 16: Extender cross-check-sources.mjs

**Files:**
- Modify: `scripts/cross-check-sources.mjs`

- [ ] **Step 1: Añadir sección al final de la función `main()`, antes del bloque de escritura del report**

Localizar la función `main()` en el fichero. Al final de su cuerpo (antes del código de `--write`), añadir:

```js
// ── Cobertura de distritos-indicadores.json ──────────────────────────────────
const indicadores = JSON.parse(readFileSync(D('data/distritos-indicadores.json'), 'utf8'))

const CAMPOS_IND = [
  'infraccionesPenales', 'centrosEducativos', 'centrosSalud', 'bibliotecas',
  'instalacionesDeportivas', 'superficieVerdeHa', 'estacionesMetroCercanias',
  'estacionesBicimad', 'poblacion', 'densidadHabKm2', 'edadMedia', 'rentaMediaHogar',
]

console.log('\n── distritos-indicadores.json ──────────────────────────────────')
let totalPoblados = 0
for (const ind of indicadores) {
  const poblados = CAMPOS_IND.filter(campo => {
    const val = ind[campo]
    return (val !== null && val !== undefined) &&
           (typeof val !== 'object' || val.valor !== null)
  }).length
  totalPoblados += poblados
  const pct = Math.round(poblados / CAMPOS_IND.length * 100)
  console.log(`  ${ind.slug.padEnd(24)} ${String(poblados).padStart(2)}/${CAMPOS_IND.length} campos (${pct}%)`)
}
const cobertura = Math.round(totalPoblados / (indicadores.length * CAMPOS_IND.length) * 100)
console.log(`\n  Cobertura global: ${cobertura}%`)
```

- [ ] **Step 2: Ejecutar**

```bash
node scripts/cross-check-sources.mjs
```

Expected: nueva sección "distritos-indicadores.json" con cobertura por distrito.

- [ ] **Step 3: Commit**

```bash
git add scripts/cross-check-sources.mjs
git commit -m "feat(scripts): extend cross-check to cover distritos-indicadores.json"
```

---

### Task 17: Verificación final

- [ ] **Step 1: Suite completa**

```bash
npm test
```

Expected: todos los tests en verde (los originales + los nuevos de esta feature).

- [ ] **Step 2: Build de Next.js**

```bash
npx next build
```

Expected: build sin errores, las 21 páginas de distrito generadas.

- [ ] **Step 3: Commit final si hay cambios pendientes**

```bash
git status
```

Si hay ficheros sin commitear:

```bash
git add <ficheros>
git commit -m "chore: final cleanup after indicadores implementation"
```

---

### ⛔ STOP FASE 5 — Revisión final completa
