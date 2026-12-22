'use client'

import clsx from 'clsx'
import { LogOut, MapPin, Package, User } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { ConfirmDialog } from '@/components/ConfirmDialog'

type Props = {
  className?: string
  variant?: 'sidebar' | 'mobile'
}

const NAV_ITEMS = [
  {
    href: '/account',
    label: 'Account Overview',
    icon: User,
    isActive: (pathname: string) => pathname === '/account',
  },
  {
    href: '/orders',
    label: 'My Orders',
    icon: Package,
    isActive: (pathname: string) => pathname === '/orders' || pathname.startsWith('/orders/'),
  },
  {
    href: '/account/addresses',
    label: 'Saved Addresses',
    icon: MapPin,
    isActive: (pathname: string) => pathname === '/account/addresses',
  },
]

export const AccountNav: React.FC<Props> = ({ className, variant = 'sidebar' }) => {
  const pathname = usePathname()
  const router = useRouter()
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleConfirmLogout = () => {
    setIsLoggingOut(true)
    router.push('/logout')
  }

  const logoutModal = (
    <ConfirmDialog
      open={confirmLogoutOpen}
      onOpenChange={setConfirmLogoutOpen}
      title="Sign out of your account?"
      description="You will need to sign in again to access your orders, saved addresses, and GST invoices."
      confirmLabel="Sign Out"
      cancelLabel="Stay Signed In"
      variant="destructive"
      loading={isLoggingOut}
      onConfirm={handleConfirmLogout}
    />
  )

  if (variant === 'mobile') {
    return (
      <>
        <nav
          aria-label="Account navigation"
          className={clsx('flex items-center gap-2 overflow-x-auto pb-2', className)}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = item.isActive(pathname)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'inline-flex items-center gap-2 px-3.5 py-2 text-xs uppercase tracking-widest font-semibold whitespace-nowrap border transition-colors rounded-none',
                  active
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-card text-foreground/80 border-border hover:text-foreground hover:border-foreground/40',
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => setConfirmLogoutOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs uppercase tracking-widest font-semibold whitespace-nowrap border border-border bg-card text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors rounded-none cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </nav>
        {logoutModal}
      </>
    )
  }

  return (
    <>
      <aside className={clsx('border border-border bg-card rounded-none p-4', className)}>
        <div className="py-2 mb-1">
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-muted-foreground">
            Account Menu
          </p>
        </div>

        <nav aria-label="Account navigation">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = item.isActive(pathname)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={clsx(
                      '-mx-2 flex items-center gap-3 px-2 py-2.5 text-sm transition-colors border-l-2 rounded-sm',
                      active
                        ? 'bg-muted text-foreground font-medium border-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border-transparent',
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="my-3 border-t border-border" />

          <button
            type="button"
            onClick={() => setConfirmLogoutOpen(true)}
            className="-mx-2 w-[calc(100%+1rem)] flex items-center gap-3 px-2 py-2.5 text-sm whitespace-nowrap text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-colors border-l-2 border-transparent rounded-sm cursor-pointer text-left"
          >
            <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Sign Out</span>
          </button>
        </nav>
      </aside>
      {logoutModal}
    </>
  )
}
