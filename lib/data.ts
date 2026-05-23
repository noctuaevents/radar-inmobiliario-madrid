import fs from 'fs'
import path from 'path'
import type { Distrito, Barrio, PrecioHistorial, IndicadoresDistrito } from '@/types'

const DATA_DIR = path.join(process.cwd(), 'data')

function readJSON<T>(filename: string): T {
  const raw = fs.readFileSync(path.join(DATA_DIR, filename), 'utf-8')
  return JSON.parse(raw) as T
}

export function getDistritos(): Distrito[] {
  return readJSON<Distrito[]>('distritos.json')
}

export function getDistritoBySlug(slug: string): Distrito | undefined {
  return getDistritos().find((d) => d.slug === slug)
}

export function getBarrios(): Barrio[] {
  return readJSON<Barrio[]>('barrios.json')
}

export function getBarriosByDistrito(slug: string): Barrio[] {
  return getBarrios().filter((b) => b.distrito === slug)
}

export function getBarrioBySlug(slug: string): Barrio | undefined {
  return getBarrios().find((b) => b.slug === slug)
}

export function getRankingMasCaros(): Distrito[] {
  return [...getDistritos()].sort((a, b) => (b.precioMedio ?? 0) - (a.precioMedio ?? 0))
}

export function getRankingMasSuben(): Distrito[] {
  return [...getDistritos()].sort((a, b) => (b.variacionAnual ?? 0) - (a.variacionAnual ?? 0))
}

export function getRankingMasBaratos(): Distrito[] {
  return [...getDistritos()].sort((a, b) => (a.precioMedio ?? 0) - (b.precioMedio ?? 0))
}

export function generateMockHistorial(
  precioActual: number,
  variacionAnual: number
): PrecioHistorial[] {
  const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const variacionMensual = variacionAnual / 100 / 12
  return MESES.map((mes, i) => {
    const factor = Math.pow(1 + variacionMensual, i - 11)
    return { mes, precio: Math.round(precioActual * factor) }
  })
}

export function getIndicadores(): IndicadoresDistrito[] {
  return readJSON<IndicadoresDistrito[]>('distritos-indicadores.json')
}

export function getIndicadoresByDistrito(slug: string): IndicadoresDistrito | undefined {
  return getIndicadores().find((i) => i.slug === slug)
}
