import type { Metadata } from 'next'

import { AuthShell } from '@/components/AuthShell'
import { ResetPasswordForm } from '@/components/forms/ResetPasswordForm'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import React, { Suspense } from 'react'

export default function ResetPasswordPage() {
  return (
    <AuthShell
      eyebrow="Account Security"
      title="Set New Password"
      subtitle="Choose a strong new password for your The9Gifts account."
    >
      <Suspense fallback={<div className="h-40 animate-pulse bg-muted" />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  )
}

export const metadata: Metadata = {
  description: 'Set a new password for your The9Gifts account.',
  openGraph: mergeOpenGraph({
    title: 'Reset Password',
    url: '/reset-password',
  }),
  title: 'Reset Password',
}
