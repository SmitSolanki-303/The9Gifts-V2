import type { CollectionConfig } from 'payload'
import { adminOnly } from '@/access/adminOnly'

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: {
    useAsTitle: 'email',
    group: 'Customers & Marketing',
    defaultColumns: ['email', 'status', 'source', 'createdAt'],
  },
  access: {
    read: adminOnly,
    create: adminOnly, // Public subscriptions go through /api/newsletter/subscribe (validated + rate-limited)
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'subscribed',
      options: [
        { label: 'Subscribed', value: 'subscribed' },
        { label: 'Unsubscribed', value: 'unsubscribed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'footer',
      options: [
        { label: 'Footer Newsletter', value: 'footer' },
        { label: 'Checkout', value: 'checkout' },
        { label: 'Admin', value: 'admin' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}
