'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Message } from '@/components/Message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getSafeRedirect, mergeGuestCartAfterLogin } from '@/lib/safe-redirect'
import { useAuth } from '@/providers/Auth'
import { Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import React, { useCallback, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'

type FormData = {
  name: string
  email: string
  password: string
  passwordConfirm: string
}

export const CreateAccountForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const { login } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<null | string>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    formState: { errors },
    handleSubmit,
    register,
    watch,
  } = useForm<FormData>()

  const password = useRef({})
  password.current = watch('password', '')

  const onSubmit = useCallback(
    async (data: FormData) => {
      setError(null)
      setLoading(true)

      try {
        const response = await fetch('/api/users', {
          body: JSON.stringify(data),
          headers: {
            'Content-Type': 'application/json',
          },
          method: 'POST',
        })

        const resData = await response.json().catch(() => null)

        if (!response.ok) {
          setError(
            resData?.errors?.[0]?.message ||
              resData?.message ||
              response.statusText ||
              'There was an error creating the account.',
          )
          setLoading(false)
          return
        }

        const redirect = getSafeRedirect(
          searchParams.get('redirect'),
          `/account?success=${encodeURIComponent('Account created successfully')}`,
        )
        const loggedInUser = await login({ email: data.email, password: data.password })
        await mergeGuestCartAfterLogin(loggedInUser?.id)
        window.location.assign(redirect)
      } catch (err) {
        setError(
          err instanceof Error && err.message
            ? err.message
            : 'There was an error creating your account. Please try again.',
        )
        setLoading(false)
      }
    },
    [login, router, searchParams],
  )

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <Message error={error} />

      <div className="space-y-4">
        <FormItem>
          <Label
            htmlFor="name"
            className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
          >
            Full Name
          </Label>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            className="rounded-none h-11"
            {...register('name', { required: 'Full name is required.' })}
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
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className="rounded-none h-11"
            {...register('email', { required: 'Email is required.' })}
          />
          {errors.email && <FormError message={errors.email.message} />}
        </FormItem>

        <FormItem>
          <Label
            htmlFor="password"
            className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2 block"
          >
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              className="rounded-none h-11 pr-10"
              {...register('password', {
                required: 'Password is required.',
                minLength: { value: 8, message: 'Password must be at least 8 characters.' },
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
            Confirm Password
          </Label>
          <Input
            id="passwordConfirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter password"
            className="rounded-none h-11"
            {...register('passwordConfirm', {
              required: 'Please confirm your password.',
              validate: (value) => value === password.current || 'The passwords do not match.',
            })}
          />
          {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
        </FormItem>
      </div>

      <div className="pt-2 flex flex-col gap-3">
        <Button
          disabled={loading}
          type="submit"
          variant="default"
          className="w-full rounded-none h-11 uppercase tracking-widest text-xs font-semibold"
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </Button>

        <p className="text-center text-xs text-muted-foreground pt-2">
          Already have an account?{' '}
          <Link
            href={`/login${allParams}`}
            className="text-foreground font-medium underline underline-offset-4 hover:text-primary transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </form>
  )
}
