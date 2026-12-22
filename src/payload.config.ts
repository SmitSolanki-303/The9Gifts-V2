import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import {
  BoldFeature,
  EXPERIMENTAL_TableFeature,
  IndentFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  UnderlineFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories } from '@/collections/Categories'
import { Coupons } from '@/collections/Coupons'
import { CronLogs } from '@/collections/CronLogs'
import { Media } from '@/collections/Media'
import { Notifications } from '@/collections/Notifications'
import { Occasions } from '@/collections/Occasions'
import { OtpCodes } from '@/collections/OtpCodes'
import { Pages } from '@/collections/Pages'
import { Quotes } from '@/collections/Quotes'
import { Reviews } from '@/collections/Reviews'
import { Subscribers } from '@/collections/Subscribers'
import { Users } from '@/collections/Users'
import { Footer } from '@/globals/Footer'
import { Header } from '@/globals/Header'
import { LandingConfig } from '@/globals/LandingConfig'
import { WebsiteSettings } from '@/globals/WebsiteSettings'
import { plugins } from './plugins'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const configuredServerURL = (
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.PAYLOAD_PUBLIC_SERVER_URL ||
  'http://localhost:3000'
).replace(/\/+$/, '')

const allowedOrigins = Array.from(
  new Set([
    configuredServerURL,
    'https://www.the9gifts.com',
    'https://the9gifts.com',
    'https://staging.the9gifts.com',
    ...(process.env.NODE_ENV !== 'production'
      ? ['http://localhost:3000', 'http://127.0.0.1:3000']
      : []),
  ]),
)

export default buildConfig({
  serverURL: configuredServerURL,
  cors: allowedOrigins,
  csrf: allowedOrigins,
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below and the import `BeforeLogin` statement on line 15.
      beforeLogin: ['@/components/BeforeLogin#BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below and the import `BeforeDashboard` statement on line 15.
      beforeDashboard: ['@/components/BeforeDashboard#BeforeDashboard'],
      // Dashboard link in the sidebar nav
      beforeNavLinks: ['@/components/DashboardNavLink#DashboardNavLink'],
      actions: [
        '@/components/AdminRefreshButton#AdminRefreshButton',
        '@/components/AdminNotificationBell#AdminNotificationBell',
      ],
      graphics: {
        Logo: '@/components/Logo/Logo#Logo',
        Icon: '@/components/icons/logo#LogoIcon',
      },
    },
    user: Users.slug,
  },
  collections: [
    Users,
    Pages,
    Categories,
    Media,
    CronLogs,
    Coupons,
    Quotes,
    Occasions,
    OtpCodes,
    Reviews,
    Subscribers,
    Notifications,
  ],
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || process.env.DATABASE_URL || '',
      max: 15,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 30000,
    },
    push: process.env.PAYLOAD_DB_PUSH === 'true',
  }),
  editor: lexicalEditor({
    features: () => {
      return [
        UnderlineFeature(),
        BoldFeature(),
        ItalicFeature(),
        OrderedListFeature(),
        UnorderedListFeature(),
        LinkFeature({
          enabledCollections: ['pages'],
          fields: ({ defaultFields }) => {
            const defaultFieldsWithoutUrl = defaultFields.filter((field) => {
              if ('name' in field && field.name === 'url') return false
              return true
            })

            return [
              ...defaultFieldsWithoutUrl,
              {
                name: 'url',
                type: 'text',
                admin: {
                  condition: ({ linkType }) => linkType !== 'internal',
                },
                label: ({ t }) => t('fields:enterURL'),
                required: true,
              },
            ]
          },
        }),
        IndentFeature(),
        EXPERIMENTAL_TableFeature(),
      ]
    },
  }),
  ...(process.env.SMTP_HOST && process.env.SMTP_USER
    ? {
        email: nodemailerAdapter({
          defaultFromAddress:
            process.env.SMTP_FROM || process.env.SMTP_USER || 'info@the9gifts.com',
          defaultFromName: 'The9Gifts',
          transportOptions: {
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: Number(process.env.SMTP_PORT) === 465,
            auth: {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS,
            },
          },
        }),
      }
    : {}),

  endpoints: [],
  globals: [Header, Footer, LandingConfig, WebsiteSettings],
  plugins,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  sharp,
})
