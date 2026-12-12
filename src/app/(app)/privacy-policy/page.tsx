import type { Metadata } from 'next'
import { PolicyLayout } from '@/components/PolicyLayout'
import { getWebsiteSettings } from '@/lib/website-settings'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How The9Gifts collects, uses, and protects your personal and corporate gifting data.',
}

export default async function PrivacyPolicyPage() {
  const settings = await getWebsiteSettings()
  return (
    <PolicyLayout eyebrow="Legal & Compliance" title="Privacy Policy" lastUpdated="December 2026">
      <h2>1. Information We Collect</h2>
      <p>
        When you browse The9Gifts, place an order, or request a corporate bulk quote, we collect your
        name, email address, phone number, billing and shipping addresses, optional company/GSTIN
        details, and any artwork or personalization files you upload.
      </p>

      <h2>2. Payment Security</h2>
      <p>
        All online payments are processed securely via PCI-DSS compliant payment gateways (Razorpay /
        Stripe). The9Gifts does not store your full card numbers, CVV, or UPI PINs on our servers.
      </p>

      <h2>3. How We Use Your Information</h2>
      <p>
        We use your information strictly to fulfill custom orders, generate GST-compliant invoices,
        coordinate courier delivery, send order status notifications, and respond to corporate quote
        inquiries.
      </p>

      <h2>4. Artwork &amp; Logo Confidentiality</h2>
      <p>
        Corporate logos, brand guidelines, and custom artwork uploaded for bespoke gifting are used
        exclusively for producing your order and are never shared with third parties outside our
        vetted production and fulfillment partners.
      </p>

      <h2>5. Contact Us</h2>
      <p>
        For privacy inquiries or data deletion requests, contact us at{' '}
        <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>.
      </p>
    </PolicyLayout>
  )
}
