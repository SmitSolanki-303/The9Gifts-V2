import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { link } from '@/fields/link'
import { revalidateGlobal } from './hooks/revalidateGlobal'

export const Header: GlobalConfig = {
  slug: 'header',
  admin: {
    group: 'Website & Content',
  },
  access: {
    read: () => true,
    update: adminOnly,
  },
  hooks: {
    afterChange: [revalidateGlobal('header')],
  },
  fields: [
    {
      name: 'announcementEnabled',
      type: 'checkbox',
      label: 'Show Announcement Bar',
      defaultValue: false,
    },
    {
      name: 'announcementText',
      type: 'text',
      label: 'Announcement Text',
      admin: {
        description: 'The message displayed in the top announcement bar.',
        condition: (data: any) => Boolean(data?.announcementEnabled),
      },
    },
    {
      name: 'announcementLink',
      type: 'text',
      label: 'Announcement Link (optional)',
      admin: {
        description: 'Makes the announcement bar clickable. E.g. /shop or /offers',
        condition: (data: any) => Boolean(data?.announcementEnabled),
      },
    },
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
