import { describe, it, expect } from 'vitest'
import { parseFotocasaHtml } from '../../scripts/sources/fotocasa.mjs'

const URL   = 'https://www.fotocasa.es/indice-precio-vivienda/madrid-capital/todas-las-zonas'
const FECHA = '2026-05-20'

const sampleHtml = `
<html><body>
<table>
  <tr><th>Distrito</th><th>Precio</th></tr>
  <tr>
    <td><a href="/indice-precio-vivienda/madrid-capital/centro">Centro</a></td>
    <td>7.867 €/m²</td>
    <td>900.000 €</td>
  </tr>
  <tr>
    <td><a href="/indice-precio-vivienda/madrid-capital/barrio-de-salamanca">Barrio de Salamanca</a></td>
    <td>10.857 €/m²</td>
    <td>1.320.808 €</td>
  </tr>
  <tr>
    <td><a href="/indice-precio-vivienda/madrid-capital/san-blas">San Blas</a></td>
    <td>4.168 €/m²</td>
    <td>500.000 €</td>
  </tr>
  <tr>
    <td><a href="/indice-precio-vivienda/madrid-capital/zona-fantasma">Zona fantasma</a></td>
    <td>9.999 €/m²</td>
    <td>123 €</td>
  </tr>
</table>
</body></html>
`

describe('parseFotocasaHtml', () => {
  it('returns a Map keyed by canonical district slug', () => {
    const out = parseFotocasaHtml(sampleHtml, URL, FECHA)
    expect(out.has('centro')).toBe(true)
    expect(out.has('salamanca')).toBe(true)
    expect(out.has('san-blas-canillejas')).toBe(true)
  })

  it('parses prices with Spanish thousands separator into integer €/m²', () => {
    const out = parseFotocasaHtml(sampleHtml, URL, FECHA)
    expect(out.get('centro').precioMedio).toBe(7867)
    expect(out.get('salamanca').precioMedio).toBe(10857)
  })

  it('skips rows whose slug is not a real Madrid district', () => {
    const out = parseFotocasaHtml(sampleHtml, URL, FECHA)
    expect(out.has('zona-fantasma')).toBe(false)
  })

  it('includes fuente metadata with the correct campo', () => {
    const out = parseFotocasaHtml(sampleHtml, URL, FECHA)
    const fuentes = out.get('centro').fuentes
    expect(fuentes).toHaveLength(1)
    expect(fuentes[0]).toMatchObject({
      campo: 'precioMedio',
      fuente: 'Fotocasa — Índice precio vivienda (oferta)',
      url: URL,
      fechaConsulta: FECHA,
    })
  })
})
