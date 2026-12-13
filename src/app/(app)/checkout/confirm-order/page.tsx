import type { Metadata } from 'next'

import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import React, { Suspense } from 'react'
import { ConfirmOrder } from '@/components/checkout/ConfirmOrder'
import { LoadingSpinner } from '@/components/LoadingSpinner'

export default async function ConfirmOrderPage() {
  return (
    <section className="bg-background py-12">
      <div className="container mx-auto px-4">
        <div className="min-h-[80vh] flex">
          <Suspense fallback={<LoadingSpinner className="w-12 h-6 mx-auto" />}>
            <ConfirmOrder />
          </Suspense>
        </div>
      </div>
    </section>
  )
}

export const metadata: Metadata = {
  description: 'Confirm order.',
  openGraph: mergeOpenGraph({
    title: 'Confirming order',
    url: '/checkout/confirm-order',
  }),
  title: 'Confirming order',
}
