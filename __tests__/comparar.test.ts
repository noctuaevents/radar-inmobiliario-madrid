import { describe, it, expect } from 'vitest'
import { mesAnio } from '@/lib/format'

describe('mesAnio', () => {
  it('convierte 2026-04-01 a "abril 2026"', () => {
    expect(mesAnio('2026-04-01')).toBe('abril 2026')
  })
  it('convierte 2025-01-15 a "enero 2025"', () => {
    expect(mesAnio('2025-01-15')).toBe('enero 2025')
  })
  it('convierte 2026-12-01 a "diciembre 2026"', () => {
    expect(mesAnio('2026-12-01')).toBe('diciembre 2026')
  })
})
