import type { Metadata } from 'next'
import { PolicyLayout } from '@/components/PolicyLayout'

export const metadata: Metadata = {
  title: 'Shipping & Delivery Policy',
  description: 'Dispatch timelines, courier partners, and pan-India delivery terms for The9Gifts.',
}

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Legal & Compliance"
      title="Shipping & Delivery Policy"
      lastUpdated="December 2026"
    >
      <h2>1. Production &amp; Dispatch Timelines</h2>
      <p>
        Non-customized curated items ship within 1–2 business days. Personalized merchandise and
        custom-engraved hampers require 3–5 business days for artwork verification, engraving, and
        quality checks before dispatch.
      </p>

      <h2>2. Shipping Charges</h2>
      <p>
        We offer complimentary insured shipping across India on orders of ₹2,000 or more (after
        applicable discounts). Orders below ₹2,000 carry a flat ₹149 shipping fee.
      </p>

      <h2>3. Delivery &amp; Order Tracking</h2>
      <p>
        Once dispatched via our courier partners (BlueDart, Delhivery, or Shiprocket), you will
        receive an email with your AWB tracking number and live tracking link. Metro deliveries
        typically arrive within 2–4 business days; other pin codes within 4–7 business days.
      </p>

      <h2>4. Multi-Location Corporate Dispatch</h2>
      <p>
        For corporate gifting orders requiring split delivery to individual employee or client
        addresses, please submit a Bulk Quote request so our logistics desk can coordinate
        consolidated dispatch.
      </p>
    </PolicyLayout>
  )
}
