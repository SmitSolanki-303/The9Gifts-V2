import type { Block } from 'payload'

export const ProcessStepsBlock: Block = {
  slug: 'processStepsBlock',
  interfaceName: 'ProcessStepsBlock',
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'How it works',
    },
    {
      name: 'subtitle',
      type: 'text',
    },
    {
      name: 'steps',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'text',
          required: true,
        },
        {
          name: 'icon',
          type: 'select',
          options: [
            { label: 'Gift', value: 'gift' },
            { label: 'Design', value: 'design' },
            { label: 'Check', value: 'check' },
            { label: 'Truck', value: 'truck' },
          ],
        },
      ],
    },
  ],
}
