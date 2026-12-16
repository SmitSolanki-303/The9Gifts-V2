import React from 'react'

export const BeforeLogin: React.FC = () => {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '0 0 18px 0',
        borderBottom: '1px solid var(--theme-border-color)',
        marginBottom: '12px',
      }}
    >
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '11px',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          margin: '0 0 6px 0',
          color: 'var(--theme-elevation-500)',
        }}
      >
        Operations Console
      </p>
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '12.5px',
          margin: 0,
          color: 'var(--theme-elevation-500)',
        }}
      >
        Sign in with your administrator credentials.
      </p>
    </div>
  )
}
