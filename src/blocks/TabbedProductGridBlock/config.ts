import type { Block } from 'payload'

export const TabbedProductGridBlock: Block = {
  slug: 'tabbedProductGridBlock',
  interfaceName: 'TabbedProductGridBlock',
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'New Arrivals',
    },
    {
      name: 'tabs',
      type: 'array',
      minRows: 1,
      fields: [
        {
          name: 'tabName',
          type: 'text',
          required: true,
        },
        {
          name: 'products',
          type: 'array',
          minRows: 1,
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
            },
            {
              name: 'price',
              type: 'text',
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              required: true,
            },
            {
              name: 'link',
              type: 'text',
              required: true,
              defaultValue: '#',
            },
            {
              name: 'badge',
              type: 'text',
              admin: {
                description: 'e.g., "SALE", "NEW", "-20%"',
              },
            },
          ],
        },
      ],
    },
  ],
}
