import { getDistritos } from '@/lib/data'
import { getMacroLatest } from '@/lib/macro'

interface TickerItem {
  label: string
  value: string
  delta?: string
  deltaTone?: 'up' | 'down' | 'flat'
}

export function MacroTicker() {
  const distritos = getDistritos()
  const macro = getMacroLatest()

  const conPrecio = distritos.filter((d) => d.precioMedio != null)
  const conVar = distritos.filter((d) => d.variacionAnual != null)
  const precioMedio = conPrecio.length
    ? Math.round(conPrecio.reduce((s, d) => s + (d.precioMedio ?? 0), 0) / conPrecio.length)
    : null
  const variacionMedia = conVar.length
    ? conVar.reduce((s, d) => s + (d.variacionAnual ?? 0), 0) / conVar.length
    : null
  const transaccionesAnio = distritos.reduce((s, d) => s + (d.transaccionesUltimoAno ?? 0), 0)

  const items: TickerItem[] = []
  if (precioMedio != null) {
    items.push({
      label: 'MADRID €/m²',
      value: precioMedio.toLocaleString('es-ES'),
      delta:
        variacionMedia != null
          ? `${variacionMedia >= 0 ? '+' : ''}${variacionMedia.toFixed(1)}%`
          : undefined,
      deltaTone:
        variacionMedia == null ? 'flat' : variacionMedia >= 0 ? 'up' : 'down',
    })
  }
  if (transaccionesAnio > 0) {
    items.push({ label: 'TX 12m', value: transaccionesAnio.toLocaleString('es-ES') })
  }
  items.push({ label: 'DISTRITOS', value: String(distritos.length) })

  if (macro?.euribor_12m != null)
    items.push({ label: 'EURIBOR 12m', value: macro.euribor_12m.toFixed(2) + '%' })
  if (macro?.tipo_bce != null)
    items.push({ label: 'BCE TIPO', value: macro.tipo_bce.toFixed(2) + '%' })
  if (macro?.esfuerzo_hipoteca_pct_renta != null)
    items.push({ label: 'ESFUERZO %', value: macro.esfuerzo_hipoteca_pct_renta.toFixed(1) + '%' })
  if (macro?.hipotecas_constituidas != null)
    items.push({ label: 'HIPOTECAS / MES', value: macro.hipotecas_constituidas.toLocaleString('es-ES') })

  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center gap-x-8 gap-y-2 text-[11px] font-mono flex-wrap">
        {items.map((item) => (
          <div key={item.label} className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-slate-400 uppercase tracking-wider text-[9px] font-semibold">
              {item.label}
            </span>
            <span className="text-slate-900 font-bold tabular-nums">{item.value}</span>
            {item.delta && (
              <span
                className={`tabular-nums font-semibold ${
                  item.deltaTone === 'up'
                    ? 'text-emerald-600'
                    : item.deltaTone === 'down'
                      ? 'text-rose-500'
                      : 'text-slate-400'
                }`}
              >
                {item.delta}
              </span>
            )}
          </div>
        ))}
        <span className="ml-auto flex items-center gap-2 text-emerald-700 text-[10px] uppercase tracking-widest font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          LIVE
        </span>
      </div>
    </div>
  )
}
