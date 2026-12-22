'use client'
import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import Link from 'next/link'
import Image from 'next/image'
import { Suspense, useState } from 'react'

import { LogoIcon } from '@/components/icons/logo'
import { CMSLink } from '@/components/Link'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import { cn } from '@/utilities/cn'
import { Menu, X, Search, User } from 'lucide-react'
import { SearchModal } from '@/components/SearchModal'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/providers/Auth'
import type { Header } from 'src/payload-types'

type Props = {
  header: Header
  brandName?: string
  brandLogoUrl?: string | null
  brandLogoAlt?: string | null
}

export function HeaderClient({
  header,
  brandName = 'The9Gifts',
  brandLogoUrl,
  brandLogoAlt,
}: Props) {
  const menu = header.navItems || []
  const pathname = usePathname()
  const { user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  // Mirrors CMSLink's href resolution so active detection always matches the rendered URL
  const getNavHref = (link: any): string | null => {
    if (!link) return null
    if (link.type === 'reference' && typeof link.reference?.value === 'object' && link.reference.value?.slug) {
      const prefix = link.reference.relationTo !== 'pages' ? `/${link.reference.relationTo}` : ''
      return `${prefix}/${link.reference.value.slug}`
    }
    return link.url ?? null
  }

  const isNavActive = (link: any): boolean => {
    const href = getNavHref(link)
    if (!href) return false
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(href + '/')
  }

  return (
    <>
      <header className="sticky top-0 w-full z-50 shadow-sm flex flex-col">
        {header.announcementEnabled && header.announcementText && (
          <div className="bg-foreground text-background text-xs py-2 px-4 text-center font-medium tracking-wide">
            {header.announcementLink ? (
              <Link
                href={header.announcementLink}
                className="hover:underline underline-offset-2 transition-all"
              >
                {header.announcementText}
              </Link>
            ) : (
              header.announcementText
            )}
          </div>
        )}
        {/* Main Header */}
        <div className="w-full bg-background/95 backdrop-blur-md border-b border-border transition-all duration-300">
          <div className="container mx-auto px-4 py-3 flex items-center justify-between">
            {/* Left: Mobile Menu Toggle */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setIsOpen(true)}
                className="p-2 -ml-2 text-foreground"
                aria-label="Open menu"
              >
                <Menu size={24} />
              </button>
            </div>

            {/* Left/Center: Logo */}
            <div className="flex justify-center lg:justify-start lg:w-1/4">
              <Link
                className="flex items-center space-x-3 py-1 group"
                href="/"
                aria-label={`${brandName} home`}
              >
                {brandLogoUrl ? (
                  <Image
                    src={brandLogoUrl}
                    alt={brandLogoAlt || brandName}
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-sm object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <LogoIcon className="h-9 w-9 rounded-sm object-contain transition-transform duration-300 group-hover:scale-105" />
                )}
                <span className="font-serif italic text-xl tracking-wide text-foreground">
                  {brandName}
                </span>
              </Link>
            </div>

            {/* Center: Desktop Links */}
            <div className="hidden lg:flex flex-1 justify-center gap-8">
              {menu.map((item, idx) => {
                if (item.type === 'dropdown') {
                  return (
                    <NavigationMenu key={idx}>
                      <NavigationMenuList>
                        <NavigationMenuItem>
                          <NavigationMenuTrigger className="bg-transparent text-sm uppercase tracking-[0.15em] font-medium text-muted-foreground hover:text-primary data-[state=open]:text-primary transition-colors hover:bg-transparent focus:bg-transparent data-[state=open]:bg-transparent data-[active]:bg-transparent h-auto px-0 py-2">
                            {item.label}
                          </NavigationMenuTrigger>
                          <NavigationMenuContent>
                            <div className="min-w-[200px] p-3 bg-background/95 backdrop-blur-md border border-border shadow-tinted-surface flex flex-col gap-1 rounded-none">
                              {item.subLinks?.map((subLink: any, subIdx: number) => (
                                <NavigationMenuLink asChild key={subIdx}>
                                  <CMSLink
                                    {...subLink.link}
                                    size="clear"
                                    className="-mx-2 block w-[calc(100%+1rem)] px-2 py-2.5 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors duration-200 rounded-sm"
                                  />
                                </NavigationMenuLink>
                              ))}
                            </div>
                          </NavigationMenuContent>
                        </NavigationMenuItem>
                      </NavigationMenuList>
                    </NavigationMenu>
                  )
                }

                return (
                  <NavigationMenu key={idx}>
                    <NavigationMenuList>
                      <NavigationMenuItem>
                        <NavigationMenuLink asChild>
                          <CMSLink
                            {...item.link}
                            size="clear"
                            className={cn(
                              'flex items-center text-sm uppercase tracking-[0.15em] font-medium text-muted-foreground hover:text-primary transition-colors py-2',
                              {
                                'text-foreground border-b border-primary': isNavActive(item.link),
                              },
                            )}
                            appearance="nav"
                          />
                        </NavigationMenuLink>
                      </NavigationMenuItem>
                    </NavigationMenuList>
                  </NavigationMenu>
                )
              })}
            </div>

            {/* Right: Search, Account & Cart */}
            <div className="flex justify-end items-center gap-3 lg:w-1/4">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label="Search products"
                title="Search (Ctrl+K)"
              >
                <Search className="w-4 h-4" />
              </button>
              <Link
                href={user ? '/account' : '/login'}
                prefetch={false}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={user ? 'My Account' : 'Sign In'}
                title={user ? 'My Account & Orders' : 'Sign In'}
              >
                <User className="w-4 h-4" />
              </Link>
              <Suspense fallback={<OpenCartButton />}>
                <Cart />
              </Suspense>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      <div
        className={cn(
          'fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile Drawer Panel */}
      <div
        className={cn(
          'fixed top-0 left-0 z-[70] h-full w-[300px] bg-background flex flex-col transition-transform duration-300 ease-in-out lg:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Mobile navigation"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 h-20 border-b border-border shrink-0">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center space-x-3"
            aria-label="The9Gifts home"
          >
            <LogoIcon className="h-8 w-8 rounded-sm object-contain" />
            <span className="font-serif italic text-lg tracking-wide text-foreground">
              The9Gifts
            </span>
          </Link>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Drawer Nav Links */}
        <nav className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-1">
          {menu.map((item, idx) => {
            if (item.type === 'dropdown') {
              return (
                <div key={idx} className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground/60 pt-6 pb-3 border-b border-border">
                    {item.label}
                  </span>
                  <div className="flex flex-col pt-2">
                    {item.subLinks?.map((subLink, subIdx) => (
                      <div key={subIdx} onClick={() => setIsOpen(false)}>
                        <CMSLink
                          {...subLink.link}
                          size="clear"
                          className="block py-3 text-sm font-serif italic text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )
            }

            return (
              <div
                key={idx}
                onClick={() => setIsOpen(false)}
                className="border-b border-border/50 last:border-0"
              >
                <CMSLink
                  {...item.link}
                  size="clear"
                  className={cn(
                    'block py-4 text-base font-serif italic text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200',
                    {
                      'text-foreground': isNavActive(item.link),
                    },
                  )}
                  appearance="nav"
                />
              </div>
            )
          })}
        </nav>

        {/* Drawer Footer */}
        <div className="px-6 py-6 border-t border-border shrink-0">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/50">
            Premium Corporate Gifting
          </p>
        </div>
      </div>

      <SearchModal isOpen={isSearchOpen} setIsOpen={setIsSearchOpen} />
    </>
  )
}
