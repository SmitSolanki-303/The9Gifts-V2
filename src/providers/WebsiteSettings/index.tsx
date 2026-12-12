'use client'

import React, { createContext, useContext } from 'react'
import type { ResolvedWebsiteSettings } from '@/lib/website-settings'

const defaultWebsiteSettings: ResolvedWebsiteSettings = {
  brandName: 'The9Gifts',
  brandTagline: 'Bespoke Brilliance',
  brandDescription:
    'A private atelier of curated gifts — crafted for presence, ceremony, and lasting memory.',
  brandLogoUrl: null,
  brandLogoAlt: 'The9Gifts',
  themeMode: 'light',
  contactEmail: 'info@the9gifts.com',
  contactPhone: '',
  whatsappNumber: '',
  businessAddress: 'Mumbai, Maharashtra, India',
  sellerLegalName: 'The9Gifts Private Atelier',
  sellerGstin: '27AABCT0000A1Z5',
  sellerAddress: 'Mumbai, Maharashtra, India',
  sellerHomeState: 'maharashtra',
}

const WebsiteSettingsContext = createContext<ResolvedWebsiteSettings>(defaultWebsiteSettings)

export const WebsiteSettingsProvider: React.FC<{
  settings: ResolvedWebsiteSettings
  children: React.ReactNode
}> = ({ settings, children }) => {
  return (
    <WebsiteSettingsContext.Provider value={settings}>{children}</WebsiteSettingsContext.Provider>
  )
}

export const useWebsiteSettings = (): ResolvedWebsiteSettings => useContext(WebsiteSettingsContext)
