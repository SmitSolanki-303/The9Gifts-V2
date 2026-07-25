import type { Block } from 'payload'

export const SplitPromoBlock: Block = {
  slug: 'splitPromoBlock',
  interfaceName: 'SplitPromoBlock',
  fields: [
    {
      name: 'promos',
      type: 'array',
      minRows: 2,
      maxRows: 2,
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'subtitle',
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
          name: 'buttonLabel',
          type: 'text',
          defaultValue: 'Discover',
        },
      ],
    },
  ],
}
