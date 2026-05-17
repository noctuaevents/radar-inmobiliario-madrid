'use client'

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { PrecioHistorial } from '@/types'

interface PriceChartProps {
  data: PrecioHistorial[]
  nombre: string
}

export function PriceChart({ data, nombre }: PriceChartProps) {
  return (
    <div className="w-full">
      <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-3">
        Evolución del precio — {nombre}
      </p>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrecio" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#059669" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#059669" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${(v / 1000).toFixed(1)}k`}
            width={36}
          />
          <Tooltip
            formatter={(value: number) => [`${value.toLocaleString('es-ES')} €/m²`, 'Precio']}
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
          />
          <Area
            type="monotone"
            dataKey="precio"
            stroke="#059669"
            strokeWidth={2}
            fill="url(#colorPrecio)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
