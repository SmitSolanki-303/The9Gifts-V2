import type { CollectionConfig } from 'payload'
import { adminOnly } from '@/access/adminOnly'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { checkRole } from '@/access/utilities'

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  admin: {
    useAsTitle: 'headline',
    defaultColumns: ['product', 'rating', 'authorName', 'isApproved', 'createdAt'],
    group: 'Store & Orders',
  },
  access: {
    read: ({ req: { user } }) => {
      if (user && checkRole(['admin'], user)) return true
      return { isApproved: { equals: true } }
    },
    create: () => true, // Anyone can submit a review
    update: adminOnly, // Only admin can approve/edit
    delete: adminOnly,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          required: true,
          index: true,
          admin: { width: '70%' },
        },
        {
          name: 'rating',
          type: 'number',
          required: true,
          min: 1,
          max: 5,
          admin: { width: '30%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'authorName',
          type: 'text',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'headline',
          type: 'text',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'comment',
      type: 'textarea',
      required: true,
    },
    {
      name: 'isApproved',
      label: 'Approve & Publish on Storefront',
      type: 'checkbox',
      defaultValue: false,
      access: {
        create: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
      admin: {
        description: 'Only approved reviews will be visible on the storefront.',
        position: 'sidebar',
      },
    },
    {
      name: 'photos',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
    },
  ],
}
