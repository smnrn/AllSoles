import path from 'path'
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { Products } from './collections/Products'
import { Vouchers } from './collections/Vouchers'
import { Orders } from './collections/Orders'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const databaseURL = process.env.DATABASE_URL || 'file:./data/allsoles.db'
const usePostgres = /^postgres(ql)?:\/\//.test(databaseURL)

if (process.env.NODE_ENV === 'production' && !process.env.PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET must be set in production.')
}

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || 'dev-only-insecure-secret-change-me',
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  db: usePostgres
    ? postgresAdapter({
        pool: {
          connectionString: databaseURL,
          max: 10,
          idleTimeoutMillis: 30_000,
          connectionTimeoutMillis: 10_000,
        },
        push: process.env.NODE_ENV !== 'production',
        migrationDir: path.resolve(dirname, 'migrations'),
      })
    : sqliteAdapter({
        client: { url: databaseURL },
        push: process.env.NODE_ENV !== 'production',
        migrationDir: path.resolve(dirname, 'migrations'),
      }),
  editor: lexicalEditor(),
  llmInstructions: false,
  admin: {
    user: Admins.slug,
    theme: 'light',
    constrainWidth: true,
    meta: {
      titleSuffix: ' — ALLSOLES Admin',
    },
    components: {
      actions: ['/components/admin/AdminLogoutButton#AdminLogoutButton'],
      logout: {
        Button: '/components/admin/AdminLogoutButton#AdminLogoutButton',
      },
      graphics: {
        Logo: '/components/admin/AdminBrand#AdminLogo',
        Icon: '/components/admin/AdminBrand#AdminIcon',
      },
    },
    dashboard: {
      widgets: [
        {
          slug: 'store-overview',
          label: 'ALLSOLES Store Workspace',
          Component: '/components/admin/StoreOverview#StoreOverview',
          minWidth: 'full',
          maxWidth: 'full',
        },
      ],
      defaultLayout: [
        { widgetSlug: 'store-overview', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { en: adminLanguage },
  },
  collections: [Admins, Media, Users, Products, Vouchers, Orders],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
