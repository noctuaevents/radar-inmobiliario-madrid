// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { calcularAlquilerSugerido, calcularOutputs } from '@/lib/rentabilidad'

describe('calcularOutputs', () => {
  it('calcula yield bruto, capital invertido y yield neto correctamente', () => {
    const out = calcularOutputs(200_000, 1_000, 1_200, 12)
    expect(out.yieldBruto).toBeCloseTo(6.0, 2)
    expect(out.capitalInvertido).toBeCloseTo(224_000, 5)
    expect(out.yieldNeto).toBeCloseTo(4.82, 1)
  })
})

describe('calcularAlquilerSugerido', () => {
  it('devuelve 1375 para precio 300 000', () => {
    expect(calcularAlquilerSugerido(300_000)).toBe(1_375)
  })
})
