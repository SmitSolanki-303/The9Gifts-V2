import { getCachedGlobal } from '@/utilities/getGlobals'
import { getWebsiteSettings } from '@/lib/website-settings'

import './index.css'
import { HeaderClient } from './index.client'

export async function Header() {
  const [header, settings] = await Promise.all([
    getCachedGlobal('header', 1)(),
    getWebsiteSettings(),
  ])

  return (
    <HeaderClient
      header={header}
      brandName={settings.brandName}
      brandLogoUrl={settings.brandLogoUrl}
      brandLogoAlt={settings.brandLogoAlt}
    />
  )
}
