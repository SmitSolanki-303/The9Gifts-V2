import type { Payload } from 'payload'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { BUSINESS_HOME_STATE } from '@/lib/pricing'

export type ThemeMode = 'light' | 'dark' | 'both'

export interface ResolvedWebsiteSettings {
  brandName: string
  brandTagline: string
  brandDescription: string
  brandLogoUrl?: string | null
  brandLogoAlt?: string | null
  themeMode: ThemeMode
  contactEmail: string
  contactPhone: string
  whatsappNumber: string
  businessAddress: string
  sellerLegalName: string
  sellerGstin: string
  sellerAddress: string
  sellerHomeState: string
}

function normalizeSettings(raw: any): ResolvedWebsiteSettings {
  const logoObj = raw?.brandLogo && typeof raw.brandLogo === 'object' ? raw.brandLogo : null

  return {
    brandName: raw?.brandName || process.env.COMPANY_NAME || process.env.SITE_NAME || 'The9Gifts',
    brandTagline: raw?.brandTagline || 'Bespoke Brilliance',
    brandDescription:
      raw?.brandDescription ||
      'A private atelier of curated gifts — crafted for presence, ceremony, and lasting memory.',
    brandLogoUrl: logoObj?.url || null,
    brandLogoAlt: logoObj?.alt || raw?.brandName || 'The9Gifts',
    themeMode:
      raw?.themeMode === 'dark' || raw?.themeMode === 'both' || raw?.themeMode === 'light'
        ? raw.themeMode
        : 'light',
    contactEmail:
      raw?.contactEmail || process.env.SMTP_FROM || process.env.SMTP_USER || 'info@the9gifts.com',
    contactPhone: raw?.contactPhone || '',
    whatsappNumber: raw?.whatsappNumber || '',
    businessAddress: raw?.businessAddress || process.env.SELLER_ADDRESS || 'Mumbai, Maharashtra, India',
    sellerLegalName:
      raw?.sellerLegalName || process.env.SELLER_LEGAL_NAME || 'The9Gifts Private Atelier',
    sellerGstin: raw?.sellerGstin || process.env.SELLER_GSTIN || '27AABCT0000A1Z5',
    sellerAddress: raw?.sellerAddress || process.env.SELLER_ADDRESS || 'Mumbai, Maharashtra, India',
    sellerHomeState: (raw?.sellerHomeState || BUSINESS_HOME_STATE).trim().toLowerCase(),
  }
}

export async function getWebsiteSettings(payload?: Payload): Promise<ResolvedWebsiteSettings> {
  try {
    const raw = payload
      ? await payload.findGlobal({ slug: 'website-settings' as any, depth: 1 })
      : await getCachedGlobal('website-settings' as any, 1)()
    return normalizeSettings(raw)
  } catch {
    return normalizeSettings(null)
  }
}
