import type { ReactNode } from 'react'

import { headers as getHeaders } from 'next/headers.js'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { RenderParams } from '@/components/RenderParams'
import { AccountNav } from '@/components/AccountNav'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function RootLayout({ children }: { children: ReactNode }) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  const displayName = user?.name || (user?.email ? user.email.split('@')[0] : '')

  return (
    <div className="bg-background min-h-[70vh]">
      <RenderParams />

      {user && (
        <div className="border-b border-border bg-muted/40">
          <div className="container py-8 md:py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-muted-foreground">
                Client Portal
              </p>
              <h1 className="font-serif italic text-3xl md:text-4xl text-foreground mt-1.5">
                Welcome back, {displayName}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Signed in as <span className="text-foreground font-medium">{user.email}</span>
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-none uppercase tracking-widest text-xs font-semibold self-start sm:self-auto"
            >
              <Link href="/shop">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      )}

      <div className="container py-8 md:py-12">
        {user && <AccountNav variant="mobile" className="md:hidden mb-6" />}

        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
          {user && <AccountNav className="w-64 shrink-0 hidden md:block sticky top-24" />}

          <div className="flex flex-col gap-8 grow w-full min-w-0">{children}</div>
        </div>
      </div>
    </div>
  )
}
