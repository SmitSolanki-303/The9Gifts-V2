import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Providers } from '@/providers'
import { Inter, Space_Grotesk, Playfair_Display } from 'next/font/google'
import React from 'react'
import { draftMode } from 'next/headers'
import { getWebsiteSettings } from '@/lib/website-settings'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  title: {
    default: 'The9Gifts | Premium Corporate Gifting & Custom Merchandise',
    template: '%s | The9Gifts',
  },
  description:
    'A private atelier of curated gifts — crafted for presence, ceremony, and lasting memory.',
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
    title: 'The9Gifts | Premium Corporate Gifting & Custom Merchandise',
    description:
      'A private atelier of curated gifts — crafted for presence, ceremony, and lasting memory.',
    images: ['/opengraph-image'],
  },
  icons: {
    icon: [{ url: '/images/the9gifts-logo.png', type: 'image/png' }],
    apple: [{ url: '/images/the9gifts-logo.png' }],
  },
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [settings, { isEnabled: isDraft }] = await Promise.all([
    getWebsiteSettings(),
    draftMode(),
  ])
  const initialTheme = settings.themeMode === 'dark' ? 'dark' : 'light'

  return (
    <html
      className={[spaceGrotesk.variable, inter.variable, playfair.variable].filter(Boolean).join(' ')}
      lang="en"
      data-theme={initialTheme}
      suppressHydrationWarning
    >
      <body>
        <Providers themeMode={settings.themeMode} websiteSettings={settings}>
          <AdminBar />
          {isDraft && <LivePreviewListener />}

          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
