'use client'

import { AuthProvider } from '@/providers/Auth'
import { EcommerceProvider } from '@payloadcms/plugin-ecommerce/client/react'
import { stripeAdapterClient } from '@payloadcms/plugin-ecommerce/payments/stripe'
import React from 'react'

import { SonnerProvider } from '@/providers/Sonner'
import { CartUIProvider } from '@/providers/CartUI'
import { HeaderThemeProvider } from './HeaderTheme'
import { ThemeProvider } from './Theme'
import type { ThemeMode } from './Theme/types'
import { WebsiteSettingsProvider } from './WebsiteSettings'
import type { ResolvedWebsiteSettings } from '@/lib/website-settings'

export const Providers: React.FC<{
  children: React.ReactNode
  themeMode?: ThemeMode
  websiteSettings?: ResolvedWebsiteSettings
}> = ({ children, themeMode = 'light', websiteSettings }) => {
  const resolvedSettings: ResolvedWebsiteSettings = websiteSettings ?? {
    brandName: 'The9Gifts',
    brandTagline: 'Bespoke Brilliance',
    brandDescription:
      'A private atelier of curated gifts — crafted for presence, ceremony, and lasting memory.',
    brandLogoUrl: null,
    brandLogoAlt: 'The9Gifts',
    themeMode,
    contactEmail: 'info@the9gifts.com',
    contactPhone: '',
    whatsappNumber: '',
    businessAddress: 'Mumbai, Maharashtra, India',
    sellerLegalName: 'The9Gifts Private Atelier',
    sellerGstin: '27AABCT0000A1Z5',
    sellerAddress: 'Mumbai, Maharashtra, India',
    sellerHomeState: 'maharashtra',
  }

  return (
    <WebsiteSettingsProvider settings={resolvedSettings}>
      <ThemeProvider themeMode={themeMode}>
        <AuthProvider>
          <HeaderThemeProvider>
            <SonnerProvider />
            <EcommerceProvider
              enableVariants={true}
              currenciesConfig={{
                defaultCurrency: 'INR',
                supportedCurrencies: [
                  {
                    code: 'INR',
                    decimals: 2,
                    label: 'Indian Rupee',
                    symbol: '₹',
                  },
                ],
              }}
              api={{
                cartsFetchQuery: {
                  depth: 2,
                  populate: {
                    products: {
                      slug: true,
                      title: true,
                      gallery: true,
                      inventory: true,
                      priceInINR: true,
                    },
                    variants: {
                      title: true,
                      inventory: true,
                      priceInINR: true,
                      options: true,
                    },
                  },
                },
              }}
              paymentMethods={[
                stripeAdapterClient({
                  publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
                }),
              ]}
            >
              <CartUIProvider>{children}</CartUIProvider>
            </EcommerceProvider>
          </HeaderThemeProvider>
        </AuthProvider>
      </ThemeProvider>
    </WebsiteSettingsProvider>
  )
}
