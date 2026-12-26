import { cloudflareCMSEmail } from './lib/cms-email'
import path from 'path'
import { fileURLToPath } from 'url'

import { buildConfig } from 'payload'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { text } from 'drizzle-orm/sqlite-core'
import {
  lexicalEditor,
  HeadingFeature,
  BlockquoteFeature,
  LinkFeature,
  UnorderedListFeature,
  OrderedListFeature,
  BoldFeature,
  ItalicFeature,
  UnderlineFeature,
  StrikethroughFeature,
  InlineCodeFeature,
  HorizontalRuleFeature,
  UploadFeature,
  FixedToolbarFeature,
} from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { r2Storage } from '@payloadcms/storage-r2'
import { getBindings } from './lib/cloudflare'
import { withCollectionRevalidation, withGlobalRevalidation } from './lib/revalidate-hook'

// Collections
import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { Pages } from './collections/Pages'
import { PracticeAreas } from './collections/PracticeAreas'
import { Experience } from './collections/Experience'
import { Insights } from './collections/Insights'
import { FaqPages } from './collections/FaqPages'
import { NationalityGuides } from './collections/NationalityGuides'
import { LegalGuides } from './collections/LegalGuides'
import { Credentials } from './collections/Credentials'
import { ContactSubmissions } from './collections/ContactSubmissions'
import { Testimonials } from './collections/Testimonials'

// Globals
import { SiteSettings } from './globals/SiteSettings'
import { ContactSettings } from './globals/ContactSettings'
import { Profile } from './globals/Profile'
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.PAYLOAD_SECRET || process.env.PAYLOAD_SECRET === 'default-secret-change-me') {
  throw new Error('PAYLOAD_SECRET env var must be set to a real random 32+ char string')
}
const bindings = await getBindings()

const ADMIN_ORIGINS = Array.from(
  new Set(
    [
      'https://lawyer.id.vn',
      'https://www.lawyer.id.vn',
      // The Worker addresses: until the domain moves to Cloudflare the owner
      // signs in at the workers.dev address, and without them every admin save
      // returned 403 (owner report, 10/12/2026).
      'https://apolo-lawyer-id-vn.apololawyers.workers.dev',
      'https://apolo-lawyer-id-vn-preview.apololawyers.workers.dev',
      process.env.NEXT_PUBLIC_SITE_URL,
      'http://localhost:3000',
    ].filter(Boolean) as string[],
  ),
)

export default buildConfig({
  email: cloudflareCMSEmail({ binding: bindings.EMAIL, from: bindings.EMAIL_FROM, name: 'Jurion & Partners International Counsel' }),
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  secret: process.env.PAYLOAD_SECRET,
  // Cloudflare Workers rejects PBKDF2 above 100,000 iterations. Payload 3.93+ supports this natively
  // (hash prefix pbkdf2-sha256-100k-v1:), replacing the node_modules patch used up to 3.91.
  auth: { passwordHashIterations: 100000 },
  cors: ADMIN_ORIGINS,
  csrf: ADMIN_ORIGINS,

  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },

  collections: [
    Users, ContactSubmissions,
    ...[Media, Pages, PracticeAreas, Experience, Insights, FaqPages, NationalityGuides, LegalGuides, Credentials, Testimonials].map(withCollectionRevalidation),
  ],
  globals: [ContactSettings, SiteSettings, Profile, Header, Footer].map(withGlobalRevalidation),

  editor: lexicalEditor({
    features: () => [
      HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
      BlockquoteFeature(),
      LinkFeature({ enabledCollections: ['pages'] }),
      UnorderedListFeature(),
      OrderedListFeature(),
      BoldFeature(),
      ItalicFeature(),
      UnderlineFeature(),
      StrikethroughFeature(),
      InlineCodeFeature(),
      HorizontalRuleFeature(),
      UploadFeature({ collections: { media: { fields: [] } } }),
      FixedToolbarFeature(),
    ],
  }),

  db: sqliteD1Adapter({
    binding: bindings.D1,
    push: false,
    afterSchemaInit: [({ schema, extendTable }) => {
      // Draft validation preserves the deployed required fields. Keep these
      // constraints instead of rebuilding original tables during migration.
      extendTable({ table: schema.tables.insights, columns: {
        title: text('title').notNull(), slug: text('slug').notNull(),
        published_date: text('published_date').notNull(), category: text('category').notNull(),
      } })
      extendTable({ table: schema.tables.insights_tags, columns: { tag: text('tag').notNull() } })
      extendTable({ table: schema.tables.legal_guides, columns: {
        title: text('title').notNull(), slug: text('slug').notNull(),
      } })
      return schema
    }],
  }),
  logger: { options: { enabled: true }, destination: { write: (message: string) => console.log(message.trimEnd()) } },

  plugins: [
    seoPlugin({
      collections: [
        'pages',
        'practice-areas',
        'experience',
        'insights',
        'faq-pages',
        'nationality-guides',
        'legal-guides',
      ],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) =>
        `${typeof doc?.title === 'string' ? doc.title : 'Vo Thien Hien'} | Vietnamese Lawyer for International Clients`,
      generateDescription: ({ doc }) =>
        typeof doc?.excerpt === 'string' ? doc.excerpt : '',
    }),

    // Retain root-level media object keys and Payload access checks.
    r2Storage({ bucket: bindings.R2, collections: { media: true } }),
  ],

  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

})
