import type { Metadata } from 'next'
import { IMAGES } from '@/lib/images'
import { IDENTITY, HAS_SECOND_NAME } from '@/data/identity'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://lawyer.id.vn'

interface GeneratePageMetadataParams {
  title: string
  description: string
  path: string
  ogImage?: string | { src: string; alt?: string; width?: number; height?: number }
}

export function generatePageMetadata({
  title,
  description,
  path,
  ogImage,
}: GeneratePageMetadataParams): Metadata {
  const url = `${siteUrl}${path}`
  const finalOgImage = ogImage ?? IMAGES.ogDefault.cdn
  const image = typeof finalOgImage === 'string' ? { url: finalOgImage }
    : { url: finalOgImage.src, alt: finalOgImage.alt,
      ...(finalOgImage.width && finalOgImage.height ? { width: finalOgImage.width, height: finalOgImage.height } : {}) }

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Vo Thien Hien - Vietnamese Lawyer for International Clients',
      locale: 'en_US',
      type: 'website',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image.url],
    },
  }
}

export function generateBreadcrumbJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.url}`,
    })),
  }
}

/** The firm as a LegalService: head office address, the Legal Consultation Center number,
 * the English email and website, the official logo, and the branch as a department. */
export function generateFirmJsonLd() {
  const [headOffice, branch] = IDENTITY.offices
  return {
    '@type': 'LegalService',
    name: IDENTITY.firm,
    url: IDENTITY.firmUrl,
    logo: `${siteUrl}${IDENTITY.firmLogoPath}`,
    address: { '@type': 'PostalAddress', ...headOffice.address },
    telephone: IDENTITY.callCenterSchema,
    email: IDENTITY.email,
    department: [
      {
        '@type': 'LegalService',
        name: branch.name,
        address: { '@type': 'PostalAddress', ...branch.address },
        telephone: '+84 28 3505 9349',
      },
    ],
  }
}

export function generatePersonJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': ['Person', 'Attorney'],
    name: 'Vo Thien Hien',
    // Only when it differs from `name` (July emitted the same name twice).
    ...(HAS_SECOND_NAME ? { alternateName: IDENTITY.vietnameseName } : {}),
    jobTitle: 'Managing Partner',
    worksFor: generateFirmJsonLd(),
    address: {
      '@type': 'PostalAddress',
      ...IDENTITY.offices[0].address,
    },
    telephone: IDENTITY.callCenterSchema,
    email: IDENTITY.email,
    url: siteUrl,
    sameAs: [
      IDENTITY.firmUrl,
      'https://vothienhien.com',
      'https://lawyersinvietnam.com',
    ],
    knowsLanguage: ['en', 'vi'],
  }
}

export function generateLegalServiceJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LegalService',
    name: 'Vo Thien Hien - Vietnamese Lawyer for International Clients',
    url: siteUrl,
    telephone: IDENTITY.callCenterSchema,
    email: IDENTITY.email,
    address: {
      '@type': 'PostalAddress',
      ...IDENTITY.offices[0].address,
    },
    parentOrganization: generateFirmJsonLd(),
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '08:30',
      closes: '18:00',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Vietnam',
    },
    priceRange: '$$',
  }
}
