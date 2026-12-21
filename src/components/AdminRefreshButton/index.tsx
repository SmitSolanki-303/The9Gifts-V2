'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'

export const AdminRefreshButton: React.FC = () => {
  const router = useRouter()
  const [isSpinning, setIsSpinning] = useState(false)

  const handleRefresh = () => {
    setIsSpinning(true)
    router.refresh()
    setTimeout(() => setIsSpinning(false), 600)
  }

  return (
    <button
      type="button"
      onClick={handleRefresh}
      aria-label="Refresh current page data"
      title="Refresh current page data"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '34px',
        height: '34px',
        borderRadius: '6px',
        border: '1px solid var(--theme-border-color)',
        background: 'var(--theme-elevation-0)',
        color: 'var(--theme-text)',
        cursor: 'pointer',
      }}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          transition: 'transform 0.5s ease',
          transform: isSpinning ? 'rotate(360deg)' : 'rotate(0deg)',
        }}
      >
        <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
      </svg>
    </button>
  )
}
