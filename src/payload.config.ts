import dns from 'dns'
import path from 'path'
import { fileURLToPath } from 'url'

// Force Node.js to prefer IPv4 — fixes Supabase IPv6-only DNS on some networks
dns.setDefaultResultOrder('ipv4first')
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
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
import { s3Storage } from '@payloadcms/storage-s3'
import sharp from 'sharp'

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
import { Profile } from './globals/Profile'
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.PAYLOAD_SECRET || process.env.PAYLOAD_SECRET === 'default-secret-change-me') {
  throw new Error('PAYLOAD_SECRET env var must be set to a real random 32+ char string')
}
if (!process.env.DATABASE_URI) {
  throw new Error('DATABASE_URI env var must be set (pooled Supabase connection)')
}

// Origins the admin may send authenticated (cookie) requests from. Payload only
// auto-trusts `serverURL` for CSRF, so any domain the admin is opened on MUST be
// listed here or every mutation (save/update/delete) 403s — reads and
// /api/users/me still succeed, which is the tell-tale signature of a CSRF/origin
// block rather than a real auth loss.
//
// Vercel sets VERCEL_URL (this deployment), VERCEL_PROJECT_PRODUCTION_URL (the
// project's production host), and VERCEL_BRANCH_URL at runtime (no protocol), so
// we trust whatever *.vercel.app URL is actually serving the admin — that way
// editing works even before the custom domain / NEXT_PUBLIC_SITE_URL is wired up.
const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
  process.env.VERCEL_BRANCH_URL,
]
  .filter(Boolean)
  .map((host) => `https://${host}`)

const ADMIN_ORIGINS = Array.from(
  new Set(
    [
      'https://lawyer.id.vn',
      'https://www.lawyer.id.vn',
      process.env.NEXT_PUBLIC_SITE_URL,
      'http://localhost:3000',
      ...vercelOrigins,
    ].filter(Boolean) as string[],
  ),
)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  secret: process.env.PAYLOAD_SECRET,
  cors: ADMIN_ORIGINS,
  csrf: ADMIN_ORIGINS,

  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },

  collections: [
    Media,
    Users,
    Pages,
    PracticeAreas,
    Experience,
    Insights,
    FaqPages,
    NationalityGuides,
    LegalGuides,
    Credentials,
    ContactSubmissions,
    Testimonials,
  ],

  globals: [
    SiteSettings,
    Profile,
    Header,
    Footer,
  ],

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

  db: postgresAdapter({
    // `push: true` runs a Drizzle schema introspection ("Pulling schema from
    // database…") on init, which hangs indefinitely against the pooled Supabase
    // connection — the admin panel never loads (also blocks `next dev --webpack`).
    // The schema is already migrated and the project rule is "no DDL outside
    // payload migrate", so auto-push is disabled. Run `npx payload migrate`.
    push: false,
    // Isolation: lawyer.id.vn lives entirely in `lid.*` Postgres schema.
    // PAYLOAD_SETUP_SPEC.md mandated `tablePrefix: 'lid_'`, but tablePrefix is not a real
    // option in @payloadcms/db-postgres v3.81 (no effect, doesn't prefix enums).
    // schemaName is the proper isolation mechanism. PM should update the spec.
    schemaName: 'lid',
    pool: {
      connectionString: process.env.DATABASE_URI,
    },
  }),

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
        `${typeof doc?.title === 'string' ? doc.title : 'Vo Thien Hien'} | International Lawyer in Vietnam`,
      generateDescription: ({ doc }) =>
        typeof doc?.excerpt === 'string' ? doc.excerpt : '',
    }),

    // Store Media uploads in Cloudflare R2 (S3-compatible) instead of the local
    // filesystem — REQUIRED on Vercel, whose serverless FS is read-only (this is
    // why uploads / saving articles-with-images failed). No `prefix` is set, so
    // no new DB column is added (avoids a migration); files land at the bucket
    // root and are served directly from the public R2 URL.
    s3Storage({
      collections: {
        media: {
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename }) => `${process.env.R2_PUBLIC_URL}/${filename}`,
        },
      },
      bucket: process.env.R2_BUCKET_NAME || 'apolowebsite',
      config: {
        region: 'auto',
        endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],

  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  sharp,
})
