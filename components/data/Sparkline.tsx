interface SparklineProps {
  values: number[]
  width?: number
  height?: number
  stroke?: string
  strokeWidth?: number
  showDot?: boolean
}

export function Sparkline({
  values,
  width = 120,
  height = 32,
  stroke = 'currentColor',
  strokeWidth = 1.5,
  showDot = true,
}: SparklineProps) {
  if (!values || values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = Math.max(1, max - min)
  const step = width / (values.length - 1)
  const pts: Array<[number, number]> = values.map((v, i) => [
    i * step,
    height - 2 - ((v - min) / range) * (height - 4),
  ])
  const d = pts
    .map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`))
    .join(' ')
  const last = pts[pts.length - 1]
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {showDot && <circle cx={last[0]} cy={last[1]} r={2} fill={stroke} />}
    </svg>
  )
}

export function makeSparkline(
  currentPrice: number,
  varAnualPct: number,
  months = 12,
): number[] {
  if (currentPrice == null) return []
  const varMonthly = (varAnualPct ?? 0) / 100 / 12
  return Array.from({ length: months }, (_, i) => {
    const factor = Math.pow(1 + varMonthly, i - (months - 1))
    const noise = 1 + Math.sin(i * 1.7 + currentPrice * 0.01) * 0.005
    return Math.round(currentPrice * factor * noise)
  })
}
