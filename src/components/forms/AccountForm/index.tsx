'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { User } from '@/payload-types'
import { useAuth } from '@/providers/Auth'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useRouter } from 'next/navigation'
import React, { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

type FormData = {
  email: string
  name: User['name']
  password: string
  passwordConfirm: string
}

export const AccountForm: React.FC = () => {
  const { setUser, user } = useAuth()
  const [changePassword, setChangePassword] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [pendingPasswordData, setPendingPasswordData] = useState<FormData | null>(null)
  const [confirmingPassword, setConfirmingPassword] = useState(false)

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

  const submitUpdate = useCallback(
    async (data: FormData, isPasswordUpdate: boolean) => {
      if (!user) return
      const payloadData = isPasswordUpdate
        ? { password: data.password }
        : { name: data.name, email: data.email }

      const response = await fetch(`/api/users/${user.id}`, {
        body: JSON.stringify(payloadData),
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'PATCH',
      })

      if (response.ok) {
        const json = await response.json()
        setUser(json.doc)
        toast.success(
          isPasswordUpdate ? 'Password updated successfully.' : 'Account details updated.',
        )
        setChangePassword(false)
        reset({
          name: json.doc.name,
          email: json.doc.email,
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
        setPendingPasswordData(data)
        return
      }
      await submitUpdate(data, false)
    },
    [changePassword, submitUpdate],
  )

  const handleConfirmPasswordChange = async () => {
    if (!pendingPasswordData) return
    setConfirmingPassword(true)
    try {
      await submitUpdate(pendingPasswordData, true)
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
                  validate: (value) => value === password.current || 'The passwords do not match.',
                })}
                type={showPassword ? 'text' : 'password'}
              />
              {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
            </FormItem>
          </div>
        </Fragment>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button
          disabled={isLoading || isSubmitting || !isDirty}
          type="submit"
          variant="default"
          className="rounded-none h-10 px-6 uppercase tracking-widest text-xs font-semibold"
        >
          {isLoading || isSubmitting
            ? 'Saving...'
            : changePassword
              ? 'Update Password'
              : 'Save Changes'}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => setChangePassword((prev) => !prev)}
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
