# Plan — Vista de datos de distrito (seguridad, servicios, zonas verdes, demografía)

> Documento de trabajo. Define el alcance, el modelo de datos, las fuentes y la
> integración UI de una nueva **vista de indicadores de distrito** en la página
> `/distritos/[slug]`, y la sustitución del widget de predicciones ("Vota") por
> un bloque de **movimientos destacados** sobre esos mismos datos.

## 1. Objetivo

Hoy la ficha de cada distrito (`app/distritos/[slug]/page.tsx`) solo muestra
métricas inmobiliarias: precio €/m², variación anual, ranking, transacciones y
un perfil narrativo. Queremos enriquecerla con **indicadores de contexto** que
ayuden a un comprador/inversor a valorar la zona más allá del precio:

- **Seguridad** — infracciones penales registradas por distrito.
- **Equipamiento y servicios** — colegios, centros de salud, bibliotecas, instalaciones deportivas.
- **Zonas verdes y movilidad** — superficie verde, estaciones de metro/cercanías, estaciones BiciMAD.
- **Demografía y renta** — población, densidad, edad media, renta media por hogar.

Y reemplazar el widget de predicciones con voto (`NoticiasMercadoPrediccion`,
"Vota") por un componente que destaque **los movimientos interesantes** de estos
indicadores (mayores subidas/bajadas de delincuencia, distritos que ganan
servicios, etc.).

## 2. Decisiones de alcance (acordadas)

| Pregunta | Decisión |
|---|---|
| Categorías | Las cuatro: seguridad, equipamiento/servicios, zonas verdes/movilidad, demografía/renta. |
| Ubicación | Sección nueva dentro de la ficha de distrito (`/distritos/[slug]`). |
| Sustituir "Vota" | Sí — `NoticiasMercadoPrediccion` se reemplaza por un bloque de "Movimientos destacados". |
| Origen de datos | **Datos reales con fuente trazable.** Ingesta vía script, `verified: true`, `fuentes[]`, sin inventar valores. |

Restricción del proyecto (de `data/SCHEMA.md` y `AGENTS.md`): **sin fuente no se
publica**. Toda métrica admite `null`, lleva `verified` y `fuentes[]`, y se
puebla con un par parser + CLI con *dry-run* por defecto (`--write` para
persistir). Los TSV/CSV/HTML de origen viven en `data/_sources/`.

## 3. Modelo de datos

Nuevo archivo **`data/distritos-indicadores.json`** — un registro por distrito,
separado de `distritos.json` para no mezclar el dominio inmobiliario con el de
contexto urbano. Cada métrica guarda **valor actual + valor del periodo anterior**
para poder calcular variaciones (necesario para el bloque "Movimientos
destacados").

Nuevo tipo en `types/index.ts`:

```ts
export interface MetricaTemporal {
  valor: number | null          // periodo más reciente
  valorAnterior: number | null  // mismo indicador, periodo previo (año anterior)
  periodo: string | null        // YYYY o YYYY-MM del valor actual
}

export interface IndicadoresDistrito {
  slug: string                  // mismo slug que distritos.json
  nombre: string

  // Seguridad
  infraccionesPenales: MetricaTemporal      // total registradas en el distrito
  infraccionesPor1000Hab: MetricaTemporal   // calculado con población

  // Equipamiento y servicios (recuentos)
  centrosEducativos: number | null
  centrosSalud: number | null
  bibliotecas: number | null
  instalacionesDeportivas: number | null

  // Zonas verdes y movilidad
  superficieVerdeHa: number | null          // hectáreas de zona verde
  superficieVerdePorHab: number | null      // m²/habitante (calculado)
  estacionesMetroCercanias: number | null
  estacionesBicimad: number | null

  // Demografía y renta
  poblacion: MetricaTemporal
  densidadHabKm2: number | null
  edadMedia: number | null
  rentaMediaHogar: MetricaTemporal           // € renta neta media por hogar

  verified: boolean
  ultimaActualizacion: string | null         // YYYY-MM
  fuentes: Fuente[]                          // reutiliza el tipo Fuente existente
}
```

`Fuente` ya existe y se reutiliza tal cual (`campo`, `fuente`, `url`, `fechaConsulta`).

Acceso desde `lib/data.ts`: añadir `getIndicadoresByDistrito(slug)` y
`getIndicadores()` (analogía con `getDistritoBySlug` / `getDistritos`).

## 4. Fuentes por categoría

Todas son portales de datos abiertos oficiales. La ingesta descarga el dataset,
lo guarda en `data/_sources/` y el parser cuenta/agrega por distrito.

| Categoría | Métrica | Fuente | Notas |
|---|---|---|---|
| Seguridad | Infracciones penales por distrito | Ayuntamiento de Madrid — Policía Municipal / `datos.madrid.es` (estadística de seguridad por distrito). Si no hay desglose distrital, usar el Portal estadístico del Ayto. (`Banco de datos`) | El Balance de Criminalidad del Min. del Interior es municipal, no distrital → preferir fuente municipal. |
| Equipamiento | Centros educativos | `datos.madrid.es` — dataset de centros educativos (incluye campo distrito) | Contar registros por distrito. |
| Equipamiento | Centros de salud / hospitales | `datos.madrid.es` — equipamientos sanitarios; Comunidad de Madrid | Contar por distrito. |
| Equipamiento | Bibliotecas | `datos.madrid.es` — bibliotecas públicas municipales | Contar por distrito. |
| Equipamiento | Instalaciones deportivas | `datos.madrid.es` — instalaciones deportivas municipales | Contar por distrito. |
| Zonas verdes | Superficie verde (ha) | `datos.madrid.es` — parques y zonas verdes; o Panel de indicadores de distritos | Agregar superficie por distrito. |
| Movilidad | Estaciones de metro/cercanías | Metro de Madrid / CRTM datos abiertos | Geolocalizar estación → distrito, o usar listado con distrito. |
| Movilidad | Estaciones BiciMAD | EMT Madrid — datos abiertos BiciMAD | Contar por distrito. |
| Demografía | Población, densidad, edad media | `datos.madrid.es` — Padrón municipal por distrito; Panel de indicadores de distritos y barrios | El Panel ya se cita como fuente del campo `perfil`. |
| Renta | Renta media por hogar | INE — Atlas de Distribución de Renta de los Hogares (ADRH), nivel distrito | Ya citado como fuente del `perfil`. |

> Antes de implementar, **verificar la URL y el formato exacto** de cada dataset
> (CSV/JSON/GeoJSON) y el nombre del campo de distrito. Los slugs propios del
> proyecto pueden diferir de los del Ayuntamiento (ver nota de `san-blas` en
> `AGENTS.md`): mantener una tabla de equivalencias en el parser.

## 5. Scripts de ingesta

Un par parser + CLI por categoría, siguiendo el patrón existente
(`update-venta.mjs`, etc.): *dry-run* por defecto, `--write` para persistir.

| Script | Qué actualiza | Fuente en `data/_sources/` |
|---|---|---|
| `scripts/update-seguridad.mjs` | `infraccionesPenales` (+ `infraccionesPor1000Hab` derivada) | `seguridad-distritos-{año}.csv` |
| `scripts/update-equipamientos.mjs` | `centrosEducativos`, `centrosSalud`, `bibliotecas`, `instalacionesDeportivas` | `equip-{tipo}-madrid.csv` |
| `scripts/update-verde-movilidad.mjs` | `superficieVerdeHa`, `estacionesMetroCercanias`, `estacionesBicimad` | `zonas-verdes.csv`, `metro-estaciones.csv`, `bicimad-estaciones.csv` |
| `scripts/update-demografia.mjs` | `poblacion`, `densidadHabKm2`, `edadMedia`, `rentaMediaHogar` | `padron-distritos-{año}.csv`, `renta-adrh-distritos.csv` |

Métricas derivadas (`infraccionesPor1000Hab`, `superficieVerdePorHab`,
`densidadHabKm2` si no viene dada) se calculan en el script tras tener población.

Extender la auditoría: `scripts/cross-check-sources.mjs` debe contemplar
`distritos-indicadores.json` (o un `cross-check` propio) para clasificar cada
campo como `match` / `tolerable` / `discrepancia` / `sin_fuente`.

## 6. Componentes UI

### 6.1 `components/data/DistritoIndicadores.tsx`

Bloque que renderiza las cuatro categorías en la ficha de distrito. Patrón
visual coherente con la página actual: tarjetas blancas `rounded-2xl border
border-slate-200`, acentos `emerald`/`rose`, números `tabular-nums`.

Estructura sugerida: una rejilla de 4 sub-bloques (uno por categoría), cada uno
con su icono `lucide-react` (`ShieldCheck`, `GraduationCap`/`Building2`,
`Trees`, `Users`), métricas clave y, donde aplique, un chip de variación
(reutilizar la lógica de color de `PriceBadge` / la del propio page.tsx).

Manejo de `null`: si una métrica no está verificada, mostrar `—` y no romper el
layout (igual que ya se hace con `precioMedio`). Si todo el registro falta,
ocultar la sección o mostrar el banner ámbar "Datos pendientes" existente.

Incluir, al pie del bloque, un detalle de fuentes (reutilizar/inspirarse en
`components/data/FuenteBadge.tsx`).

### 6.2 `components/data/MovimientosDestacados.tsx` (sustituye a "Vota")

Reemplaza `NoticiasMercadoPrediccion`. En vez de predicciones votables, calcula
y muestra **los cambios más llamativos** entre `valor` y `valorAnterior` de
todos los distritos:

- Mayor caída y mayor subida de infracciones penales.
- Mayor subida de renta media por hogar.
- Mayor crecimiento de población.
- (Opcional) distrito con más m² verdes por habitante, etc.

Cada "movimiento" es una tarjeta: titular ("Carabanchel · −12,4 % infracciones
penales"), valor, periodo comparado y enlace a `/distritos/[slug]`. Es un
componente **de servidor puro** (sin `localStorage`, sin `'use client'`): los
datos son estáticos y se derivan en build. Esto además elimina el uso de
`localStorage`, que el proyecto evita.

Ordenar los movimientos por magnitud relativa y limitar a 4-6 tarjetas.

## 7. Integración en la página de distrito

En `app/distritos/[slug]/page.tsx`:

1. Importar `getIndicadoresByDistrito` y obtener `indicadores` del slug.
2. Insertar `<DistritoIndicadores indicadores={indicadores} />` como **sección
   nueva**, después del grid "análisis + noticias" y antes de la calculadora de
   rentabilidad.
3. No tocar el resto de la ficha.

Para el reemplazo del widget "Vota": `NoticiasMercadoPrediccion` solo se usa en
`components/data/NoticiasSection.tsx` (que renderiza `/noticias`). Sustituir ahí
la llamada `<NoticiasMercadoPrediccion />` por `<MovimientosDestacados />`.
Mantener el contenedor/estilos del slot para no romper el layout de la sección.
Una vez sin referencias, eliminar `NoticiasMercadoPrediccion.tsx` y la clave
`localStorage` asociada.

## 8. Tests

El proyecto usa Vitest (`npm test`, 104 tests). Añadir cobertura:

- Parsers de ingesta: dado un CSV de muestra reducido, agregación correcta por
  distrito y mapeo de slugs.
- Cálculo de métricas derivadas (`infraccionesPor1000Hab`, etc.).
- `getIndicadoresByDistrito` devuelve el registro correcto y `undefined` para
  slug inexistente.
- `MovimientosDestacados`: dado un set de indicadores, selecciona y ordena los
  movimientos esperados; maneja `null` sin romper.

## 9. Fases de ejecución

1. **Esqueleto.** Tipo `IndicadoresDistrito` + `data/distritos-indicadores.json`
   pre-poblado con los 21 slugs y todo a `null` (`verified: false`). Accesores en
   `lib/data.ts`.
2. **Ingesta de datos.** Un script por categoría; descargar fuentes a
   `data/_sources/`, ejecutar en *dry-run*, revisar, persistir con `--write`.
   Marcar `verified: true` y rellenar `fuentes[]` solo lo que tenga origen.
3. **UI.** `DistritoIndicadores` + integración en la ficha de distrito.
4. **Movimientos destacados.** `MovimientosDestacados` y sustitución del widget
   "Vota" en `NoticiasSection`; borrar `NoticiasMercadoPrediccion`.
5. **Auditoría + tests.** Extender el cross-check, añadir tests, `npm test`.

Las fases 3 y 4 pueden empezar con datos parciales: la UI debe tolerar `null`.

---

# Prompt para Claude Code

> Pega el siguiente prompt en Claude Code, abierto en la raíz del repositorio
> `radar-inmobiliario-madrid`. Está pensado para ejecutarse **por fases**: pídele
> que pare al final de cada fase para revisar antes de continuar.

```text
Trabaja en el repositorio radar-inmobiliario-madrid (Next.js + TypeScript).

CONTEXTO Y REGLAS DEL PROYECTO (obligatorias):
- Lee primero AGENTS.md y data/SCHEMA.md. Esta versión de Next.js tiene cambios
  que rompen compatibilidad: consulta node_modules/next/dist/docs/ antes de
  escribir código de routing o páginas.
- Regla de datos: sin fuente no se publica. Toda métrica numérica admite null,
  todo registro lleva verified:boolean y fuentes:Fuente[]. NO inventes valores
  numéricos: si no tienes un dato con fuente trazable, déjalo null y verified:false.
- Los archivos de origen (CSV/TSV/HTML/JSON) van en data/_sources/.
- Cada script de ingesta hace dry-run por defecto y persiste solo con --write,
  igual que scripts/update-venta.mjs (úsalo como plantilla).
- Tests con Vitest: npm test debe seguir en verde.

OBJETIVO:
Añadir a la ficha de cada distrito (app/distritos/[slug]/page.tsx) una vista de
indicadores de contexto urbano en 4 categorías: (1) seguridad, (2) equipamiento
y servicios, (3) zonas verdes y movilidad, (4) demografía y renta. Además,
sustituir el widget de predicciones con voto (NoticiasMercadoPrediccion, "Vota")
por un bloque de "Movimientos destacados" que resalta los cambios más llamativos
de esos indicadores entre distritos.

Trabaja EN FASES y DETENTE al final de cada una para que yo revise.

FASE 1 — Modelo de datos:
- En types/index.ts añade los tipos MetricaTemporal e IndicadoresDistrito según
  el esquema descrito abajo, reutilizando el tipo Fuente existente.
- Crea data/distritos-indicadores.json con un registro por cada uno de los 21
  distritos (mismos slugs que data/distritos.json), todo a null, verified:false,
  fuentes:[].
- Documenta el nuevo archivo en data/SCHEMA.md siguiendo el estilo de las demás
  entradas.
- En lib/data.ts añade getIndicadores() y getIndicadoresByDistrito(slug).

Esquema:
  MetricaTemporal: { valor: number|null, valorAnterior: number|null, periodo: string|null }
  IndicadoresDistrito: {
    slug, nombre,
    infraccionesPenales: MetricaTemporal,
    infraccionesPor1000Hab: MetricaTemporal,
    centrosEducativos, centrosSalud, bibliotecas, instalacionesDeportivas: number|null,
    superficieVerdeHa, superficieVerdePorHab, estacionesMetroCercanias, estacionesBicimad: number|null,
    poblacion: MetricaTemporal, densidadHabKm2: number|null, edadMedia: number|null,
    rentaMediaHogar: MetricaTemporal,
    verified: boolean, ultimaActualizacion: string|null, fuentes: Fuente[]
  }

FASE 2 — Ingesta de datos reales:
- Crea un script por categoría en scripts/, con par parser + CLI y patrón
  dry-run/--write: update-seguridad.mjs, update-equipamientos.mjs,
  update-verde-movilidad.mjs, update-demografia.mjs.
- Fuentes (datos abiertos oficiales): datos.madrid.es para seguridad por
  distrito, centros educativos, equipamientos sanitarios, bibliotecas,
  instalaciones deportivas, zonas verdes y padrón; CRTM/Metro de Madrid para
  estaciones; EMT para BiciMAD; INE Atlas de Distribución de Renta de los
  Hogares para renta media por hogar.
- VERIFICA la URL y el formato real de cada dataset antes de programar el
  parser. Descarga cada fuente a data/_sources/ con un nombre estable.
- Cuidado con los slugs: los del Ayuntamiento pueden no coincidir con los del
  proyecto (ej. san-blas vs san-blas-canillejas). Mantén una tabla de
  equivalencias en el parser.
- Calcula las métricas derivadas (infraccionesPor1000Hab, superficieVerdePorHab)
  tras tener población.
- Ejecuta cada script en dry-run, enséñame el resultado, y solo persiste con
  --write lo que tenga fuente trazable. Rellena verified:true y fuentes[] solo
  para los campos efectivamente poblados.
- Si algún dataset no existe a nivel distrito o no es accesible, déjame una nota
  y mantén ese campo en null; no lo inventes.

FASE 3 — UI de la ficha de distrito:
- Crea components/data/DistritoIndicadores.tsx: las 4 categorías en tarjetas,
  estilo coherente con app/distritos/[slug]/page.tsx (rounded-2xl,
  border-slate-200, tabular-nums, acentos emerald/rose, iconos lucide-react).
  Tolera null mostrando "—". Incluye detalle de fuentes al pie.
- Intégralo en app/distritos/[slug]/page.tsx como sección nueva, después del
  grid "análisis + noticias" y antes de la calculadora de rentabilidad. No
  modifiques el resto de la ficha.

FASE 4 — Movimientos destacados (sustituye "Vota"):
- Crea components/data/MovimientosDestacados.tsx: componente de SERVIDOR (sin
  'use client', sin localStorage). Recorre todos los indicadores, calcula las
  variaciones valor vs valorAnterior y muestra 4-6 tarjetas con los cambios más
  llamativos (mayor caída/subida de infracciones, mayor subida de renta, mayor
  crecimiento de población), cada una enlazando a /distritos/[slug].
- En components/data/NoticiasSection.tsx sustituye <NoticiasMercadoPrediccion />
  por <MovimientosDestacados />, conservando el contenedor/estilos del slot.
- Elimina components/data/NoticiasMercadoPrediccion.tsx una vez sin referencias.

FASE 5 — Auditoría y tests:
- Extiende scripts/cross-check-sources.mjs (o crea uno equivalente) para cubrir
  distritos-indicadores.json.
- Añade tests Vitest: parsers de ingesta con CSV de muestra, cálculo de métricas
  derivadas, getIndicadoresByDistrito, y MovimientosDestacados (selección,
  orden, manejo de null).
- Ejecuta npm test y deja todo en verde. Ejecuta también el build de Next.js
  para confirmar que la página estática de cada distrito compila.

Al terminar cada fase, resume qué cambiaste y qué falta, y espera mi visto bueno.
```
