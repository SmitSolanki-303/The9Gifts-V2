import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { publicAccess } from '@/access/publicAccess'
import { adminOrSelf } from '@/access/adminOrSelf'
import { checkRole } from '@/access/utilities'

import { ensureFirstUserIsAdmin } from './hooks/ensureFirstUserIsAdmin'
import { buildPasswordResetEmail, buildWelcomeEmail, sendEmailSafe } from '@/lib/emails'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: ({ req: { user } }) => checkRole(['admin'], user),
    create: publicAccess,
    delete: adminOnly,
    read: adminOrSelf,
    unlock: adminOnly,
    update: adminOrSelf,
  },
  admin: {
    group: 'Customers & Marketing',
    defaultColumns: ['name', 'email', 'roles'],
    useAsTitle: 'name',
  },
  auth: {
    tokenExpiration: 1209600,
    forgotPassword: {
      generateEmailSubject: () => 'Reset Your Password — The9Gifts',
      generateEmailHTML: ({ token, user }: { token?: string; user?: any } = {}) => {
        const baseUrl = (
          process.env.NEXT_PUBLIC_SERVER_URL ||
          process.env.PAYLOAD_PUBLIC_SERVER_URL ||
          'http://localhost:3000'
        ).replace(/\/+$/, '')
        const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(token || '')}`
        return buildPasswordResetEmail({ resetUrl, name: user?.name }).html
      },
    },
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc }) => {
        // Invalidate all active sessions on other devices whenever password is reset or changed
        if (
          operation === 'update' &&
          data &&
          (data.password || (originalDoc?.hash && data.hash && data.hash !== originalDoc.hash))
        ) {
          data.sessions = []
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation === 'create' && doc?.email && !req.context?.skipWelcomeEmail) {
          const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
          const { subject, html } = buildWelcomeEmail({
            name: doc.name,
            accountUrl: `${baseUrl}/account`,
            resetPasswordUrl: `${baseUrl}/forgot-password`,
          })
          void sendEmailSafe(req.payload, { to: doc.email, subject, html })
        }
        return doc
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Account Info',
          fields: [
            {
              name: 'name',
              type: 'text',
            },
            {
              name: 'roles',
              type: 'select',
              access: {
                create: adminOnlyFieldAccess,
                read: adminOnlyFieldAccess,
                update: adminOnlyFieldAccess,
              },
              defaultValue: ['customer'],
              hasMany: true,
              hooks: {
                beforeChange: [ensureFirstUserIsAdmin],
              },
              options: [
                {
                  label: 'Administrator',
                  value: 'admin',
                },
                {
                  label: 'Customer',
                  value: 'customer',
                },
              ],
            },
          ],
        },
        {
          label: 'Orders & Addresses',
          fields: [
            {
              name: 'orders',
              type: 'join',
              collection: 'orders',
              on: 'customer',
              admin: {
                allowCreate: false,
                defaultColumns: ['id', 'createdAt', 'amount', 'fulfillmentStatus', 'items'],
              },
            },
            {
              name: 'addresses',
              type: 'join',
              collection: 'addresses',
              on: 'customer',
              admin: {
                allowCreate: false,
                defaultColumns: ['id', 'city', 'state', 'postalCode'],
              },
            },
          ],
        },
      ],
    },
    {
      name: 'cart',
      type: 'join',
      collection: 'carts',
      on: 'customer',
      admin: {
        hidden: true,
        allowCreate: false,
        defaultColumns: ['id', 'createdAt', 'total', 'currency', 'items'],
      },
    },
  ],
}
