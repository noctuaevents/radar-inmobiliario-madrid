# Spec: Sección "Calidad de vida" en la ficha de distrito

**Fecha:** 2026-05-23  
**Estado:** Aprobado

---

## Qué se construye

Una sección nueva llamada **"Calidad de vida"** que aparece en la ficha de cada distrito (`/distritos/[slug]`), inmediatamente debajo de los 4 KPIs de precio existentes.

Muestra 5 tarjetas con datos de equipamientos, transporte, verde urbano, demografía y seguridad, comparando cada distrito con la media de los 21 distritos de Madrid.

---

## Datos disponibles

Fuente: `data/distritos-indicadores.json` (21 distritos, todos rellenos).  
Función de acceso: `getIndicadoresByDistrito(slug)` — ya existe en `lib/data.ts`.

Campos utilizados por tarjeta:

| Tarjeta | Campos del JSON |
|---|---|
| Transporte | `estacionesMetroCercanias`, `estacionesBicimad` |
| Equipamientos | `centrosEducativos`, `centrosSalud`, `bibliotecas`, `instalacionesDeportivas` |
| Verde urbano | `superficieVerdeHa`, `superficieVerdePorHab` |
| Demografía | `poblacion.valor`, `edadMedia`, `rentaMediaHogar.valor` |
| Seguridad | `infraccionesPor1000Hab.valor`, `infraccionesPenales.valor` |

---

## Diseño visual

### Ubicación

Entre la sección de KPIs y el grid principal (gráfico + noticias + análisis). Se inserta en `app/distritos/[slug]/page.tsx`.

### Layout

Grid de 5 columnas en desktop (`grid-cols-5`), 2 columnas en móvil (`grid-cols-2`), con la última tarjeta ocupando ancho completo en móvil si el número es impar.

### Estructura de cada tarjeta

```
┌─────────────────────────┐
│ TÍTULO CATEGORÍA        │  ← 10px, uppercase, gris, línea separadora
├─────────────────────────┤
│ [  Alta  ]              │  ← badge coloreado: verde/amarillo/rojo
│ ▓▓▓░░░  Baja Media Alta │  ← barra de nivel + etiquetas
├─────────────────────────┤
│ 30  estaciones metro    │  ← números de referencia, fuente pequeña
│ 12  puntos BiciMAD      │
└─────────────────────────┘
```

### Colores del badge y barra

| Valoración | Badge | Texto badge | Barra activa |
|---|---|---|---|
| Alta | `bg-emerald-100` | `text-emerald-800` | `bg-emerald-500` |
| Media | `bg-yellow-100` | `text-yellow-800` | `bg-yellow-400` |
| Baja | `bg-red-100` | `text-red-800` | `bg-red-500` |

### Cabecera de sección

```
Calidad de vida                          (font-bold, slate-900)
Comparado con la media de los 21 distritos · Datos 2024–2026   (text-xs, slate-400)
```

### Pie de sección

```
Datos: Ayuntamiento de Madrid · INE ADRH 2023 · CRTM    (text-xs, slate-300, alineado derecha)
```

---

## Lógica de valoración

La valoración se calcula en tiempo de render comparando el valor del distrito con la media y desviación típica de los 21 distritos. La función vive en el componente (no en `lib/data.ts` porque es lógica de presentación).

```
función valorar(valor, todos, invertida):
  media = promedio(todos)
  desv  = desviación_típica(todos)
  si invertida: valor = -valor, todos = -todos
  si valor > media + 0.5·desv → "Alta"
  si valor < media - 0.5·desv → "Baja"
  si no                       → "Media"
```

Criterio `invertida = true` para **Seguridad** (más infracciones = peor).

Criterio de valoración por tarjeta:

- **Transporte** — `estacionesMetroCercanias` (más = mejor)
- **Equipamientos** — suma de `centrosEducativos + centrosSalud + bibliotecas + instalacionesDeportivas` (más = mejor)
- **Verde urbano** — `superficieVerdePorHab` (más = mejor)
- **Demografía** — `rentaMediaHogar.valor` (más = mejor, refleja nivel económico de la zona)
- **Seguridad** — `infraccionesPor1000Hab.valor` (menos = mejor, invertida)

---

## Componente nuevo

**Archivo:** `components/data/IndicadoresDistrito.tsx`

**Props:**
```ts
interface Props {
  slug: string
}
```

El componente llama a `getIndicadores()` (todos los distritos) para poder calcular medias y desviaciones, y filtra el distrito actual por `slug`. Si el resultado para el slug es `null` o todos los campos relevantes son `null`, no renderiza nada (sin sección vacía).

Tarjetas individuales que no tienen datos (campo `null`) se omiten del grid.

---

## Integración en la página

En `app/distritos/[slug]/page.tsx`, añadir el componente entre el cierre de la sección de KPIs (`</section>`) y el inicio del grid principal (`<div className="grid ... lg:grid-cols-3">`):

```tsx
<IndicadoresDistrito slug={slug} />
```

---

## Comportamiento en móvil

- Desktop (≥lg): 5 columnas
- Tablet (md): 3 columnas
- Móvil: 2 columnas

---

## Fuera de alcance

- No se añaden indicadores a la ficha de barrio (solo distritos).
- No se construye página de comparación entre distritos por indicadores.
- No se añaden tooltips ni popovers explicativos (posible mejora futura).
- No se modifica el JSON ni los scripts de datos.
