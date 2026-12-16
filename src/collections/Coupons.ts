import type { CollectionConfig } from 'payload'
import { adminOnly } from '@/access/adminOnly'

export const Coupons: CollectionConfig = {
  slug: 'coupons',
  labels: {
    singular: 'Coupon',
    plural: 'Coupons',
  },
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  admin: {
    useAsTitle: 'code',
    group: 'Store & Orders',
    defaultColumns: ['code', 'discountType', 'discountValue', 'isActive', 'usageCount', 'endDate'],
  },
  fields: [
    {
      name: 'code',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'The coupon promo code entered at checkout (e.g., WELCOME10, LUXURY500). Auto-capitalized.',
      },
      hooks: {
        beforeValidate: [
          ({ value }) => {
            if (typeof value === 'string') {
              return value.trim().toUpperCase()
            }
            return value
          },
        ],
      },
    },
    {
      name: 'description',
      type: 'text',
      admin: {
        description: 'Internal description (e.g., "10% off for first time buyers").',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'discountType',
          type: 'select',
          required: true,
          defaultValue: 'percentage',
          options: [
            { label: 'Percentage (%)', value: 'percentage' },
            { label: 'Fixed Amount (₹ INR)', value: 'fixed_amount' },
            { label: 'Free Shipping', value: 'free_shipping' },
          ],
          admin: {
            width: '50%',
          },
        },
        {
          name: 'discountValue',
          type: 'number',
          defaultValue: 10,
          admin: {
            width: '50%',
            condition: (data) => data?.discountType !== 'free_shipping',
            description: 'Enter percentage number (e.g., 10 for 10%) or fixed INR amount (e.g., 500 for ₹500).',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'minimumOrderValue',
          type: 'number',
          defaultValue: 0,
          admin: {
            width: '50%',
            description: 'Minimum cart subtotal in INR required to apply this coupon (0 for no minimum).',
          },
        },
        {
          name: 'maxDiscountAmount',
          type: 'number',
          admin: {
            width: '50%',
            condition: (data) => data?.discountType === 'percentage',
            description: 'Optional maximum discount cap in INR for percentage discounts (e.g., 1000).',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Schedule & Redemption Limits',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'maxUsageLimit',
              type: 'number',
              admin: {
                width: '50%',
                description: 'Maximum number of times this coupon can be redeemed across all users (leave empty for unlimited).',
              },
            },
            {
              name: 'usageCount',
              type: 'number',
              defaultValue: 0,
              admin: {
                width: '50%',
                readOnly: true,
                description: 'Number of times this coupon has been used.',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'startDate',
              type: 'date',
              admin: {
                width: '50%',
                description: 'Optional starting date from which coupon is valid.',
              },
            },
            {
              name: 'endDate',
              type: 'date',
              admin: {
                width: '50%',
                description: 'Optional expiry date after which coupon cannot be used.',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Toggle to immediately enable or disable this coupon.',
        position: 'sidebar',
      },
    },
  ],
}
