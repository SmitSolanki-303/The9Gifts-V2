import type { Metadata } from 'next'

import { AuthShell } from '@/components/AuthShell'
import { RenderParams } from '@/components/RenderParams'
import { LoginForm } from '@/components/forms/LoginForm'
import configPromise from '@payload-config'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

export default async function Login() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (user) {
    redirect(`/account?warning=${encodeURIComponent('You are already logged in.')}`)
  }

  return (
    <AuthShell
      eyebrow="Welcome Back"
      title="Sign In"
      subtitle="Access your orders, GST invoices, and saved delivery addresses."
    >
      <RenderParams className="mb-5" />
      <LoginForm />
    </AuthShell>
  )
}

export const metadata: Metadata = {
  description: 'Sign in or create an account with The9Gifts.',
  openGraph: {
    title: 'Sign In',
    url: '/login',
  },
  title: 'Sign In',
}
