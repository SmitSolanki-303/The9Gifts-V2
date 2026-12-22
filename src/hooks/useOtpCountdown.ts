'use client'

import { useCallback, useEffect, useState } from 'react'

const RESEND_COOLDOWN_SECONDS = 60
const OTP_EXPIRY_SECONDS = 300 // 5 minutes

export function useOtpCountdown(active: boolean) {
  const [resendCooldown, setResendCooldown] = useState(0)
  const [expirySeconds, setExpirySeconds] = useState(0)

  const startTimers = useCallback(() => {
    setResendCooldown(RESEND_COOLDOWN_SECONDS)
    setExpirySeconds(OTP_EXPIRY_SECONDS)
  }, [])

  const resetTimers = useCallback(() => {
    setResendCooldown(0)
    setExpirySeconds(0)
  }, [])

  useEffect(() => {
    if (!active) return

    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0))
      setExpirySeconds((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)

    return () => clearInterval(timer)
  }, [active])

  const mins = Math.floor(expirySeconds / 60)
  const secs = expirySeconds % 60
  const formattedExpiry = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`

  return {
    resendCooldown,
    expirySeconds,
    isExpired: active && expirySeconds === 0,
    formattedExpiry,
    startTimers,
    resetTimers,
  }
}
