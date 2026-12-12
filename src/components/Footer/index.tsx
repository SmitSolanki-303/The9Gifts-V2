import type { Footer } from '@/payload-types'

import { FooterMenu } from '@/components/Footer/menu'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import React, { Suspense } from 'react'
import { LogoIcon } from '@/components/icons/logo'
import { NewsletterForm } from '@/components/Footer/NewsletterForm'

const { COMPANY_NAME, SITE_NAME } = process.env

export async function Footer() {
  const footer: Footer = await getCachedGlobal('footer', 1)()
  const menu = footer.navItems || []
  const currentYear = new Date().getFullYear()
  const copyrightDate = 2023 + (currentYear > 2023 ? `-${currentYear}` : '')
  const skeleton = 'w-full h-6 animate-pulse rounded-[2px] bg-muted'

  const copyrightName = COMPANY_NAME || SITE_NAME || 'The9Gifts'

  return (
    <footer className="w-full mt-auto bg-muted text-sm text-foreground/80">
      <div className="container mx-auto">
        <div className="flex w-full flex-col gap-10 py-14 md:flex-row md:items-start md:justify-between md:gap-12">
          <div className="max-w-xs">
            <Link className="group flex items-center gap-3.5 text-foreground" href="/">
              <LogoIcon className="h-10 w-10 rounded-sm transition-transform duration-300 group-hover:scale-105" />
              <div>
                <p className="font-serif text-lg text-primary">The9Gifts</p>
                <p className="text-[10px] uppercase tracking-atelier text-muted-foreground">
                  Bespoke Brilliance
                </p>
              </div>
            </Link>
            <p className="mt-6 text-sm leading-relaxed text-foreground/70 max-w-[260px]">
              A private atelier of curated gifts — crafted for presence, ceremony, and lasting
              memory.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="flex h-[188px] w-[200px] flex-col gap-2">
                <div className={skeleton} />
                <div className={skeleton} />
                <div className={skeleton} />
              </div>
            }
          >
            <FooterMenu menu={menu} />
          </Suspense>

          <div className="flex flex-col items-start gap-6 md:items-end">
            <NewsletterForm />
            <ThemeSelector />
          </div>
        </div>
      </div>

      <div className="border-t border-border py-8">
        <div className="container mx-auto flex w-full flex-col items-center justify-between gap-4 text-xs md:flex-row md:gap-0">
          <p>
            &copy; {copyrightDate} {copyrightName}
            {copyrightName.length && !copyrightName.endsWith('.') ? '.' : ''} All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              className="text-muted-foreground hover:text-foreground transition-colors"
              href="/privacy-policy"
            >
              Privacy Policy
            </Link>
            <Link
              className="text-muted-foreground hover:text-foreground transition-colors"
              href="/terms-of-service"
            >
              Terms of Service
            </Link>
            <Link
              className="text-muted-foreground hover:text-foreground transition-colors"
              href="/refund-policy"
            >
              Refund Policy
            </Link>
            <Link
              className="text-muted-foreground hover:text-foreground transition-colors"
              href="/shipping-policy"
            >
              Shipping Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
