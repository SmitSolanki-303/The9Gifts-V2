'use client'

import { useAuth } from '@/providers/Auth'
import React, { useEffect, useRef } from 'react'
import { LoadingSpinner } from '@/components/LoadingSpinner'

export const LogoutPage: React.FC = () => {
  const { logout } = useAuth()
  const hasStarted = useRef(false)

  useEffect(() => {
    if (hasStarted.current) return
    hasStarted.current = true

    const performLogout = async () => {
      try {
        await logout()
      } catch {
        // Ignore if already logged out
      } finally {
        window.location.replace('/')
      }
    }

    void performLogout()
  }, [logout])

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4 text-center">
      <LoadingSpinner />
      <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
        Signing you out...
      </p>
    </div>
  )
}
