import type { CollectionConfig } from 'payload'
import { adminOnly } from '@/access/adminOnly'

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  access: {
    create: adminOnly,
    read: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  admin: {
    hidden: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'isRead', 'createdAt'],
  },
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'system',
      options: [
        { label: 'Out of Stock', value: 'out_of_stock' },
        { label: 'Low Stock', value: 'low_stock' },
        { label: 'New Order', value: 'new_order' },
        { label: 'B2B Quote', value: 'new_quote' },
        { label: 'System', value: 'system' },
      ],
    },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'message',
      type: 'text',
    },
    {
      name: 'href',
      type: 'text',
      required: true,
    },
    {
      name: 'isRead',
      type: 'checkbox',
      defaultValue: false,
      index: true,
    },
  ],
}
