import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { link } from '@/fields/link'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
    update: adminOnly,
  },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Single Link', value: 'link' },
            { label: 'Dropdown Menu', value: 'dropdown' },
          ],
          defaultValue: 'link',
          required: true,
        },
        {
          name: 'label',
          type: 'text',
          admin: {
            condition: (_: any, siblingData: any) => siblingData?.type === 'dropdown',
          },
        },
        {
          name: 'subLinks',
          type: 'array',
          admin: {
            condition: (_: any, siblingData: any) => siblingData?.type === 'dropdown',
          },
          fields: [
            link({
              appearances: false,
            }),
          ],
        },
        link({
          appearances: false,
          overrides: {
            admin: {
              condition: (_: any, siblingData: any) => siblingData?.type !== 'dropdown',
            },
          },
        }),
      ],
      maxRows: 6,
    },
  ],
}
