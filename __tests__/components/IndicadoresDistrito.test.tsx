// __tests__/components/IndicadoresDistrito.test.tsx
import { describe, it, expect } from 'vitest'
import { valorar } from '@/components/data/IndicadoresDistrito'

describe('valorar', () => {
  const todos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] // media=5.5, desv≈3.03

  it('devuelve Alta cuando el valor supera media + 0.5·desv', () => {
    expect(valorar(10, todos)).toBe('Alta')
  })

  it('devuelve Baja cuando el valor está por debajo de media - 0.5·desv', () => {
    expect(valorar(1, todos)).toBe('Baja')
  })

  it('devuelve Media cuando el valor está en el rango central', () => {
    expect(valorar(5, todos)).toBe('Media')
  })

  it('con invertida=true, valor bajo resulta en Alta', () => {
    expect(valorar(1, todos, true)).toBe('Alta')
  })

  it('con invertida=true, valor alto resulta en Baja', () => {
    expect(valorar(10, todos, true)).toBe('Baja')
  })

  it('devuelve Media si el array de referencia está vacío', () => {
    expect(valorar(5, [])).toBe('Media')
  })

  it('devuelve Media si el valor es null', () => {
    expect(valorar(null, todos)).toBe('Media')
  })
})
