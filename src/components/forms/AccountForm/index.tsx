'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { User } from '@/payload-types'
import { useOtpCountdown } from '@/hooks/useOtpCountdown'
import { useAuth } from '@/providers/Auth'
import { Eye, EyeOff, KeyRound, MailCheck } from 'lucide-react'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useRouter } from 'next/navigation'
import React, { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

type FormData = {
  email: string
  name: User['name']
  otp: string
  password: string
  passwordConfirm: string
}

export const AccountForm: React.FC = () => {
  const { setUser, user } = useAuth()
  const [changePassword, setChangePassword] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [pendingPasswordData, setPendingPasswordData] = useState<FormData | null>(null)
  const [confirmingPassword, setConfirmingPassword] = useState(false)
  const { resendCooldown, isExpired, formattedExpiry, startTimers, resetTimers } =
    useOtpCountdown(otpSent)

  const {
    formState: { errors, isLoading, isSubmitting, isDirty },
    handleSubmit,
    register,
    reset,
    watch,
  } = useForm<FormData>()

  const password = useRef({})
  password.current = watch('password', '')

  const router = useRouter()

  const handleSendOtp = async () => {
    if (!user?.email) return
    setIsSendingOtp(true)
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, purpose: 'reset_password' }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to send verification code.')
      }
      setOtpSent(true)
      startTimers()
      toast.success(`6-digit verification code sent to ${user.email}`)
    } catch (err: any) {
      toast.error(err.message || 'Failed to send verification code.')
    } finally {
      setIsSendingOtp(false)
    }
  }

  const submitProfileUpdate = useCallback(
    async (data: FormData) => {
      if (!user) return

      const response = await fetch(`/api/users/${user.id}`, {
        body: JSON.stringify({ name: data.name, email: data.email }),
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'PATCH',
      })

      if (response.ok) {
        const json = await response.json()
        setUser(json.doc)
        toast.success('Account details updated.')
        reset({
          name: json.doc.name,
          email: json.doc.email,
          otp: '',
          password: '',
          passwordConfirm: '',
        })
      } else {
        toast.error('There was a problem updating your account.')
      }
    },
    [user, setUser, reset],
  )

  const onSubmit = useCallback(
    async (data: FormData) => {
      if (changePassword) {
        if (!otpSent) {
          toast.error('Please request and enter the 6-digit email verification code first.')
          return
        }
        setPendingPasswordData(data)
        return
      }
      await submitProfileUpdate(data)
    },
    [changePassword, otpSent, submitProfileUpdate],
  )

  const handleConfirmPasswordChange = async () => {
    if (!pendingPasswordData || !user?.email) return
    setConfirmingPassword(true)
    try {
      const res = await fetch('/api/auth/reset-password-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          otp: pendingPasswordData.otp,
          newPassword: pendingPasswordData.password,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update password.')
      }
      toast.success('Password verified and updated successfully.')
      setChangePassword(false)
      setOtpSent(false)
      reset({
        name: user.name || '',
        email: user.email || '',
        otp: '',
        password: '',
        passwordConfirm: '',
      })
    } catch (err: any) {
      toast.error(err.message || 'There was a problem updating your password.')
    } finally {
      setConfirmingPassword(false)
      setPendingPasswordData(null)
    }
  }

  useEffect(() => {
    if (user === null) {
      router.push(
        `/login?error=${encodeURIComponent(
          'You must be logged in to view this page.',
        )}&redirect=${encodeURIComponent('/account')}`,
      )
    }

    if (user) {
      reset({
        name: user.name || '',
        email: user.email || '',
        otp: '',
        password: '',
        passwordConfirm: '',
      })
    }
  }, [user, router, reset, changePassword])

  return (
    <form className="max-w-xl space-y-6" onSubmit={handleSubmit(onSubmit)}>
      {!changePassword ? (
        <Fragment>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormItem>
              <Label
                htmlFor="name"
                className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
              >
                Full Name
              </Label>
              <Input
                id="name"
                className="rounded-none h-11"
                placeholder="Your full name"
                {...register('name', { required: 'Please provide a name.' })}
                type="text"
              />
              {errors.name && <FormError message={errors.name.message} />}
            </FormItem>

            <FormItem>
              <Label
                htmlFor="email"
                className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
              >
                Email Address
              </Label>
              <Input
                id="email"
                className="rounded-none h-11"
                placeholder="you@company.com"
                {...register('email', { required: 'Please provide an email.' })}
                type="email"
              />
              {errors.email && <FormError message={errors.email.message} />}
            </FormItem>
          </div>
        </Fragment>
      ) : (
        <Fragment>
          <div className="p-4 border border-border bg-accent/30 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Email OTP Verification Required
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Verify your identity with a 6-digit code sent to{' '}
                  <strong className="text-foreground">{user?.email}</strong> before updating your
                  password.
                </p>
              </div>
              <Button
                type="button"
                variant={isExpired ? 'default' : 'outline'}
                size="sm"
                disabled={isSendingOtp || (otpSent && !isExpired && resendCooldown > 0)}
                onClick={() => void handleSendOtp()}
                className="rounded-none shrink-0 uppercase tracking-wider text-[11px] font-semibold gap-1.5"
              >
                <MailCheck className="w-3.5 h-3.5" />
                {isSendingOtp
                  ? 'Sending...'
                  : otpSent
                    ? !isExpired && resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : 'Resend Code'
                    : 'Send OTP'}
              </Button>
            </div>
          </div>

          {otpSent && (
            <Fragment>
              <FormItem>
                <Label
                  htmlFor="otp"
                  className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
                >
                  6-Digit Verification Code
                </Label>
                <Input
                  id="otp"
                  className="rounded-none h-11 tracking-[0.35em] font-mono text-center text-base"
                  placeholder="123456"
                  maxLength={6}
                  inputMode="numeric"
                  {...register('otp', {
                    required: 'Please enter the 6-digit verification code.',
                    pattern: {
                      value: /^[0-9]{6}$/,
                      message: 'Enter a valid 6-digit code.',
                    },
                  })}
                  type="text"
                />
                {errors.otp && <FormError message={errors.otp.message} />}
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  {isExpired ? (
                    <>
                      <span className="text-destructive font-medium">This code has expired.</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isSendingOtp}
                        onClick={() => void handleSendOtp()}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <FormItem>
                  <Label
                    htmlFor="password"
                    className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
                  >
                    New Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      className="rounded-none h-11 pr-10"
                      placeholder="Minimum 6 characters"
                      {...register('password', {
                        required: 'Please provide a new password.',
                        minLength: { value: 6, message: 'Password must be at least 6 characters.' },
                      })}
                      type={showPassword ? 'text' : 'password'}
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

                <FormItem>
                  <Label
                    htmlFor="passwordConfirm"
                    className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
                  >
                    Confirm Password
                  </Label>
                  <Input
                    id="passwordConfirm"
                    className="rounded-none h-11"
                    placeholder="Re-enter password"
                    {...register('passwordConfirm', {
                      required: 'Please confirm your new password.',
                      validate: (value) =>
                        value === password.current || 'The passwords do not match.',
                    })}
                    type={showPassword ? 'text' : 'password'}
                  />
                  {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
                </FormItem>
              </div>
            </Fragment>
          )}
        </Fragment>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        {(!changePassword || otpSent) && (
          <Button
            disabled={isLoading || isSubmitting || !isDirty || (changePassword && isExpired)}
            type="submit"
            variant="default"
            className="rounded-none h-10 px-6 uppercase tracking-widest text-xs font-semibold"
          >
            {isLoading || isSubmitting
              ? 'Saving...'
              : changePassword
                ? 'Verify OTP & Update Password'
                : 'Save Changes'}
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setChangePassword((prev) => !prev)
            setOtpSent(false)
            resetTimers()
          }}
          className="rounded-none h-10 px-5 uppercase tracking-widest text-xs font-semibold gap-2"
        >
          <KeyRound className="w-3.5 h-3.5" />
          {changePassword ? 'Cancel Password Change' : 'Change Password'}
        </Button>
      </div>

      <ConfirmDialog
        open={Boolean(pendingPasswordData)}
        onOpenChange={(open) => {
          if (!open) setPendingPasswordData(null)
        }}
        title="Update your password?"
        description="Changing your password will sign out any other active devices and browsers for your account security."
        confirmLabel="Update Password"
        cancelLabel="Cancel"
        loading={confirmingPassword}
        onConfirm={handleConfirmPasswordChange}
      />
    </form>
  )
}
