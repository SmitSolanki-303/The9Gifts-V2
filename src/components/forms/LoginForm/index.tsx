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
  email: string
  password: string
}

export const LoginForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const redirect = useRef(searchParams.get('redirect'))
  const { login } = useAuth()
  const router = useRouter()
  const [error, setError] = useState<null | string>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<FormData>()

  const onSubmit = useCallback(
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
    [login, router],
  )

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <Message error={error} />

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
    </form>
  )
}
