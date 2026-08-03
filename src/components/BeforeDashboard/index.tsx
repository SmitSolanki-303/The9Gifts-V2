import React from 'react'
import Link from 'next/link'
import Image from 'next/image'

import './index.scss'

const baseClass = 'before-dashboard'

export const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      {/* Brand Header */}
      <div className={`${baseClass}__brand`}>
        <div className={`${baseClass}__brand-lockup`}>
          <Image
            src="/images/the9gifts-logo.png"
            alt="The9Gifts Logo"
            width={48}
            height={48}
            priority
            style={{
              width: '48px',
              height: '48px',
              objectFit: 'contain',
              borderRadius: '6px',
              marginRight: '12px',
            }}
          />
          <div>
            <h1 className={`${baseClass}__brand-name`}>The9Gifts</h1>
            <p className={`${baseClass}__brand-tagline`}>
              Premium Corporate Gifting & Custom Merchandise
            </p>
          </div>
        </div>
        <div className={`${baseClass}__brand-meta`}>
          <span className={`${baseClass}__env-badge`}>Admin Panel</span>
        </div>
      </div>

      {/* Quick Links Row */}
      <div className={`${baseClass}__quick-links`}>
        <a href="/admin/collections/pages" className={`${baseClass}__quick-card`}>
          <span className={`${baseClass}__quick-icon`}>P</span>
          <span className={`${baseClass}__quick-label`}>Pages</span>
        </a>
        <a href="/admin/globals/header" className={`${baseClass}__quick-card`}>
          <span className={`${baseClass}__quick-icon`}>H</span>
          <span className={`${baseClass}__quick-label`}>Header</span>
        </a>
        <a href="/admin/globals/footer" className={`${baseClass}__quick-card`}>
          <span className={`${baseClass}__quick-icon`}>F</span>
          <span className={`${baseClass}__quick-label`}>Footer</span>
        </a>
        <a href="/admin/collections/media" className={`${baseClass}__quick-card`}>
          <span className={`${baseClass}__quick-icon`}>M</span>
          <span className={`${baseClass}__quick-label`}>Media</span>
        </a>
        <a href="/admin/collections/categories" className={`${baseClass}__quick-card`}>
          <span className={`${baseClass}__quick-icon`}>C</span>
          <span className={`${baseClass}__quick-label`}>Categories</span>
        </a>
        <Link href="/" target="_blank" className={`${baseClass}__quick-card`}>
          <span className={`${baseClass}__quick-icon`}>↗</span>
          <span className={`${baseClass}__quick-label`}>Storefront</span>
        </Link>
      </div>

      {/* Info Banner */}
      <div className={`${baseClass}__info`}>
        <p className={`${baseClass}__info-text`}>
          You&apos;re managing <strong>The9Gifts</strong>. Use the navigation on the left to manage
          collections, globals, and media. Changes saved here reflect on the storefront immediately.
        </p>
      </div>
    </div>
  )
}
