'use client'

import { FormItem } from '@/components/forms/FormItem'
import { Message } from '@/components/Message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useOtpCountdown } from '@/hooks/useOtpCountdown'
import { Check, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import React, { Fragment, useState } from 'react'
import { toast } from 'sonner'

export const ForgotPasswordForm: React.FC = () => {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [otpSent, setOtpSent] = useState(false)
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const { resendCooldown, isExpired, formattedExpiry, startTimers, resetTimers } =
    useOtpCountdown(otpSent)

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSendingOtp(true)
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose: 'reset_password' }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to send verification code.')
      }
      setOtpSent(true)
      setOtp('')
      startTimers()
      toast.success('6-digit verification code sent to your email!')
    } catch (err: any) {
      setError(err.message || 'Failed to send verification code.')
    } finally {
      setIsSendingOtp(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }

    setIsResetting(true)
    try {
      const res = await fetch('/api/auth/reset-password-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to reset password.')
      }
      setSuccess(true)
      toast.success('Password reset successfully!')
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.')
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <Fragment>
      {!success && (
        <form className="space-y-5" onSubmit={otpSent ? handleResetPassword : handleSendOtp}>
          <Message error={error} />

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
              required
              disabled={otpSent}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="rounded-none h-11"
            />
          </FormItem>

          {otpSent && (
            <Fragment>
              <FormItem>
                <div className="flex items-center justify-between mb-2">
                  <Label
                    htmlFor="otp"
                    className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground"
                  >
                    6-Digit Verification Code
                  </Label>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false)
                      setOtp('')
                      setError('')
                      resetTimers()
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 cursor-pointer"
                  >
                    Change email
                  </button>
                </div>
                <Input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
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
                      Code expires in{' '}
                      <span className="font-mono font-semibold">{formattedExpiry}</span>.
                    </span>
                  )}
                </div>
              </FormItem>

              <FormItem>
                <Label
                  htmlFor="newPassword"
                  className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
                >
                  New Password
                </Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="rounded-none h-11 pr-10"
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
              </FormItem>

              <FormItem>
                <Label
                  htmlFor="confirmPassword"
                  className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
                >
                  Confirm New Password
                </Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="rounded-none h-11"
                />
              </FormItem>
            </Fragment>
          )}

          <div className="flex flex-col gap-3 pt-1">
            <Button
              type="submit"
              variant="default"
              disabled={isSendingOtp || isResetting || (otpSent && isExpired)}
              className="w-full rounded-none h-11 uppercase tracking-widest text-xs font-semibold"
            >
              {otpSent
                ? isResetting
                  ? 'Updating Password...'
                  : 'Verify OTP & Reset Password'
                : isSendingOtp
                  ? 'Sending Code...'
                  : 'Send 6-Digit Code'}
            </Button>

            <p className="text-center text-xs text-muted-foreground pt-2">
              Remembered your password?{' '}
              <Link
                href="/login"
                className="text-foreground font-medium underline underline-offset-4 hover:text-primary transition-colors"
              >
                Back to Sign In
              </Link>
            </p>
          </div>
        </form>
      )}

      {success && (
        <div className="p-6 bg-success/10 border border-success/30 rounded-none space-y-3">
          <div className="flex items-center gap-2.5 text-success">
            <Check className="w-5 h-5" />
            <h2 className="font-serif italic text-xl text-foreground">Password Updated</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your password has been verified and reset successfully. You can now sign in with your
            new password.
          </p>
          <div className="pt-2">
            <Button
              asChild
              variant="outline"
              className="rounded-none uppercase tracking-widest text-xs font-semibold"
            >
              <Link href="/login">Return to Sign In</Link>
            </Button>
          </div>
        </div>
      )}
    </Fragment>
  )
}
