import React from 'react'

const STATUS_GUIDE = [
  { label: 'New Inquiry', desc: 'Submitted by customer, not yet reviewed.' },
  { label: 'Under Review', desc: 'Team is checking stock, pricing, or contacting customer.' },
  { label: 'Quote Sent', desc: 'Final price & 100% payment link sent to customer.' },
  { label: 'Approved', desc: '100% payment received & order confirmed.' },
  { label: 'Closed / Lost', desc: 'Order cancelled, declined, or no response.' },
]

export const QuoteStatusGuide: React.FC = () => {
  return (
    <div
      style={{
        marginTop: '-8px',
        marginBottom: '16px',
        padding: '10px 12px',
        borderRadius: '4px',
        border: '1px solid var(--theme-elevation-150)',
        backgroundColor: 'var(--theme-elevation-50)',
        fontSize: '12px',
        lineHeight: 1.5,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: '6px', color: 'var(--theme-elevation-800)' }}>
        Status Guide
      </div>
      <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {STATUS_GUIDE.map((item) => (
          <li key={item.label} style={{ color: 'var(--theme-elevation-700)' }}>
            <strong style={{ color: 'var(--theme-elevation-900)' }}>{item.label}:</strong>{' '}
            {item.desc}
          </li>
        ))}
      </ul>
    </div>
  )
}
