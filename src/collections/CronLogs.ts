import type { CollectionConfig } from 'payload'
import { adminOnly } from '@/access/adminOnly'

export const CronLogs: CollectionConfig = {
  slug: 'cron-logs',
  labels: {
    singular: 'Cron Log',
    plural: 'Cron Logs',
  },
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: adminOnly,
    update: adminOnly,
  },
  admin: {
    hidden: true,
    useAsTitle: 'executedAt',
    group: 'System',
    defaultColumns: ['executedAt', 'status', 'source', 'durationMs', 'message'],
    description: 'Logs of automated keep-alive cron job executions to keep the Supabase database active.',
  },
  fields: [
    {
      name: 'executedAt',
      type: 'date',
      label: 'Executed At',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      required: true,
      defaultValue: 'success',
      options: [
        { label: 'Success', value: 'success' },
        { label: 'Failed', value: 'failed' },
      ],
    },
    {
      name: 'source',
      type: 'text',
      label: 'Source',
      defaultValue: 'cron',
      admin: {
        description: 'Origin trigger of this cron job (e.g. GitHub Actions, Vercel Cron, manual, curl)',
      },
    },
    {
      name: 'message',
      type: 'text',
      label: 'Message',
    },
    {
      name: 'durationMs',
      type: 'number',
      label: 'Duration (ms)',
      admin: {
        description: 'Time taken to execute database read/write queries in milliseconds',
      },
    },
    {
      name: 'ip',
      type: 'text',
      label: 'Client IP / Caller',
    },
    {
      name: 'metadata',
      type: 'json',
      label: 'Metadata / Details',
      admin: {
        description: 'Additional diagnostic information, headers, or query details',
      },
    },
  ],
}
