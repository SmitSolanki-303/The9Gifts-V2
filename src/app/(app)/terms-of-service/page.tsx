import type { Metadata } from 'next'
import { PolicyLayout } from '@/components/PolicyLayout'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms and conditions governing purchases and corporate orders on The9Gifts.',
}

export default function TermsOfServicePage() {
  return (
    <PolicyLayout eyebrow="Legal & Compliance" title="Terms of Service" lastUpdated="December 2026">
      <h2>1. Acceptance of Terms</h2>
      <p>
        By accessing or purchasing from The9Gifts, you agree to be bound by these Terms of Service,
        our Privacy Policy, Shipping Policy, and Refund &amp; Cancellation Policy.
      </p>

      <h2>2. Custom &amp; Bespoke Merchandise</h2>
      <p>
        Custom-engraved, monogrammed, or logo-printed items are produced based on the text, fonts,
        placements, and artwork files submitted at checkout. Please review all spelling and artwork
        resolutions carefully before completing payment.
      </p>

      <h2>3. Pricing, Bulk Tiers &amp; GST</h2>
      <p>
        All prices are listed in Indian Rupees (INR). Applicable Goods and Services Tax (18% GST —
        CGST/SGST or IGST based on delivery state) is calculated transparently at checkout and
        itemized on your downloadable GST Tax Invoice.
      </p>

      <h2>4. Corporate Bulk Orders</h2>
      <p>
        Bulk orders exceeding 100 units or requiring custom packaging are governed by the approved
        Proforma Invoice and production timeline shared by our Corporate Concierge team.
      </p>

      <h2>5. Governing Law</h2>
      <p>
        These terms are governed by the laws of India, with exclusive jurisdiction in Mumbai,
        Maharashtra.
      </p>
    </PolicyLayout>
  )
}
