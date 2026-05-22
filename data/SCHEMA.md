# Esquema de datos — radar-inmobiliario-madrid

Estado: **reconstrucción en curso (2026-05)**. Los datos previos están en
[`_LEGACY/`](./_LEGACY) por referencia, pero contenían inconsistencias internas
graves (ver `docs/audit-report.md`). Cualquier dato nuevo debe entrar **con
fuente trazable** y `verified: true`.

## Reglas universales

1. **Toda métrica numérica admite `null`** mientras no esté verificada.
2. **Todo registro lleva `verified: boolean` y `fuentes: Fuente[]`**.
3. Sin fuente → no se publica.
4. `slug` siempre en kebab-case sin acentos.
5. Fechas en ISO (`YYYY-MM-DD` o `YYYY-MM` para granularidad mensual).

### Nota sobre `alquilerM2` / `precio_m2_alquiler`

Estos campos representan **renta de oferta** (precio pedido en portales
inmobiliarios: Idealista, Fotocasa). No coinciden con el **índice SEIR del
Ayto.** (rentas declaradas en contratos registrados), que sale típicamente
20-40% más bajo porque incluye contratos antiguos sin actualizar y se basa
en transacciones reales, no en anuncios. El cross-check
([scripts/cross-check-sources.mjs](../scripts/cross-check-sources.mjs))
reportará discrepancias grandes vs. SEIR — es un desfase **metodológico
conocido**, no un error de datos. Si en el futuro queremos exponer ambas
métricas, separar en `alquilerM2_oferta` y `alquilerM2_declarado`.

```ts
type Fuente = {
  campo: string          // ej. "precioMedio"
  fuente: string         // ej. "Idealista", "INE", "Mitma", "Tinsa"
  url: string
  fechaConsulta: string  // YYYY-MM-DD
}
```

---

## `distritos.json`

21 distritos administrativos de Madrid. Pre-poblado con `codigo` + `slug` +
`nombre` (verificados contra Ayto. Madrid). Resto a `null`.

```ts
type Distrito = {
  codigo: string                       // "01"–"21", numeración oficial
  slug: string
  nombre: string
  precioMedio: number | null           // €/m² venta
  alquilerM2: number | null            // €/m²/mes
  rentabilidadBrutaPct: number | null  // (alquiler anual / precio venta) × 100
  variacionAnual: number | null        // % interanual
  variacionQuinquenal: number | null   // % 5 años acumulado
  transaccionesUltimoAno: number | null
  ranking: number | null               // 1 = más caro
  barrios: string[]                    // slugs de barrios oficiales del distrito
  perfil: string | null                // 180-250 palabras analíticas
  zonaTensionada: boolean | null       // declaración Ley Vivienda
  ultimaActualizacion: string | null   // YYYY-MM
  verified: boolean
  fuentes: Fuente[]
}
```

**Prompt que lo rellena:** Prompt 2 (perfiles) y Prompt 4 (métricas macro
agregables).

---

## `barrios.json`

131 barrios oficiales de Madrid (4-7 por distrito). Actualmente vacío.

```ts
type Barrio = {
  codigo: string            // "0101"–"2102", oficial
  slug: string
  nombre: string
  distrito: string          // slug del distrito
  precioMedio: number | null
  alquilerM2: number | null
  variacionAnual: number | null
  descripcion: string | null
  verified: boolean
  fuentes: Fuente[]
}
```

**Prompt que lo rellena:** Prompt 1 (versión resumida) o Prompt 0 (nuevo) para
seed con el listado oficial.

---

## `barrios-detalle.json`

Ficha analítica completa, una por barrio.

```ts
type BarrioDetalle = {
  slug: string                          // mismo slug que en barrios.json
  nombre: string
  distrito: string
  precio_m2_actual: number | null
  precio_m2_hace_1_anio: number | null
  precio_m2_hace_5_anios: number | null
  precio_m2_alquiler: number | null     // €/m²/mes
  rentabilidad_bruta_pct: number | null
  variacion_anual_pct: number | null
  tendencia: 'alcista' | 'estable' | 'bajista' | null
  perfil_zona: string | null
  demanda_alquiler: 'alta' | 'media' | 'baja' | null
  obras_previstas: string[]
  infraestructuras_previstas: string[]
  oportunidad: string | null
  riesgos: string | null
  zona_tensionada: boolean | null
  ultima_actualizacion: string | null   // YYYY-MM-DD
  verified: boolean
  fuentes: Fuente[]
}
```

**Prompt que lo rellena:** Prompt 1, iterado por barrio.

---

## `macro-mensual.json`

Serie temporal mensual, contexto macro y mercado nacional/Madrid.

```ts
type MacroMes = {
  mes: string                              // YYYY-MM
  precio_m2_venta_madrid: number | null
  precio_m2_alquiler_madrid: number | null
  transacciones_compraventa: number | null
  hipotecas_constituidas: number | null
  euribor_12m: number | null
  tipo_bce: number | null
  esfuerzo_hipoteca_pct_renta: number | null
  stock_obra_nueva: number | null
  verified: boolean
  fuentes: Fuente[]
}
```

**Prompt que lo rellena:** Prompt 4.

---

## `eventos-urbanisticos.json`

Catálogo de obras, infraestructuras, planes urbanos y cambios regulatorios con
impacto inmobiliario. Alimenta el componente `NoticiasDestacadas`.

```ts
type Evento = {
  id: string
  categoria: 'Obras' | 'Movilidad' | 'Urbanismo' | 'Regulación'
  titulo: string
  descripcion: string
  distrito: string | null
  barrios_afectados: string[]
  fecha_anuncio: string | null               // YYYY-MM-DD
  fecha_prevista_inicio: string | null
  fecha_prevista_finalizacion: string | null
  estado: 'anunciado' | 'licitado' | 'en_obras' | 'finalizado' | 'aplazado'
  impacto_estimado_precio: 'alto' | 'medio' | 'bajo' | null
  verified: boolean
  fuente: Fuente
}
```

**Prompt que lo rellena:** Prompt 5.

---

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

---

## Workflow recomendado

1. Lanza el **Prompt 0** (seed de barrios oficiales) para llenar
   `barrios.json` con los 131 barrios + slugs distrito (sin métricas).
2. **Prompt 2** llena `perfil` de los 21 distritos.
3. **Prompt 5** llena `eventos-urbanisticos.json` (alimenta la home rápido).
4. **Prompt 4** llena `macro-mensual.json`.
5. **Prompt 1** itera por barrio para `barrios-detalle.json`.
6. **Prompt 6** audita todo cruzando contra fuentes externas.
7. `npm run audit:data` revalida coherencia interna.
