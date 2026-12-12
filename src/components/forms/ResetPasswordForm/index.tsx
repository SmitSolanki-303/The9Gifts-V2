'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Message } from '@/components/Message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Check, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import React, { useCallback, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAuth } from '@/providers/Auth'

type FormData = {
  password: string
  passwordConfirm: string
}

export const ResetPasswordForm: React.FC = () => {
  const searchParams = useSearchParams()
  const token = searchParams.get('token') || ''
  const { logout } = useAuth()
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    watch,
  } = useForm<FormData>()

  const password = useRef({})
  password.current = watch('password', '')

  const onSubmit = useCallback(
    async (data: FormData) => {
      setError('')
      try {
        const response = await fetch('/api/users/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token,
            password: data.password,
          }),
        })

        const resData = await response.json().catch(() => null)

        if (!response.ok) {
          setError(
            resData?.errors?.[0]?.message ||
              resData?.message ||
              'Your reset link may have expired. Please request a new one.',
          )
          return
        }

        // Clear any auto-issued session so the user signs in fresh and other tabs sync cleanly
        await logout().catch(() => undefined)
        setSuccess(true)
      } catch {
        setError('Unable to reset your password right now. Please try again.')
      }
    },
    [logout, token],
  )

  if (!token) {
    return (
      <div className="p-6 bg-muted border border-border rounded-none space-y-4">
        <p className="text-sm text-foreground">
          This password reset link is missing a security token or is invalid.
        </p>
        <Button
          asChild
          variant="outline"
          className="rounded-none uppercase tracking-widest text-xs font-semibold"
        >
          <Link href="/forgot-password">Request a New Reset Link</Link>
        </Button>
      </div>
    )
  }

  if (success) {
    return (
      <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-none space-y-3">
        <div className="flex items-center gap-2.5 text-emerald-700">
          <Check className="w-5 h-5" />
          <h2 className="font-serif italic text-xl text-foreground">Password Updated</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Your password has been reset successfully. You can now sign in with your new password.
        </p>
        <div className="pt-2">
          <Button
            asChild
            className="rounded-none uppercase tracking-widest text-xs font-semibold"
          >
            <Link href="/login">Sign In Now</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <Message error={error} />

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
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Minimum 6 characters"
            className="rounded-none h-11 pr-10"
            {...register('password', {
              required: 'Please enter a new password.',
              minLength: { value: 6, message: 'Password must be at least 6 characters.' },
            })}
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
          Confirm New Password
        </Label>
        <Input
          id="passwordConfirm"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          className="rounded-none h-11"
          {...register('passwordConfirm', {
            required: 'Please confirm your new password.',
            validate: (value) => value === password.current || 'The passwords do not match.',
          })}
        />
        {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
      </FormItem>

      <Button
        type="submit"
        variant="default"
        disabled={isSubmitting}
        className="w-full rounded-none h-11 uppercase tracking-widest text-xs font-semibold"
      >
        {isSubmitting ? 'Updating Password...' : 'Update Password'}
      </Button>
    </form>
  )
}
