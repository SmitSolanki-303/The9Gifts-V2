import type { Block } from 'payload'

export const TimelineBlock: Block = {
  slug: 'timelineBlock',
  interfaceName: 'TimelineBlock',
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Our Journey',
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'The Evolution of The9Gifts',
    },
    {
      name: 'events',
      type: 'array',
      required: true,
      minRows: 2,
      fields: [
        {
          name: 'year',
          type: 'text',
          required: true,
        },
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
      ],
    },
  ],
}
