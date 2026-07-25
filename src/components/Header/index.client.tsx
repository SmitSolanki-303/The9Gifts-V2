'use client'
import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import Link from 'next/link'
import React, { Suspense, useState } from 'react'

import type { Header } from 'src/payload-types'
import { LogoIcon } from '@/components/icons/logo'
import { usePathname } from 'next/navigation'
import { cn } from '@/utilities/cn'
import { CMSLink } from '@/components/Link'
import { Menu, X } from 'lucide-react'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'

type Props = {
  header: Header
}

export function HeaderClient({ header }: Props) {
  const menu = header.navItems || []
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 w-full z-50 shadow-sm flex flex-col">
      <div className="bg-foreground text-background text-xs py-2 px-4 text-center font-medium tracking-wide">
        Premium Corporate Gifting & Custom Hampers • Free Shipping over $350
      </div>
      {/* Main Header */}
      <div className="w-full bg-background/95 backdrop-blur-md border-b border-border transition-all duration-300">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          
          {/* Left: Mobile Menu Toggle */}
          <div className="flex items-center lg:hidden">
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 -ml-2 text-foreground"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Left/Center: Logo */}
          <div className="flex justify-center lg:justify-start lg:w-1/4">
            <Link
              className="flex items-center space-x-2 py-1"
              href="/"
              aria-label="The9Gifts home"
            >
              <LogoIcon className="h-8 w-8 rounded-full" />
              <span className="font-serif italic text-xl tracking-wide text-foreground">
                The9Gifts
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
                          <div className="min-w-[200px] p-2 bg-background/95 backdrop-blur-md border border-border shadow-xl flex flex-col gap-1 rounded-none">
                            {item.subLinks?.map((subLink: any, subIdx: number) => (
                              <NavigationMenuLink asChild key={subIdx}>
                                <CMSLink
                                  {...subLink.link}
                                  size="clear"
                                  className="block w-full px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-all duration-300 hover:pl-6"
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
                              'text-foreground border-b border-primary':
                                item.link?.url && item.link.url !== '/'
                                  ? pathname.includes(item.link.url)
                                  : pathname === '/',
                            }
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
          
          {/* Right: Cart & Actions */}
          <div className="flex justify-end items-center gap-4 lg:w-1/4">
            <Suspense fallback={<OpenCartButton />}>
              <Cart />
            </Suspense>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isOpen && (
          <div className="lg:hidden absolute top-20 left-0 w-full bg-background border-b border-border shadow-lg py-4 px-6 flex flex-col gap-6 max-h-[80vh] overflow-y-auto z-50">
            {menu.map((item, idx) => {
              if (item.type === 'dropdown') {
                return (
                  <div key={idx} className="flex flex-col gap-3">
                    <span className="text-lg font-serif italic text-foreground border-b border-border pb-1">
                      {item.label}
                    </span>
                    <div className="flex flex-col gap-3 pl-4 pt-1">
                      {item.subLinks?.map((subLink, subIdx) => (
                        <div key={subIdx} onClick={() => setIsOpen(false)}>
                          <CMSLink
                            {...subLink.link}
                            size="clear"
                            className="text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )
              }

              return (
                <div key={idx} onClick={() => setIsOpen(false)}>
                  <CMSLink
                    {...item.link}
                    size="clear"
                    className={cn(
                      'text-lg font-serif italic text-muted-foreground hover:text-foreground transition-colors',
                      {
                        'text-foreground':
                          item.link?.url && item.link.url !== '/'
                            ? pathname.includes(item.link.url)
                            : pathname === '/',
                      }
                    )}
                    appearance="nav"
                  />
                </div>
              )
            })}
          </div>
        )}
      </div>
    </header>
  )
}
