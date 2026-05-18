export interface OutputsRentabilidad {
  alquilerAnual: number
  capitalInvertido: number
  beneficioAnualNeto: number
  yieldBruto: number | null
  yieldNeto: number | null
}

export function calcularAlquilerSugerido(precio: number): number {
  return Math.round((Math.max(0, precio) * 0.055) / 12)
}

export function calcularOutputs(
  precio: number,
  alquiler: number,
  gastos: number,
  costes: number,
): OutputsRentabilidad {
  const alquilerAnual = alquiler * 12
  const capitalInvertido = precio * (1 + costes / 100)
  const beneficioAnualNeto = alquilerAnual - gastos
  const yieldBruto = precio > 0 ? (alquilerAnual / precio) * 100 : null
  const yieldNeto = precio > 0 && capitalInvertido > 0 ? (beneficioAnualNeto / capitalInvertido) * 100 : null
  return { alquilerAnual, capitalInvertido, beneficioAnualNeto, yieldBruto, yieldNeto }
}
