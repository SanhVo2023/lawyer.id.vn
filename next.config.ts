import dns from 'node:dns'
import type { NextConfig } from 'next'
import { withPayload } from '@payloadcms/next/withPayload'

// Force IPv4 first — fixes Supabase IPv6-only DNS resolution on some networks
dns.setDefaultResultOrder('ipv4first')

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-ebe397ad6fc946888f5c9aacc3cc48bb.r2.dev',
        // Covers both the curated /lawyer.id.vn/** assets and Payload Media
        // uploads stored at the R2 bucket root (no prefix in s3Storage).
        pathname: '/**',
      },
    ],
  },
}

export default withPayload(nextConfig)
