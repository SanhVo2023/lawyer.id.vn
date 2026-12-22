import type { Metadata } from 'next'
import '../globals.css'
import { dmSerifDisplay, sourceSans3, inter, dmSans } from '@/lib/fonts'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { IMAGES } from '@/lib/images'

export const metadata: Metadata = {
  // Preview and other non-production Workers are kept out of search results.
  robots: process.env.APOLO_ENVIRONMENT === 'production' ? undefined : { index: false, follow: false },
  title: {
    default: 'Vo Thien Hien | Vietnamese Lawyer for International Clients',
    template: '%s | Vo Thien Hien - Vietnamese Lawyer for International Clients',
  },
  description:
    'Vo Thien Hien (Vo Thien Hien) — Managing Partner of Jurion & Partners since 2018. Vietnamese lawyer with over 20 years of practice serving foreign clients, expatriates, and international businesses in civil litigation, corporate law, family law, criminal defence, and arbitration.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://lawyer.id.vn'),
  // Jurion & Partners icon set (official file 02), served from public/. The only icon set.
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Vo Thien Hien - Vietnamese Lawyer for International Clients',
    images: [
      {
        // Same July image file, now served by this Worker.
        url: IMAGES.ogDefault.cdn,
        width: 1200,
        height: 630,
        alt: 'Vo Thien Hien — Vietnamese Lawyer for International Clients',
      },
    ],
  },
}

// Google Tag Manager exactly as in the November 2026 release (Mr Hiển's snippet).
const GTM_ID = 'GTM-N6BNVFH3'
const GTM_INLINE = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Tag Manager: the owner's snippet, unchanged. Production only. */}
        {process.env.APOLO_ENVIRONMENT === 'production' ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
            <script dangerouslySetInnerHTML={{ __html: GTM_INLINE }} />
          </>
        ) : null}
      </head>
      <body
        className={`${dmSerifDisplay.variable} ${sourceSans3.variable} ${inter.variable} ${dmSans.variable} antialiased`}
      >
        <Header />
        <main className="min-h-[600px] sm:min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
