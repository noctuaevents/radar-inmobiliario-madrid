import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Radar Inmobiliario — Inteligencia inmobiliaria para Madrid'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#0f2418',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px',
        }}
      >
        <div
          style={{
            color: '#4ade80',
            fontSize: 72,
            fontWeight: 800,
            letterSpacing: '-2px',
            marginBottom: '16px',
          }}
        >
          Radar Inmobiliario
        </div>
        <div
          style={{
            color: '#94a3b8',
            fontSize: 36,
            marginBottom: '24px',
          }}
        >
          Madrid sin filtros.
        </div>
        <div
          style={{
            color: '#475569',
            fontSize: 22,
            borderTop: '1px solid #1e3a2a',
            paddingTop: '24px',
            width: '100%',
            textAlign: 'center',
          }}
        >
          radarinmobiliario.es · Precios · Rentabilidad · Tendencias
        </div>
      </div>
    ),
    { ...size }
  )
}
