'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Message } from '@/components/Message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Check } from 'lucide-react'
import Link from 'next/link'
import React, { Fragment, useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'

type FormData = {
  email: string
}

export const ForgotPasswordForm: React.FC = () => {
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<FormData>()

  const onSubmit = useCallback(async (data: FormData) => {
    setError('')
    try {
      const response = await fetch('/api/users/forgot-password', {
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
      })

      if (response.ok) {
        setSuccess(true)
        setError('')
      } else {
        setError(
          'There was a problem while attempting to send you a password reset email. Please try again.',
        )
      }
    } catch {
      setError('Network error while sending password reset email. Please try again.')
    }
  }, [])

  return (
    <Fragment>
      {!success && (
        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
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
              placeholder="you@company.com"
              className="rounded-none h-11"
              {...register('email', { required: 'Please provide your email.' })}
            />
            {errors.email && <FormError message={errors.email.message} />}
          </FormItem>

          <div className="flex flex-col gap-3">
            <Button
              type="submit"
              variant="default"
              disabled={isSubmitting}
              className="w-full rounded-none h-11 uppercase tracking-widest text-xs font-semibold"
            >
              {isSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}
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
        <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-none space-y-3">
          <div className="flex items-center gap-2.5 text-emerald-700">
            <Check className="w-5 h-5" />
            <h2 className="font-serif italic text-xl text-foreground">Reset Link Sent</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Check your inbox for an email with a link to securely reset your password.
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
