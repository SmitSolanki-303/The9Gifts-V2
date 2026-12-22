'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Message } from '@/components/Message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getSafeRedirect, mergeGuestCartAfterLogin } from '@/lib/safe-redirect'
import { useOtpCountdown } from '@/hooks/useOtpCountdown'
import { useAuth } from '@/providers/Auth'
import { Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import React, { useCallback, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

type FormData = {
  email: string
  password: string
}

export const LoginForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const redirect = useRef(searchParams.get('redirect'))
  const { login, setUser } = useAuth()
  const [error, setError] = useState<null | string>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [authMode, setAuthMode] = useState<'otp' | 'password'>('otp')

  // OTP state
  const [otpEmail, setOtpEmail] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false)
  const { resendCooldown, isExpired, formattedExpiry, startTimers, resetTimers } =
    useOtpCountdown(otpSent)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<FormData>()

  const onSubmitPassword = useCallback(
    async (data: FormData) => {
      setError(null)
      try {
        const loggedInUser = await login(data)
        await mergeGuestCartAfterLogin(loggedInUser?.id)
        window.location.assign(getSafeRedirect(redirect?.current, '/account'))
      } catch (err) {
        setError(
          err instanceof Error && err.message
            ? err.message
            : 'There was an error with the credentials provided. Please try again.',
        )
      }
    },
    [login],
  )

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSendingOtp(true)
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpEmail }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to send login code.')
      }
      setOtpSent(true)
      setOtpCode('')
      startTimers()
      toast.success('6-digit login code sent to your email!')
    } catch (err: any) {
      setError(err.message || 'Failed to send login code.')
    } finally {
      setIsSendingOtp(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsVerifyingOtp(true)
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpEmail, otp: otpCode }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Invalid login code.')
      }
      if (data.user) {
        setUser(data.user)
        await mergeGuestCartAfterLogin(data.user.id)
      }
      window.location.assign(getSafeRedirect(redirect?.current, '/account'))
    } catch (err: any) {
      setError(err.message || 'Failed to verify login code.')
    } finally {
      setIsVerifyingOtp(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 border border-border">
        <button
          type="button"
          onClick={() => {
            setAuthMode('otp')
            setError(null)
          }}
          className={`h-10 text-[11px] uppercase tracking-widest font-semibold transition-colors cursor-pointer ${
            authMode === 'otp'
              ? 'bg-primary text-primary-foreground'
              : 'bg-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Email Code (OTP)
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthMode('password')
            setError(null)
          }}
          className={`h-10 text-[11px] uppercase tracking-widest font-semibold transition-colors cursor-pointer ${
            authMode === 'password'
              ? 'bg-primary text-primary-foreground'
              : 'bg-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Password
        </button>
      </div>

      <Message error={error} />

      {authMode === 'otp' ? (
        <form className="space-y-5" onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}>
          <FormItem>
            <Label
              htmlFor="otp-email"
              className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
            >
              Email Address
            </Label>
            <Input
              id="otp-email"
              type="email"
              autoComplete="email"
              required
              disabled={otpSent}
              value={otpEmail}
              onChange={(e) => setOtpEmail(e.target.value)}
              placeholder="you@company.com"
              className="rounded-none h-11"
            />
          </FormItem>

          {otpSent && (
            <FormItem>
              <div className="flex items-center justify-between mb-2">
                <Label
                  htmlFor="otp-code"
                  className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground"
                >
                  6-Digit Login Code
                </Label>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false)
                    setOtpCode('')
                    setError(null)
                    resetTimers()
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 cursor-pointer"
                >
                  Change email
                </button>
              </div>
              <Input
                id="otp-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="rounded-none h-11 tracking-[0.35em] font-mono text-center text-base"
              />
              <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                {isExpired ? (
                  <>
                    <span className="text-destructive font-medium">This code has expired.</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSendingOtp}
                      onClick={(e) => void handleSendOtp(e)}
                      className="h-7 px-3 rounded-none uppercase tracking-wider text-[10px] font-semibold"
                    >
                      {isSendingOtp ? 'Resending...' : 'Resend Code'}
                    </Button>
                  </>
                ) : (
                  <span>
                    Code expires in <span className="font-mono font-semibold">{formattedExpiry}</span>
                    . Guest orders placed with this email will automatically link to your account.
                  </span>
                )}
              </div>
            </FormItem>
          )}

          <div className="pt-2 flex flex-col gap-3">
            <Button
              className="w-full rounded-none h-11 uppercase tracking-widest text-xs font-semibold"
              disabled={isSendingOtp || isVerifyingOtp || (otpSent && isExpired)}
              type="submit"
              variant="default"
            >
              {otpSent
                ? isVerifyingOtp
                  ? 'Verifying...'
                  : 'Verify & Sign In'
                : isSendingOtp
                  ? 'Sending Code...'
                  : 'Send 6-Digit Code'}
            </Button>
          </div>
        </form>
      ) : (
        <form className="space-y-6" onSubmit={handleSubmit(onSubmitPassword)}>
          <div className="space-y-5">
            <FormItem>
              <Label
                htmlFor="email"
                className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
              >
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                className="rounded-none h-11"
                {...register('email', { required: 'Email is required.' })}
              />
              {errors.email && <FormError message={errors.email.message} />}
            </FormItem>

            <FormItem>
              <div className="flex items-center justify-between mb-2">
                <Label
                  htmlFor="password"
                  className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground"
                >
                  Password
                </Label>
                <Link
                  href={`/forgot-password${allParams}`}
                  className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="rounded-none h-11 pr-10"
                  {...register('password', { required: 'Please provide a password.' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <FormError message={errors.password.message} />}
            </FormItem>
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <Button
              className="w-full rounded-none h-11 uppercase tracking-widest text-xs font-semibold"
              disabled={isSubmitting}
              type="submit"
              variant="default"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </div>
        </form>
      )}

      <div className="pt-2 flex flex-col gap-3">
        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-border" />
          <span className="shrink mx-3 text-[10px] uppercase tracking-widest text-muted-foreground">
            New to The9Gifts?
          </span>
          <div className="flex-grow border-t border-border" />
        </div>

        <Button
          asChild
          variant="outline"
          className="w-full rounded-none h-11 uppercase tracking-widest text-xs font-semibold"
        >
          <Link href={`/create-account${allParams}`}>Create an Account</Link>
        </Button>
      </div>
    </div>
  )
}
