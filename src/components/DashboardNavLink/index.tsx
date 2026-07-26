'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

export const DashboardNavLink: React.FC = () => {
  const pathname = usePathname()
  const isActive = pathname === '/admin' || pathname === '/admin/'

  return (
    <div className="nav__wrap">
      <Link
        href="/admin"
        className={`nav__link${isActive ? ' nav__link--active' : ''} nav__link--dashboard`}
        prefetch={false}
      >
        <span className="nav__link-label">Dashboard</span>
      </Link>
    </div>
  )
}

export default DashboardNavLink
