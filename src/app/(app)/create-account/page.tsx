import type { Metadata } from 'next'

import { AuthShell } from '@/components/AuthShell'
import { RenderParams } from '@/components/RenderParams'
import { CreateAccountForm } from '@/components/forms/CreateAccountForm'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import configPromise from '@payload-config'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

export default async function CreateAccount() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (user) {
    redirect(`/account?warning=${encodeURIComponent('You are already logged in.')}`)
  }

  return (
    <AuthShell
      eyebrow="New Client"
      title="Create Account"
      subtitle="Join our atelier to save gift addresses, track production, and manage corporate orders."
    >
      <RenderParams className="mb-5" />
      <CreateAccountForm />
    </AuthShell>
  )
}

export const metadata: Metadata = {
  description: 'Create a client account with The9Gifts.',
  openGraph: mergeOpenGraph({
    title: 'Create Account',
    url: '/create-account',
  }),
  title: 'Create Account',
}
