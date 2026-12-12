import type { Metadata } from 'next'

import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import React, { Fragment } from 'react'

import { CheckoutPage } from '@/components/checkout/CheckoutPage'

export default function Checkout() {
  return (
    <section className="bg-background">
      <div className="container mx-auto px-4">
        <div className="min-h-[90vh] flex">
          <h1 className="sr-only">Checkout</h1>

          <CheckoutPage />
        </div>
      </div>
    </section>
  )
}

export const metadata: Metadata = {
  description: 'Checkout.',
  openGraph: mergeOpenGraph({
    title: 'Checkout',
    url: '/checkout',
  }),
  title: 'Checkout',
}
