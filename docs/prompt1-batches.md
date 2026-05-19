# Prompt 1 — fichas detalladas por barrio (21 lotes)

Cada lote agrupa los barrios oficiales de un distrito. Lánzalos uno a uno
en **ChatGPT Agent** (recomendado) o **Perplexity Deep Research**.

## Flujo

1. Copia el bloque de código del distrito que toque.
2. Pégalo al agente.
3. Cuando devuelva el JSON, me lo pegas aquí y lo proceso.
4. Auditoría → siguiente lote.

Total estimado: 21 lotes × 3-7 barrios/lote = 131 barrios.
Tiempo estimado: 15-30 min/lote en Agent mode.

---

## Lote: Centro (6 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 6 barrios oficiales del distrito de Centro
con datos a Q1-Q2 2026.

Slug de distrito: centro

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- palacio (Palacio)
- embajadores (Embajadores)
- cortes (Cortes)
- justicia (Justicia)
- universidad (Universidad)
- sol (Sol)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "centro",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 6 barrios del distrito.
```

---

## Lote: Arganzuela (7 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 7 barrios oficiales del distrito de Arganzuela
con datos a Q1-Q2 2026.

Slug de distrito: arganzuela

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- imperial (Imperial)
- acacias (Acacias)
- chopera (Chopera)
- legazpi (Legazpi)
- delicias (Delicias)
- palos-de-la-frontera (Palos de la Frontera)
- atocha (Atocha)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "arganzuela",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 7 barrios del distrito.
```

---

## Lote: Retiro (6 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 6 barrios oficiales del distrito de Retiro
con datos a Q1-Q2 2026.

Slug de distrito: retiro

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- pacifico (Pacífico)
- adelfas (Adelfas)
- estrella (Estrella)
- ibiza (Ibiza)
- los-jeronimos (Los Jerónimos)
- nino-jesus (Niño Jesús)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "retiro",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 6 barrios del distrito.
```

---

## Lote: Salamanca (6 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 6 barrios oficiales del distrito de Salamanca
con datos a Q1-Q2 2026.

Slug de distrito: salamanca

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- recoletos (Recoletos)
- goya (Goya)
- fuente-del-berro (Fuente del Berro)
- guindalera (Guindalera)
- lista (Lista)
- castellana (Castellana)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "salamanca",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 6 barrios del distrito.
```

---

## Lote: Chamartín (6 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 6 barrios oficiales del distrito de Chamartín
con datos a Q1-Q2 2026.

Slug de distrito: chamartin

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- el-viso (El Viso)
- prosperidad (Prosperidad)
- ciudad-jardin (Ciudad Jardín)
- hispanoamerica (Hispanoamérica)
- nueva-espana (Nueva España)
- castilla (Castilla)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "chamartin",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 6 barrios del distrito.
```

---

## Lote: Tetuán (6 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 6 barrios oficiales del distrito de Tetuán
con datos a Q1-Q2 2026.

Slug de distrito: tetuan

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- bellas-vistas (Bellas Vistas)
- cuatro-caminos (Cuatro Caminos)
- castillejos (Castillejos)
- almenara (Almenara)
- valdeacederas (Valdeacederas)
- berruguete (Berruguete)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "tetuan",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 6 barrios del distrito.
```

---

## Lote: Chamberí (6 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 6 barrios oficiales del distrito de Chamberí
con datos a Q1-Q2 2026.

Slug de distrito: chamberi

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- gaztambide (Gaztambide)
- arapiles (Arapiles)
- trafalgar (Trafalgar)
- almagro (Almagro)
- rios-rosas (Ríos Rosas)
- vallehermoso (Vallehermoso)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "chamberi",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 6 barrios del distrito.
```

---

## Lote: Fuencarral-El Pardo (8 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 8 barrios oficiales del distrito de Fuencarral-El Pardo
con datos a Q1-Q2 2026.

Slug de distrito: fuencarral-el-pardo

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- el-pardo (El Pardo)
- fuentelarreina (Fuentelarreina)
- penagrande (Peñagrande)
- pilar (Pilar)
- la-paz (La Paz)
- valverde (Valverde)
- mirasierra (Mirasierra)
- el-goloso (El Goloso)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "fuencarral-el-pardo",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 8 barrios del distrito.
```

---

## Lote: Moncloa-Aravaca (7 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 7 barrios oficiales del distrito de Moncloa-Aravaca
con datos a Q1-Q2 2026.

Slug de distrito: moncloa-aravaca

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- casa-de-campo (Casa de Campo)
- arguelles (Argüelles)
- ciudad-universitaria (Ciudad Universitaria)
- valdezarza (Valdezarza)
- valdemarin (Valdemarín)
- el-plantio (El Plantío)
- aravaca (Aravaca)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "moncloa-aravaca",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 7 barrios del distrito.
```

---

## Lote: Latina (7 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 7 barrios oficiales del distrito de Latina
con datos a Q1-Q2 2026.

Slug de distrito: latina

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- los-carmenes (Los Cármenes)
- puerta-del-angel (Puerta del Ángel)
- lucero (Lucero)
- aluche (Aluche)
- campamento (Campamento)
- cuatro-vientos (Cuatro Vientos)
- aguilas (Águilas)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "latina",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 7 barrios del distrito.
```

---

## Lote: Carabanchel (7 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 7 barrios oficiales del distrito de Carabanchel
con datos a Q1-Q2 2026.

Slug de distrito: carabanchel

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- comillas (Comillas)
- opanel (Opañel)
- san-isidro (San Isidro)
- vista-alegre (Vista Alegre)
- puerta-bonita (Puerta Bonita)
- buenavista (Buenavista)
- abrantes (Abrantes)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "carabanchel",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 7 barrios del distrito.
```

---

## Lote: Usera (7 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 7 barrios oficiales del distrito de Usera
con datos a Q1-Q2 2026.

Slug de distrito: usera

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- orcasitas (Orcasitas)
- orcasur (Orcasur)
- san-fermin (San Fermín)
- almendrales (Almendrales)
- moscardo (Moscardó)
- zofio (Zofío)
- pradolongo (Pradolongo)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "usera",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 7 barrios del distrito.
```

---

## Lote: Puente de Vallecas (6 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 6 barrios oficiales del distrito de Puente de Vallecas
con datos a Q1-Q2 2026.

Slug de distrito: puente-de-vallecas

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- entrevias (Entrevías)
- san-diego (San Diego)
- palomeras-bajas (Palomeras Bajas)
- palomeras-sureste (Palomeras Sureste)
- portazgo (Portazgo)
- numancia (Numancia)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "puente-de-vallecas",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 6 barrios del distrito.
```

---

## Lote: Moratalaz (6 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 6 barrios oficiales del distrito de Moratalaz
con datos a Q1-Q2 2026.

Slug de distrito: moratalaz

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- pavones (Pavones)
- horcajo (Horcajo)
- marroquina (Marroquina)
- media-legua (Media Legua)
- fontarron (Fontarrón)
- vinateros (Vinateros)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "moratalaz",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 6 barrios del distrito.
```

---

## Lote: Ciudad Lineal (9 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 9 barrios oficiales del distrito de Ciudad Lineal
con datos a Q1-Q2 2026.

Slug de distrito: ciudad-lineal

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- ventas (Ventas)
- pueblo-nuevo (Pueblo Nuevo)
- quintana (Quintana)
- la-concepcion (La Concepción)
- san-pascual (San Pascual)
- san-juan-bautista (San Juan Bautista)
- colina (Colina)
- atalaya (Atalaya)
- costillares (Costillares)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "ciudad-lineal",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 9 barrios del distrito.
```

---

## Lote: Hortaleza (6 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 6 barrios oficiales del distrito de Hortaleza
con datos a Q1-Q2 2026.

Slug de distrito: hortaleza

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- palomas (Palomas)
- piovera (Piovera)
- canillas (Canillas)
- pinar-del-rey (Pinar del Rey)
- apostol-santiago (Apóstol Santiago)
- valdefuentes (Valdefuentes)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "hortaleza",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 6 barrios del distrito.
```

---

## Lote: Villaverde (5 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 5 barrios oficiales del distrito de Villaverde
con datos a Q1-Q2 2026.

Slug de distrito: villaverde

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- villaverde-alto-casco-historico-de-villaverde (Villaverde Alto - Casco Histórico de Villaverde)
- san-cristobal (San Cristóbal)
- butarque (Butarque)
- los-rosales (Los Rosales)
- angeles (Ángeles)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "villaverde",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 5 barrios del distrito.
```

---

## Lote: Villa de Vallecas (3 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 3 barrios oficiales del distrito de Villa de Vallecas
con datos a Q1-Q2 2026.

Slug de distrito: villa-de-vallecas

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- casco-historico-de-vallecas (Casco Histórico de Vallecas)
- santa-eugenia (Santa Eugenia)
- ensanche-de-vallecas (Ensanche de Vallecas)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "villa-de-vallecas",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 3 barrios del distrito.
```

---

## Lote: Vicálvaro (4 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 4 barrios oficiales del distrito de Vicálvaro
con datos a Q1-Q2 2026.

Slug de distrito: vicalvaro

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- casco-historico-de-vicalvaro (Casco Histórico de Vicálvaro)
- valdebernardo (Valdebernardo)
- valderrivas (Valderrivas)
- el-canaveral (El Cañaveral)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "vicalvaro",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 4 barrios del distrito.
```

---

## Lote: San Blas-Canillejas (8 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 8 barrios oficiales del distrito de San Blas-Canillejas
con datos a Q1-Q2 2026.

Slug de distrito: san-blas-canillejas

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- simancas (Simancas)
- hellin (Hellín)
- amposta (Amposta)
- arcos (Arcos)
- rosas (Rosas)
- rejas (Rejas)
- canillejas (Canillejas)
- el-salvador (El Salvador)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "san-blas-canillejas",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 8 barrios del distrito.
```

---

## Lote: Barajas (5 barrios)

```
Eres analista inmobiliario senior especializado en Madrid. Necesito fichas
verificadas para los 5 barrios oficiales del distrito de Barajas
con datos a Q1-Q2 2026.

Slug de distrito: barajas

Barrios a cubrir (EXACTAMENTE estos slugs y nombres):
- alameda-de-osuna (Alameda de Osuna)
- aeropuerto (Aeropuerto)
- casco-historico-de-barajas (Casco Histórico de Barajas)
- timon (Timón)
- corralejos (Corralejos)

Devuelve EXCLUSIVAMENTE un array JSON puro (sin Markdown, sin citas tipo
[texto](url) entre claves, sin texto antes ni después):

[
  {
    "slug": "<slug-exacto-arriba>",
    "nombre": "<nombre-exacto-arriba>",
    "distrito": "barajas",
    "precio_m2_actual": <int €/m² venta vivienda 2ª mano | null>,
    "precio_m2_hace_1_anio": <int | null>,
    "precio_m2_hace_5_anios": <int | null>,
    "precio_m2_alquiler": <float €/m²/mes | null>,
    "rentabilidad_bruta_pct": <float | null>,
    "variacion_anual_pct": <float | null>,
    "tendencia": "alcista" | "estable" | "bajista" | null,
    "perfil_zona": "<2-3 frases secas sobre demografía, perfil comprador, parque viviendas>",
    "demanda_alquiler": "alta" | "media" | "baja" | null,
    "obras_previstas": ["<obra urbanística verificada con fuente, máximo 3>"],
    "infraestructuras_previstas": ["<infra verificada con fuente, máximo 3>"],
    "oportunidad": "<2-3 frases analíticas: por qué comprar>",
    "riesgos": "<2-3 frases: qué puede salir mal>",
    "zona_tensionada": false,
    "ultima_actualizacion": "2026-05-XX",
    "verified": true,
    "fuentes": [
      {"campo": "precio_m2_actual", "fuente": "Idealista | Fotocasa | Tinsa", "url": "https://...", "fechaConsulta": "2026-05-XX"},
      {"campo": "obras_previstas", "fuente": "BOAM | Ayto Madrid", "url": "https://...", "fechaConsulta": "2026-05-XX"}
    ]
  }
]

REGLAS NO NEGOCIABLES:
- Devuelve UN objeto JSON por cada barrio listado arriba. Mismos slugs.
- Cada cifra DEBE provenir de fuente real verificable. Si no hay dato fiable,
  usa null. Cero invención.
- precio_m2_actual: precio de venta vivienda usada Q1-Q2 2026 (Idealista
  preferido, Fotocasa o Tinsa como alternativa).
- rentabilidad_bruta_pct: (alquiler anual / precio compra) × 100, calculado
  por ti a partir de precio_m2_actual y precio_m2_alquiler. Si falta uno, null.
- obras_previstas e infraestructuras_previstas: SOLO planes oficiales reales
  (BOAM, Ayto Madrid, Comunidad de Madrid, Metro Madrid, Mitma). Cita la
  fuente. Si no hay, deja array vacío [].
- "perfil_zona", "oportunidad", "riesgos": prosa analítica seca. Sin marketing,
  sin adjetivos vacíos tipo "vibrante" o "con encanto".
- "zona_tensionada": false en TODOS, porque la Comunidad de Madrid no ha
  declarado ninguna zona tensionada (verifica esta posición igualmente).
- JSON estricto y parseable. NADA de Markdown entre claves.

Fuentes admitidas: Idealista, Fotocasa, Tinsa, INE, Mitma, Ayuntamiento de
Madrid (datos.madrid, BOAM), Comunidad de Madrid, Metro Madrid, EMVS, AENA.
NO Wikipedia, NO blogs inmobiliarios genéricos, NO portales de inmobiliarias
particulares.

Devuelve únicamente el array JSON con los 5 barrios del distrito.
```

---
