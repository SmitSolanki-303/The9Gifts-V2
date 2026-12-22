'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

type NotificationItem = {
  id: string
  docId?: string | number
  type: 'out_of_stock' | 'low_stock' | 'new_order' | 'new_quote' | 'system'
  title: string
  message?: string
  href: string
  isRead: boolean
  createdAt?: string
  persisted?: boolean
}

const TYPE_STYLES: Record<
  NotificationItem['type'],
  { label: string; bg: string; color: string }
> = {
  out_of_stock: {
    label: 'Out of Stock',
    bg: 'rgba(220, 38, 38, 0.12)',
    color: '#dc2626',
  },
  low_stock: {
    label: 'Low Stock',
    bg: 'rgba(217, 119, 6, 0.14)',
    color: '#d97706',
  },
  new_order: {
    label: 'Order',
    bg: 'rgba(5, 150, 105, 0.12)',
    color: '#059669',
  },
  new_quote: {
    label: 'B2B Quote',
    bg: 'rgba(217, 119, 6, 0.14)',
    color: '#d97706',
  },
  system: {
    label: 'Alert',
    bg: 'var(--theme-elevation-100)',
    color: 'var(--theme-text)',
  },
}

function formatTimeAgo(iso?: string): string {
  if (!iso) return ''
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

const READ_LIVE_ALERTS_KEY = 'the9gifts_admin_read_live_alerts'

function getReadLiveAlerts(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(READ_LIVE_ALERTS_KEY)
    return raw ? (JSON.parse(raw) as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function markLiveAlertsRead(alerts: NotificationItem[]) {
  if (typeof window === 'undefined' || alerts.length === 0) return
  try {
    const current = getReadLiveAlerts()
    for (const item of alerts) {
      if (!item.persisted) {
        current[item.id] = item.createdAt || 'read'
      }
    }
    window.localStorage.setItem(READ_LIVE_ALERTS_KEY, JSON.stringify(current))
  } catch {
    // ignore storage errors
  }
}

export const AdminNotificationBell: React.FC = () => {
  const router = useRouter()
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)

  const applyReadState = useCallback((rawItems: NotificationItem[]): NotificationItem[] => {
    const readLive = getReadLiveAlerts()
    return rawItems.map((item) => {
      if (item.persisted) return item
      const seenVersion = readLive[item.id]
      const isLiveRead = Boolean(seenVersion && seenVersion === (item.createdAt || 'read'))
      return { ...item, isRead: item.isRead || isLiveRead }
    })
  }, [])

  const markAllNotificationsRead = useCallback(async (currentItems: NotificationItem[]) => {
    const hasPersistedUnread = currentItems.some((n) => n.persisted && !n.isRead)
    const liveUnread = currentItems.filter((n) => !n.persisted && !n.isRead)

    if (liveUnread.length > 0) {
      markLiveAlertsRead(liveUnread)
    }

    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })))
    setUnreadCount(0)

    if (hasPersistedUnread) {
      await fetch('/api/admin/notifications', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      }).catch(() => undefined)
    }
  }, [])

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/notifications', {
        credentials: 'include',
        cache: 'no-store',
      })
      if (!res.ok) return
      const data = await res.json()
      const rawItems = Array.isArray(data.items) ? (data.items as NotificationItem[]) : []
      const hydrated = applyReadState(rawItems)
      setItems(hydrated)
      setUnreadCount(hydrated.filter((i) => !i.isRead).length)
    } catch {
      // ignore background fetch failure
    } finally {
      setLoading(false)
    }
  }, [applyReadState])

  useEffect(() => {
    void fetchNotifications()
    const timer = setInterval(() => {
      void fetchNotifications()
    }, 60000)
    return () => clearInterval(timer)
  }, [fetchNotifications])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleItemClick = async (item: NotificationItem) => {
    setOpen(false)
    if (!item.isRead) {
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)))
      setUnreadCount((prev) => Math.max(0, prev - 1))

      if (item.persisted && item.docId) {
        fetch('/api/admin/notifications', {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ docId: item.docId }),
        }).catch(() => undefined)
      } else {
        markLiveAlertsRead([item])
      }
    }
    router.push(item.href || '/admin')
  }

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead(items)
  }

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        type="button"
        onClick={() => {
          const next = !open
          setOpen(next)
          if (next) void fetchNotifications()
        }}
        aria-label="Admin Notifications"
        aria-expanded={open}
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '34px',
          height: '34px',
          borderRadius: '6px',
          border: '1px solid var(--theme-border-color)',
          background: 'var(--theme-elevation-0)',
          color: 'var(--theme-text)',
          cursor: 'pointer',
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>

        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              minWidth: '17px',
              height: '17px',
              padding: '0 4px',
              borderRadius: '999px',
              background: '#dc2626',
              color: '#ffffff',
              fontSize: '10px',
              fontWeight: 700,
              lineHeight: '17px',
              textAlign: 'center',
              border: '2px solid var(--theme-bg)',
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Notifications list"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            width: '360px',
            maxWidth: 'calc(100vw - 24px)',
            maxHeight: 'min(480px, calc(100svh - 80px))',
            display: 'flex',
            flexDirection: 'column',
            background: 'var(--theme-elevation-0)',
            border: '1px solid var(--theme-border-color)',
            borderRadius: '8px',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12)',
            zIndex: 1000,
            overflow: 'hidden',
            fontFamily: 'var(--font-body)',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderBottom: '1px solid var(--theme-border-color)',
              background: 'var(--theme-elevation-50)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--theme-text)' }}>
                Notifications
              </span>
              {unreadCount > 0 && (
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 600,
                    padding: '1px 7px',
                    borderRadius: '999px',
                    background: 'var(--theme-elevation-100)',
                    color: 'var(--theme-text)',
                  }}
                >
                  {unreadCount} new
                </span>
              )}
            </div>

            {items.some((n) => !n.isRead) && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  fontSize: '11.5px',
                  fontWeight: 500,
                  color: 'var(--theme-elevation-500)',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                Mark all as read
              </button>
            )}
          </div>

          {/* List */}
          <div
            style={{
              flex: '1 1 auto',
              minHeight: 0,
              maxHeight: '360px',
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              scrollbarWidth: 'thin',
            }}
          >
            {loading && items.length === 0 ? (
              <div
                style={{
                  padding: '24px 16px',
                  textAlign: 'center',
                  fontSize: '12.5px',
                  color: 'var(--theme-elevation-500)',
                }}
              >
                Loading notifications...
              </div>
            ) : items.length === 0 ? (
              <div
                style={{
                  padding: '24px 16px',
                  textAlign: 'center',
                  fontSize: '12.5px',
                  color: 'var(--theme-elevation-500)',
                }}
              >
                You&apos;re all caught up. No new alerts.
              </div>
            ) : (
              items.map((item) => {
                const badge = TYPE_STYLES[item.type] || TYPE_STYLES.system
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void handleItemClick(item)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      padding: '11px 14px',
                      background: item.isRead
                        ? 'var(--theme-elevation-0)'
                        : 'var(--theme-elevation-50)',
                      border: 'none',
                      borderBottom: '1px solid var(--theme-elevation-100)',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        width: '100%',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 600,
                          padding: '2px 7px',
                          borderRadius: '999px',
                          background: badge.bg,
                          color: badge.color,
                        }}
                      >
                        {badge.label}
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--theme-elevation-500)' }}>
                        {formatTimeAgo(item.createdAt)}
                      </span>
                    </div>

                    <div
                      style={{
                        fontSize: '12.5px',
                        fontWeight: item.isRead ? 500 : 600,
                        color: 'var(--theme-text)',
                        lineHeight: 1.35,
                      }}
                    >
                      {item.title}
                    </div>

                    {item.message && (
                      <div
                        style={{
                          fontSize: '11.5px',
                          color: 'var(--theme-elevation-500)',
                          lineHeight: 1.35,
                        }}
                      >
                        {item.message}
                      </div>
                    )}
                  </button>
                )
              })
            )}
          </div>

          {/* Footer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 14px',
              borderTop: '1px solid var(--theme-border-color)',
              background: 'var(--theme-elevation-50)',
              fontSize: '11.5px',
            }}
          >
            <a
              href="/admin/collections/orders"
              onClick={() => setOpen(false)}
              style={{ color: 'var(--theme-text)', fontWeight: 500, textDecoration: 'none' }}
            >
              View Orders →
            </a>
            <a
              href="/admin/collections/products"
              onClick={() => setOpen(false)}
              style={{ color: 'var(--theme-text)', fontWeight: 500, textDecoration: 'none' }}
            >
              Manage Stock →
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminNotificationBell
