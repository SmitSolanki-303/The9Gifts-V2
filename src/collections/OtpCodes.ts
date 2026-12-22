import type { CollectionConfig } from 'payload'
import { adminOnly } from '@/access/adminOnly'

export const OtpCodes: CollectionConfig = {
  slug: 'otp-codes',
  admin: {
    hidden: true,
  },
  access: {
    read: adminOnly,
    create: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      index: true,
    },
    {
      name: 'purpose',
      type: 'select',
      defaultValue: 'login',
      options: ['login', 'reset_password'],
      index: true,
    },
    {
      name: 'codeHash',
      type: 'text',
      required: true,
    },
    {
      name: 'expiresAt',
      type: 'date',
      required: true,
    },
    {
      name: 'attempts',
      type: 'number',
      defaultValue: 0,
    },
  ],
}
