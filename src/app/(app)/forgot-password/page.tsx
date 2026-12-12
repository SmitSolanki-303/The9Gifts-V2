import type { Metadata } from 'next'

import { AuthShell } from '@/components/AuthShell'
import { ForgotPasswordForm } from '@/components/forms/ForgotPasswordForm'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import React from 'react'

export default async function ForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="Account Recovery"
      title="Reset Password"
      subtitle="Enter your registered email address and we will send you a secure password reset link."
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}

export const metadata: Metadata = {
  description: 'Enter your email address to recover your password.',
  openGraph: mergeOpenGraph({
    title: 'Reset Password',
    url: '/forgot-password',
  }),
  title: 'Reset Password',
}
