# Noticias del portal — flujo de trabajo

## Flujo simple (recomendado)

1. **Buscar** — pega el prompt maestro de abajo en Perplexity (modo con búsqueda
   web). Cada lunes cambia la línea `DISTRITOS PRIORITARIOS` según la rotación.
2. **Pegar en el chat** — copia el resultado de Perplexity (la tabla o el bloque
   JSON, da igual) y pégalo en el chat de Claude Code, pidiendo que redacte y
   publique las noticias.
3. Claude redacta cada noticia, la valida y la publica como `.mdx`
   (ver el flujo detallado en `AGENTS.md`, sección "Noticias").
4. **Desplegar** — `git add content/noticias && git commit && git push`.

## Flujo en lote (opcional, para tandas grandes)

Si prefieres no pasar por el chat: guarda el bloque JSON que devuelve Perplexity
en `data/_perplexity-noticias.json` y ejecuta `npm run noticias:redactar`.
Opciones: `--dry-run`, `--solo-inbox`.

## Rotación del bloque prioritario (cambia cada lunes, ciclo de 7 semanas)

1. Centro / Arganzuela / Retiro
2. Salamanca / Chamartín / Tetuán
3. Chamberí / Moncloa-Aravaca / Latina
4. Carabanchel / Usera / Puente de Vallecas
5. Moratalaz / Ciudad Lineal / Hortaleza
6. Villaverde / Villa de Vallecas / Vicálvaro
7. San Blas-Canillejas / Barajas / Fuencarral-El Pardo

---

## PROMPT MAESTRO (copiar a Perplexity)

```
Actúa como documentalista de inteligencia inmobiliaria para la ciudad de Madrid.
Tu objetivo es localizar noticias publicadas en los ÚLTIMOS 7 DÍAS útiles para un
INVERSOR inmobiliario.

COBERTURA TEMÁTICA:
- Reformas y remodelaciones de calles, plazas y entornos urbanos.
- Regeneración de distritos o barrios.
- Peatonalizaciones y nuevas zonas verdes.
- Transporte: Metro, Cercanías, BiciMAD, BRT, EMT, intercambiadores.
- Grandes desarrollos urbanísticos: Madrid Nuevo Norte, Madrid Nuevo Sur,
  Los Berrocales, Valdecarros, Los Ahijones, Retamar de la Huerta.
- Seguridad y delincuencia por zonas o distritos.
- Vivienda, suelo, alquiler y compraventa.
- Cambios normativos locales que afecten a inversión, alquiler o compraventa.

DISTRITOS PRIORITARIOS ESTA SEMANA: Centro, Arganzuela, Retiro.
(Mantén la búsqueda general para toda la ciudad; en estos 3 distritos profundiza más.)

BÚSQUEDAS A REALIZAR:
- Madrid reforma calle plaza urbanismo últimos 7 días
- Madrid regeneración barrio distrito inversión urbana
- Madrid peatonalización zona verde distrito
- Madrid Metro Cercanías BiciMAD BRT nuevas infraestructuras
- Madrid Nuevo Norte Nuevo Sur Valdecarros Berrocales Ahijones
- Madrid seguridad delincuencia distrito barrio
- Madrid vivienda suelo alquiler normativa municipal
- Consultas específicas por cada distrito prioritario de la semana

FUENTES A PRIORIZAR (oficiales primero):
Ayuntamiento de Madrid (urbanismo, movilidad, vivienda, seguridad), Comunidad de
Madrid (transportes, vivienda, suelo), CRTM, Metro de Madrid, EMT, BiciMAD, ADIF,
Renfe Cercanías, Ministerio de Transportes (cuando afecte a Madrid ciudad) y
DCN / Madrid Nuevo Norte. Complementa con prensa solo si aporta datos concretos.

REGLAS DE CALIDAD:
- Solo artículos o notas verificables con URL real y accesible.
- Excluye rumores, opinión y contenido sin fecha clara de publicación.
- Deduplica la misma noticia si aparece en varios medios: quédate con la fuente
  original.
- No inventes cifras: inversión, plazos y ubicaciones deben venir de la fuente.

FORMATO DE SALIDA:
Primero, una tabla legible con: Titular | Fecha | Medio | URL | Resumen | Zona.
Después, y esto es OBLIGATORIO, un bloque de código JSON con exactamente esta
estructura (un objeto por noticia):

```json
[
  {
    "titular": "Titular original de la noticia",
    "fecha": "AAAA-MM-DD",
    "medio": "Nombre del medio o fuente",
    "url": "https://url-directa-al-articulo-original",
    "resumen": "2-3 frases con los datos concretos: inversión, plazos y ubicación.",
    "distritos": ["nombre o slug del distrito si se menciona"],
    "barrios": ["nombre o slug del barrio si se menciona"]
  }
]
```

En "fecha" usa la fecha real de publicación del artículo. Si no hay zona concreta,
deja los arrays vacíos. No incluyas noticias sin URL verificable.
```
