import fs from 'fs'
import path from 'path'
import type { MacroMes } from '@/types'

const MACRO_PATH = path.join(process.cwd(), 'data', 'macro-mensual.json')

export function getMacroLatest(): MacroMes | null {
  try {
    const raw = fs.readFileSync(MACRO_PATH, 'utf-8')
    const arr = JSON.parse(raw) as MacroMes[]
    if (!Array.isArray(arr) || arr.length === 0) return null
    return [...arr].sort((a, b) => (b.mes ?? '').localeCompare(a.mes ?? ''))[0]
  } catch {
    return null
  }
}
