import { describe, it, expect } from 'vitest'
import { parseIdealistaVentaTsv, readIdealistaVenta } from '../../scripts/sources/idealista-venta.mjs'

const URL   = 'https://www.idealista.com/sala-de-prensa/informes-precio-vivienda/venta/madrid-comunidad/madrid-provincia/madrid/centro/'
const FECHA = '2026-05-20'

// TSV mínimo con un distrito y un barrio
const TSV_CENTRO = [
  'Localización\tPrecio m2 abr 2026\tVariación mensual\tVariación trimestral\tVariación anual\tMáximo histórico\tVariación máximo',
  'Centro\t7.566 €/m2\t+ 0,6 %\t+ 3,3 %\t+ 8,2 %\t7.566 €/m2 abr 2026\t0,0 %',
  'Palacio\t7.653 €/m2\t+ 2,0 %\t+ 5,7 %\t+ 16,1 %\t7.653 €/m2 abr 2026\t0,0 %',
  'Sol\t8.015 €/m2\t+ 0,5 %\t+ 2,7 %\t+ 6,6 %\t8.015 €/m2 abr 2026\t0,0 %',
].join('\n')

describe('parseIdealistaVentaTsv', () => {
  it('parsea precio con separador de miles (punto) correctamente', () => {
    const r = parseIdealistaVentaTsv(TSV_CENTRO, URL, FECHA)
    expect(r.precioMedio).toBe(7566)
  })

  it('detecta variacionAnual por keyword "anual" en cabecera', () => {
    const r = parseIdealistaVentaTsv(TSV_CENTRO, URL, FECHA)
    expect(r.variacionAnual).toBeCloseTo(8.2)
  })

  it('extrae barrios con precioMedio', () => {
    const r = parseIdealistaVentaTsv(TSV_CENTRO, URL, FECHA)
    expect(r.barrios).toHaveLength(2)
    expect(r.barrios[0]).toEqual({ nombre: 'Palacio', precioMedio: 7653 })
    expect(r.barrios[1]).toEqual({ nombre: 'Sol',     precioMedio: 8015 })
  })

  it('incluye fuente con campo precioMedio', () => {
    const r = parseIdealistaVentaTsv(TSV_CENTRO, URL, FECHA)
    const f = r.fuentes.find((x) => x.campo === 'precioMedio')
    expect(f).toBeDefined()
    expect(f.url).toBe(URL)
    expect(f.fechaConsulta).toBe(FECHA)
  })

  it('devuelve null con texto vacío', () => {
    expect(parseIdealistaVentaTsv('', URL, FECHA)).toBeNull()
  })

  it('devuelve null con solo cabecera (sin fila de distrito)', () => {
    const solo_header = 'Localización\tPrecio m2 abr 2026\tVariación anual'
    expect(parseIdealistaVentaTsv(solo_header, URL, FECHA)).toBeNull()
  })

  it('devuelve null si el precio del distrito es inválido', () => {
    const tsv = 'Localización\tPrecio m2 abr 2026\nCentro\t—'
    expect(parseIdealistaVentaTsv(tsv, URL, FECHA)).toBeNull()
  })

  it('n.d. en variacionAnual → null', () => {
    const tsv = [
      'Localización\tPrecio m2 abr 2026\tVariación anual',
      'Hortaleza\t5.411 €/m2\tn.d.',
    ].join('\n')
    const r = parseIdealistaVentaTsv(tsv, URL, FECHA)
    expect(r.precioMedio).toBe(5411)
    expect(r.variacionAnual).toBeNull()
  })

  it('n.d. en precio de barrio → barrio omitido', () => {
    const tsv = [
      'Localización\tPrecio m2 abr 2026\tVariación anual',
      'Barajas\t4.901 €/m2\t+ 20,1 %',
      'Barrio sin datos\tn.d.\tn.d.',
    ].join('\n')
    const r = parseIdealistaVentaTsv(tsv, URL, FECHA)
    expect(r.barrios).toHaveLength(0)
  })

  it('precios grandes (5 dígitos) con separador de miles', () => {
    const tsv = [
      'Localización\tPrecio m2 abr 2026\tVariación anual',
      'Salamanca\t10.189 €/m2\t+ 6,3 %',
      'Recoletos\t11.276 €/m2\t+ 3,4 %',
    ].join('\n')
    const r = parseIdealistaVentaTsv(tsv, URL, FECHA)
    expect(r.precioMedio).toBe(10189)
    expect(r.barrios[0].precioMedio).toBe(11276)
  })

  it('variacion negativa se parsea con signo correcto', () => {
    const tsv = [
      'Localización\tPrecio m2 abr 2026\tVariación anual',
      'Retiro\t7.758 €/m2\t- 0,8 %',
    ].join('\n')
    const r = parseIdealistaVentaTsv(tsv, URL, FECHA)
    expect(r.variacionAnual).toBeCloseTo(-0.8)
  })
})

describe('readIdealistaVenta', () => {
  it('devuelve Map vacío si el directorio no existe', () => {
    const result = readIdealistaVenta('/ruta/que/no/existe')
    expect(result).toBeInstanceOf(Map)
    expect(result.size).toBe(0)
  })
})
