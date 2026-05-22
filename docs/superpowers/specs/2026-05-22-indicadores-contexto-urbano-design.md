# Indicadores de contexto urbano por distrito

**Fecha:** 2026-05-22  
**Estado:** Aprobado

## Objetivo

Añadir a la ficha de cada distrito una vista de indicadores de contexto urbano en 4 categorías (seguridad, equipamiento y servicios, zonas verdes y movilidad, demografía y renta). Sustituir el widget de predicciones con voto (`NoticiasMercadoPrediccion`) por un bloque de "Movimientos destacados" que muestra los cambios más llamativos de esos indicadores entre distritos.

## Enfoque elegido

Un único fichero `data/distritos-indicadores.json` (21 registros, uno por distrito), paralelo a `distritos.json`. Mismo patrón de acceso que el resto de la capa de datos: `readJSON<T>()` + funciones síncronas en `lib/data.ts`.

Alternativas descartadas:
- **Datos embebidos en distritos.json**: hincha el modelo principal mezclando dos dominios.
- **Un fichero por categoría**: fragmenta innecesariamente; complica el join por distrito.

## Tipos (`types/index.ts`)

```ts
export interface MetricaTemporal {
  valor: number | null
  valorAnterior: number | null
  periodo: string | null  // YYYY o YYYY-MM
}

export interface IndicadoresDistrito {
  slug: string
  nombre: string

  // Seguridad
  infraccionesPenales: MetricaTemporal
  infraccionesPor1000Hab: MetricaTemporal   // derivado

  // Equipamiento y servicios
  centrosEducativos: number | null
  centrosSalud: number | null
  bibliotecas: number | null
  instalacionesDeportivas: number | null

  // Zonas verdes y movilidad
  superficieVerdeHa: number | null
  superficieVerdePorHab: number | null       // m²/hab, derivado
  estacionesMetroCercanias: number | null
  estacionesBicimad: number | null

  // Demografía y renta
  poblacion: MetricaTemporal
  densidadHabKm2: number | null
  edadMedia: number | null
  rentaMediaHogar: MetricaTemporal

  // Metadatos
  verified: boolean
  ultimaActualizacion: string | null
  fuentes: Fuente[]  // campo = "seguridad"|"equipamientos"|"verde-movilidad"|"demografia"
}
```

`MetricaTemporal` almacena valor actual + anterior + periodo para que `MovimientosDestacados` calcule variaciones sin lógica extra. `Fuente.campo` referencia la categoría completa del dataset, no el campo individual, porque un solo dataset alimenta varios campos a la vez.

## JSON skeleton (`data/distritos-indicadores.json`)

Array de 21 objetos con todos los valores a `null`, `verified: false`, `fuentes: []`. Los slugs son exactamente los mismos que en `distritos.json`.

```json
[
  {
    "slug": "centro",
    "nombre": "Centro",
    "infraccionesPenales":    { "valor": null, "valorAnterior": null, "periodo": null },
    "infraccionesPor1000Hab": { "valor": null, "valorAnterior": null, "periodo": null },
    "centrosEducativos": null,
    "centrosSalud": null,
    "bibliotecas": null,
    "instalacionesDeportivas": null,
    "superficieVerdeHa": null,
    "superficieVerdePorHab": null,
    "estacionesMetroCercanias": null,
    "estacionesBicimad": null,
    "poblacion":       { "valor": null, "valorAnterior": null, "periodo": null },
    "densidadHabKm2": null,
    "edadMedia": null,
    "rentaMediaHogar": { "valor": null, "valorAnterior": null, "periodo": null },
    "verified": false,
    "ultimaActualizacion": null,
    "fuentes": []
  }
]
```

## Capa de datos (`lib/data.ts`)

```ts
export function getIndicadores(): IndicadoresDistrito[] {
  return readJSON<IndicadoresDistrito[]>('distritos-indicadores.json')
}

export function getIndicadoresByDistrito(slug: string): IndicadoresDistrito | undefined {
  return getIndicadores().find((i) => i.slug === slug)
}
```

## Documentación (`data/SCHEMA.md`)

Nueva sección `## distritos-indicadores.json` con definición de tipos, descripción de las 4 categorías y nota sobre métricas derivadas.

## Fases de implementación

| Fase | Contenido | Entrega |
|------|-----------|---------|
| 1 | Tipos, JSON skeleton, lib/data.ts, SCHEMA.md | `npm test` verde, build limpio |
| 2 | 4 scripts de ingesta (dry-run/--write), datos reales de fuentes oficiales | Datos con `verified:true` para campos poblados |
| 3 | `DistritoIndicadores.tsx` (Server Component, 4 tarjetas), integración en ficha de distrito | UI visible en `/distritos/[slug]` |
| 4 | `MovimientosDestacados.tsx` (Server Component), reemplaza `NoticiasMercadoPrediccion` en home | Widget "Movimientos" en `/` |
| 5 | Tests Vitest, cross-check extendido, build Next.js | 100% tests verde |

## Convenciones de estilo UI (Fases 3–4)

- Tarjetas: `bg-white border border-slate-200 rounded-2xl`
- Valores null: mostrar `—`
- Números: `tabular-nums`
- Acentos positivos/negativos: `text-emerald-*` / `text-rose-*`
- Iconos: `lucide-react`
- Fuentes al pie de cada tarjeta
- Sin `'use client'` en componentes de servidor
