'use client'

import { useAuth } from '@/providers/Auth'
import { useRouter } from 'next/navigation'
import React, { useEffect } from 'react'
import { LoadingSpinner } from '@/components/LoadingSpinner'

export const LogoutPage: React.FC = () => {
  const { logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const performLogout = async () => {
      try {
        await logout()
      } catch {
        // Ignore if already logged out
      } finally {
        router.replace('/')
        router.refresh()
      }
    }

    void performLogout()
  }, [logout, router])

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4 text-center">
      <LoadingSpinner />
      <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
        Signing you out...
      </p>
    </div>
  )
}
