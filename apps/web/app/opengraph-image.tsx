import { ImageResponse } from 'next/og'

export const alt = 'JobCred — Hire better. Become better.'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          padding: '76px',
          background: '#10213B',
          color: '#FFFFFF',
          fontFamily: 'Arial, Helvetica, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '76px',
              height: '76px',
              borderRadius: '20px',
              background: '#E8F2FF',
              color: '#10213B',
              fontSize: '32px',
              fontWeight: 800,
              letterSpacing: '-6px',
              paddingRight: '6px',
            }}
          >
            <span>J</span><span style={{ color: '#0C988C' }}>C</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', fontSize: '48px', fontWeight: 700, letterSpacing: '-2px' }}>
            <span>jobcred</span><span style={{ color: '#0C988C' }}>.</span>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: '54px',
            fontSize: '76px',
            fontWeight: 700,
            letterSpacing: '-3px',
            lineHeight: 1.08,
          }}
        >
          <span>Hire better.</span>
          <span>Become better.</span>
        </div>
      </div>
    ),
    size,
  )
}
