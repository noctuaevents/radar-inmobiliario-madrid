interface PriceBadgeProps {
  variacion: number
  className?: string
}

export function PriceBadge({ variacion, className = '' }: PriceBadgeProps) {
  const isPositive = variacion >= 0
  const color = isPositive ? 'text-emerald-600 bg-emerald-50' : 'text-red-500 bg-red-50'
  const arrow = isPositive ? '▲' : '▼'
  const formatted = `${isPositive ? '+' : ''}${variacion.toFixed(1)}%`

  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${color} ${className}`}>
      {arrow} {formatted}
    </span>
  )
}
