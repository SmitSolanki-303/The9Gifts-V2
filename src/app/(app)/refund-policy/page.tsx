import type { Metadata } from 'next'
import { PolicyLayout } from '@/components/PolicyLayout'
import { getWebsiteSettings } from '@/lib/website-settings'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description: 'Cancellation, replacement, and refund terms for The9Gifts orders.',
}

export default async function RefundPolicyPage() {
  const settings = await getWebsiteSettings()
  return (
    <PolicyLayout
      eyebrow="Legal & Compliance"
      title="Refund & Cancellation Policy"
      lastUpdated="December 2026"
    >
      <h2>1. Order Cancellations</h2>
      <p>
        Standard (non-customized) orders may be cancelled within 12 hours of placement provided they
        have not yet been dispatched. Personalized or logo-printed orders can only be cancelled
        before artwork approval / production begins.
      </p>

      <h2>2. Damaged, Defective, or Incorrect Items</h2>
      <p>
        If your order arrives damaged, defective, or with a printing/engraving error attributable to
        us, please email{' '}
        <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a> within 48 hours of
        delivery with your Order ID and clear unboxing photos. We will arrange a priority replacement
        or full refund.
      </p>

      <h2>3. Custom Merchandise Policy</h2>
      <p>
        Because bespoke gifts are crafted to your specific logo, name, or greeting message, they are
        non-returnable unless damaged in transit or incorrectly produced.
      </p>

      <h2>4. Refund Processing Timeline</h2>
      <p>
        Approved refunds are initiated within 3–5 business days back to the original payment method
        (UPI, Card, or NetBanking) via Razorpay and typically reflect in your account within 5–7
        business days.
      </p>
    </PolicyLayout>
  )
}
