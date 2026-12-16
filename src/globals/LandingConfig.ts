import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidateGlobal } from './hooks/revalidateGlobal'

export const LandingConfig: GlobalConfig = {
  slug: 'landing-config',
  access: {
    read: () => true,
    update: adminOnly,
  },
  hooks: {
    afterChange: [revalidateGlobal('landing-config')],
  },
  admin: {
    group: 'Website & Content',
    description:
      'Controls the Quick Navigation Categories and Shop By Occasion showcase on the storefront landing page. Full page sections are edited under Pages -> Home.',
  },
  fields: [
    {
      name: 'categories',
      type: 'array',
      label: 'Quick Navigation Categories',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'href',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'occasions',
      type: 'array',
      label: 'Shop By Occasion',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          required: true,
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'href',
          type: 'text',
          required: true,
        },
      ],
    },
  ],
}
