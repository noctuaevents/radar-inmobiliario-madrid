import Link from 'next/link'

interface Props {
  numDistritos: number
  numBarrios: number
}

export function HeroPortada({ numDistritos, numBarrios }: Props) {
  const now = new Date()
  const day = String(now.getDate()).padStart(2, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const year = now.getFullYear()
  const vol = year - 2014
  const num = String(now.getMonth() + 1).padStart(2, '0')

  return (
    <section
      className="relative flex flex-col overflow-hidden"
      style={{ background: '#009B5E', minHeight: 'calc(100dvh - 3.5rem)' }}
    >
      {/* TOP BAR */}
      <div className="flex items-center justify-between px-6 sm:px-12 pt-7">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ background: 'rgba(255,255,255,0.9)' }}
          />
          <span
            className="font-mono text-[11px] uppercase tracking-[0.25em]"
            style={{ color: 'rgba(255,255,255,0.82)' }}
          >
            Radar Inmobiliario
          </span>
        </div>
        <div
          className="hidden sm:block font-mono text-[10px] uppercase tracking-[0.14em]"
          style={{ color: 'rgba(255,255,255,0.4)' }}
        >
          VOL.&nbsp;{vol}&nbsp;&middot;&nbsp;N&ordm;&nbsp;{num}&nbsp;&nbsp;|&nbsp;&nbsp;EDICI&Oacute;N&nbsp;{day}&nbsp;&middot;&nbsp;{month}&nbsp;&middot;&nbsp;{year}
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 items-center px-6 sm:px-12 py-10 gap-8">
        {/* LEFT */}
        <div>
          <div className="flex items-center gap-4 mb-9">
            <div className="w-8 h-px" style={{ background: 'rgba(255,255,255,0.28)' }} />
            <p
              className="font-mono text-[10px] uppercase tracking-[0.38em]"
              style={{ color: 'rgba(255,255,255,0.42)' }}
            >
              Mapa del mes
            </p>
          </div>

          <h1
            className="text-white font-black leading-[0.87] tracking-[-0.025em] mb-9"
            style={{ fontSize: 'clamp(3.6rem, 11vw, 9.2rem)' }}
          >
            Madrid
            <br />
            sin filtros.
          </h1>

          <p
            className="text-base sm:text-lg leading-relaxed max-w-[400px]"
            style={{ color: 'rgba(255,255,255,0.68)' }}
          >
            Sin recomendaciones. Sin patrocinios. Solo el precio, el cambio y el
            porqu&eacute;&nbsp;&mdash; cada lunes.
          </p>
        </div>

        {/* RIGHT: Radar */}
        <div className="hidden lg:flex items-center justify-end pr-4">
          <RadarSvg />
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="flex items-center justify-between px-6 sm:px-12 pb-7 flex-wrap gap-3">
        <Link
          href="#contenido"
          className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.25em] transition-opacity hover:opacity-70"
          style={{ color: 'rgba(255,255,255,0.38)' }}
        >
          Sigue scrolleando &mdash; la web te espera abajo
          <svg
            width="10"
            height="14"
            viewBox="0 0 10 14"
            fill="none"
            style={{ animation: 'arrow-bounce 2s ease-in-out infinite' }}
          >
            <path
              d="M5 1v11M1 8l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
        <div
          className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em]"
          style={{ color: 'rgba(255,255,255,0.42)' }}
        >
          <span
            className="inline-block w-1.5 h-1.5 rounded-full"
            style={{ background: 'rgba(255,255,255,0.55)' }}
          />
          {numDistritos} Distritos&nbsp;&middot;&nbsp;{numBarrios} Barrios
        </div>
      </div>
    </section>
  )
}

function RadarSvg() {
  const cx = 170
  const cy = 170
  const R = 138

  // Wake sector: 70° counterclockwise from north (line points up)
  // End point at standard angle 200° (= 270° - 70°):
  //   x = cx + R*cos(200°), y = cy - R*sin(200°)
  const angle = (200 * Math.PI) / 180
  const wx = cx + R * Math.cos(angle)
  const wy = cy - R * Math.sin(angle)

  return (
    <svg
      width="360"
      height="360"
      viewBox="0 0 340 340"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient
          id="sweepGrad"
          cx={cx}
          cy={cy}
          r={R}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="white" stopOpacity="0.22" />
          <stop offset="55%" stopColor="white" stopOpacity="0.07" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer ring */}
      <circle cx={cx} cy={cy} r={R} stroke="white" strokeOpacity="0.18" strokeWidth="1" />

      {/* Inner rings */}
      {[R * 0.75, R * 0.5, R * 0.25].map((r, i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          stroke="white"
          strokeOpacity="0.1"
          strokeWidth="1"
        />
      ))}

      {/* Cardinal cross */}
      <line x1={cx} y1={cy - R - 6} x2={cx} y2={cy + R + 6} stroke="white" strokeOpacity="0.07" strokeWidth="0.5" />
      <line x1={cx - R - 6} y1={cy} x2={cx + R + 6} y2={cy} stroke="white" strokeOpacity="0.07" strokeWidth="0.5" />

      {/* Diagonal cross */}
      <line x1={cx - R * 0.72} y1={cy - R * 0.72} x2={cx + R * 0.72} y2={cy + R * 0.72} stroke="white" strokeOpacity="0.04" strokeWidth="0.5" />
      <line x1={cx + R * 0.72} y1={cy - R * 0.72} x2={cx - R * 0.72} y2={cy + R * 0.72} stroke="white" strokeOpacity="0.04" strokeWidth="0.5" />

      {/* Rotating sweep */}
      <g
        style={{
          transformOrigin: `${cx}px ${cy}px`,
          animation: 'radar-sweep 4s linear infinite',
        }}
      >
        {/* Wake sector (CCW arc from north line) */}
        <path
          d={`M ${cx} ${cy} L ${cx} ${cy - R} A ${R} ${R} 0 0 0 ${wx.toFixed(1)} ${wy.toFixed(1)} Z`}
          fill="url(#sweepGrad)"
        />
        {/* Leading scan line */}
        <line
          x1={cx}
          y1={cy}
          x2={cx}
          y2={cy - R}
          stroke="white"
          strokeWidth="1.5"
          strokeOpacity="0.82"
        />
      </g>

      {/* Static target dots */}
      <circle cx="236" cy="106" r="3" fill="white" opacity="0.72" />
      <circle cx="124" cy="240" r="2.2" fill="white" opacity="0.5" />
      <circle cx="270" cy="196" r="2.5" fill="white" opacity="0.62" />
      <circle cx="92" cy="128" r="2" fill="white" opacity="0.38" />

      {/* Center marker */}
      <circle cx={cx} cy={cy} r="5.5" stroke="white" strokeWidth="1" strokeOpacity="0.65" fill="none" />
      <circle cx={cx} cy={cy} r="2.5" fill="white" opacity="0.92" />
    </svg>
  )
}
