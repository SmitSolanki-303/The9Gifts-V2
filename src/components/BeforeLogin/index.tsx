import React from 'react'
import Image from 'next/image'

export const BeforeLogin: React.FC = () => {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '0 0 24px 0',
        borderBottom: '1px solid var(--theme-border-color)',
        marginBottom: '8px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
        <Image
          src="/images/the9gifts-logo.png"
          alt="The9Gifts Logo"
          width={64}
          height={64}
          priority
          style={{
            width: '64px',
            height: '64px',
            objectFit: 'contain',
            borderRadius: '6px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          }}
        />
      </div>
      <p
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontStyle: 'italic',
          fontSize: '28px',
          fontWeight: 400,
          letterSpacing: '0.02em',
          margin: '0 0 8px 0',
          color: 'var(--theme-text)',
          lineHeight: 1.2,
        }}
      >
        The9Gifts
      </p>
      <p
        style={{
          fontFamily: "'Inter', system-ui, sans-serif",
          fontSize: '10px',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.16em',
          color: 'var(--theme-elevation-800)',
          margin: 0,
          opacity: 0.75,
        }}
      >
        Admin Panel · Authorized Access Only
      </p>
    </div>
  )
}
