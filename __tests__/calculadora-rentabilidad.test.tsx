// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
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

describe('CalculadoraRentabilidad', () => {
  it('dirty flag: editar alquiler impide que cambiar precio lo sobreescriba', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { CalculadoraRentabilidad } = require('@/components/herramientas/CalculadoraRentabilidad')
    render(<CalculadoraRentabilidad />)
    const alquilerInput = screen.getByLabelText('Alquiler mensual')
    const precioInput = screen.getByLabelText('Precio compra')

    fireEvent.change(alquilerInput, { target: { value: '800' } })
    fireEvent.change(precioInput, { target: { value: '400000' } })

    expect((alquilerInput as HTMLInputElement).value).toBe('800')
  })

  it('botón sugerencia automática restablece alquiler a auto(precioActual)', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { CalculadoraRentabilidad } = require('@/components/herramientas/CalculadoraRentabilidad')
    render(<CalculadoraRentabilidad />)
    const alquilerInput = screen.getByLabelText('Alquiler mensual')
    const precioInput = screen.getByLabelText('Precio compra')

    fireEvent.change(alquilerInput, { target: { value: '500' } })
    fireEvent.change(precioInput, { target: { value: '240000' } })
    fireEvent.click(screen.getByRole('button', { name: /sugerencia automática/i }))

    // calcularAlquilerSugerido(240000) = Math.round(240000 * 0.055 / 12) = 1100
    expect((alquilerInput as HTMLInputElement).value).toBe('1100')
  })

  it('precarga el precio con la prop precioInicial', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { CalculadoraRentabilidad } = require('@/components/herramientas/CalculadoraRentabilidad')
    render(<CalculadoraRentabilidad precioInicial={500_000} />)
    const precioInput = screen.getByLabelText('Precio compra')
    expect((precioInput as HTMLInputElement).value).toBe('500000')
  })

  it('precio=0 muestra — en yield bruto y yield neto', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { CalculadoraRentabilidad } = require('@/components/herramientas/CalculadoraRentabilidad')
    render(<CalculadoraRentabilidad />)
    const precioInput = screen.getByLabelText('Precio compra')
    fireEvent.change(precioInput, { target: { value: '0' } })
    const dashes = screen.getAllByText('—')
    expect(dashes.length).toBeGreaterThanOrEqual(2)
  })
})
