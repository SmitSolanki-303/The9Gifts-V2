import type { Block } from 'payload'

export const StatsBlock: Block = {
  slug: 'statsBlock',
  interfaceName: 'StatsBlock',
  labels: {
    singular: 'Stats Block',
    plural: 'Stats Blocks',
  },
  fields: [
    {
      name: 'stats',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 3,
      admin: {
        description: 'Note: Add only up to 3 stats items (e.g. "10k+", "500+", "100%") for clean 3-column visual alignment.',
      },
      labels: {
        singular: 'Stat',
        plural: 'Stats',
      },
      fields: [
        {
          name: 'value',
          type: 'text',
          required: true,
          admin: {
            placeholder: 'e.g. 10k+ or 99.8%',
          },
        },
        {
          name: 'label',
          type: 'text',
          required: true,
          admin: {
            placeholder: 'e.g. Happy Clients',
          },
        },
      ],
    },
  ],
}
