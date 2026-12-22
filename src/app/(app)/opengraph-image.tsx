import { ImageResponse } from 'next/og'

export const alt = 'The9Gifts — Bespoke Corporate Gifting & Custom Merchandise'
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
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#fbfbf5',
          color: '#141210',
          padding: '64px 72px',
          border: '1px solid #e5e1d8',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #e5e1d8',
            paddingBottom: '24px',
          }}
        >
          <span
            style={{
              fontSize: 16,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: '#666159',
              fontWeight: 600,
            }}
          >
            Private Gifting Atelier
          </span>
          <span
            style={{
              fontSize: 16,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: '#c79a42',
              fontWeight: 600,
            }}
          >
            Est. India
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              fontSize: 84,
              fontStyle: 'italic',
              fontFamily: 'Georgia, serif',
              lineHeight: 1.02,
              color: '#141210',
            }}
          >
            The9Gifts
          </div>
          <div
            style={{
              fontSize: 28,
              color: '#666159',
              maxWidth: '820px',
              lineHeight: 1.35,
            }}
          >
            Bespoke corporate gifting, curated hampers, and custom merchandise crafted for lasting
            memory.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #e5e1d8',
            paddingTop: '24px',
          }}
        >
          <span
            style={{
              fontSize: 15,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#141210',
              fontWeight: 600,
            }}
          >
            Curated Hampers · Custom Apparel · Executive Drinkware
          </span>
          <div
            style={{
              width: 48,
              height: 2,
              backgroundColor: '#c79a42',
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
    },
  )
}
