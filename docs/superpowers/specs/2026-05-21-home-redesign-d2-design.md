# Rediseño del Home — Variación D2 · Split Hero

**Fecha:** 2026-05-21  
**Estado:** Aprobado — implementar

## Resumen

Rediseño del home (`app/page.tsx`) usando una ruta paralela `/preview` para validar sin riesgo. Dirección visual: Split Hero todo en claro, acento emerald-600, paleta slate/stone.

## Archivos a añadir (ninguno modifica código existente)

| Destino en proyecto | Origen en handoff | Tipo |
|---|---|---|
| `lib/macro.ts` | `lib/macro.ts` | Server helper |
| `components/data/Sparkline.tsx` | `components/data/Sparkline.tsx` | Presentación pura |
| `components/data/MacroTicker.tsx` | `components/data/MacroTicker.tsx` | Server Component |
| `components/data/DistritoHeatmap.tsx` | `components/data/DistritoHeatmap.tsx` | Server Component |
| `components/data/MoverSpotlightCard.tsx` | `components/data/MoverSpotlightCard.tsx` | Server Component |
| `components/map/MapaMadridHero.tsx` | `components/map/MapaMadridHero.tsx` | Client Component |
| `app/preview/page.tsx` | `app/preview/page.tsx` | Next.js page |

## Estructura del nuevo home (de arriba abajo)

1. **MacroTicker** — barra mono KPIs + LIVE (bg-white)
2. **Split Hero** — grid 7+5: mapa card izquierda, KPIs + H1 derecha (bg-stone-50)
3. **DistritoHeatmap** — 21 barras horizontales, slate-100→emerald-600, línea promedio (bg-white)
4. **Top 3 Movers** — grid 3 cols de MoverSpotlightCard con sparklines (bg-stone-50)
5. **Noticias + Rankings** — 7+5 cols: NoticiasDestacadas + CompactRanking inline (bg-white)
6. **Newsletter** — 7+5 cols: texto + NewsletterForm card (bg-stone-50)

## Restricciones respetadas

- Sin dependencias nuevas (`react-simple-maps` ya en package.json)
- Sin modificar `app/page.tsx`, `app/layout.tsx`, ni ningún componente existente
- Server Components por defecto; `'use client'` solo en `MapaMadridHero.tsx`
- Contenedor `max-w-6xl mx-auto px-4` (igual que app actual)
- JSON en `data/` y `scripts/` intactos

## Plan de implementación

1. Copiar los 7 archivos del handoff a sus destinos
2. Correr `npm run dev` y abrir `http://localhost:3000/preview`
3. Verificar los 10 checks del README (mapa, ticker, heatmap, top3, noticias, newsletter, responsive, sin errores, home `/` intacta)
4. Promover: copiar `app/preview/page.tsx` → `app/page.tsx` (ajustar metadata.title), borrar `app/preview/`
5. Commit

## Caveats conocidos

- `data/macro-mensual.json` está vacío → ticker muestra 3 KPIs (comportamiento correcto)
- Sparklines son sintéticas hasta tener histórico mensual real
- `MapaMadridHero` es intencionalmente independiente de `MapaMadrid` para no romper otras páginas
