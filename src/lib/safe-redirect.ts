/**
 * Validates a redirect URL parameter to prevent open-redirect vulnerabilities.
 * Only relative paths starting with a single `/` (not `//` or `/\`) are allowed.
 */
export function getSafeRedirect(rawRedirect: string | null | undefined, fallback = '/account'): string {
  if (!rawRedirect || typeof rawRedirect !== 'string') {
    return fallback
  }

  const trimmed = rawRedirect.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback
  }

  return trimmed
}

/**
 * Merges any guest cart stored in localStorage into the authenticated user's cart
 * and clears stale guest cart secrets so subsequent add-item calls do not 404.
 */
export async function mergeGuestCartAfterLogin(userId?: string | number | null): Promise<void> {
  if (typeof window === 'undefined') return

  try {
    const guestCartId = window.localStorage.getItem('cart')
    const guestSecret = window.localStorage.getItem('cart_secret')

    if (guestCartId && guestSecret && userId) {
      let targetCartId: string | number | undefined

      const existingRes = await fetch(
        `/api/carts?where[customer][equals]=${encodeURIComponent(String(userId))}&where[purchasedAt][exists]=false&sort=-updatedAt&limit=1`,
        { credentials: 'include' },
      )

      if (existingRes.ok) {
        const existingData = await existingRes.json().catch(() => null)
        targetCartId = existingData?.docs?.[0]?.id
      }

      if (!targetCartId) {
        const createRes = await fetch('/api/carts', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: [] }),
        })
        if (createRes.ok) {
          const createData = await createRes.json().catch(() => null)
          targetCartId = createData?.doc?.id
        }
      }

      if (targetCartId && String(targetCartId) !== String(guestCartId)) {
        const mergeRes = await fetch(`/api/carts/${targetCartId}/merge`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sourceCartID: guestCartId,
            sourceSecret: guestSecret,
          }),
        })

        if (mergeRes.ok) {
          window.localStorage.setItem('cart', String(targetCartId))
        }
      }
    }

    window.localStorage.removeItem('cart_secret')
  } catch {
    // Non-fatal: do not block login redirect if cart merge fails
    try {
      window.localStorage.removeItem('cart_secret')
    } catch {
      // ignore storage errors
    }
  }
}
