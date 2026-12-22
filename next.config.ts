import type { NextConfig } from 'next'
import { withPayload } from '@payloadcms/next/withPayload'
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

initOpenNextCloudflareForDev({ remoteBindings: false })
const siteOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000')

const nextConfig: NextConfig = {
  serverExternalPackages: ['jose'],
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: siteOrigin.protocol === 'http:' ? 'http' : 'https',
        hostname: siteOrigin.hostname,
        port: siteOrigin.port,
        pathname: '/api/media/file/**',
      },

    ],
  },
  // Generate pages serially against the local D1 rehearsal.
  experimental: {
    cpus: 1,
    staticGenerationMinPagesPerWorker: 1000,
    staticGenerationMaxConcurrency: 1,
    staticGenerationRetryCount: 3,
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
