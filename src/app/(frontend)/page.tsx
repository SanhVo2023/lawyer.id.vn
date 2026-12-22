import type { Metadata } from 'next'
import HeroSection from '@/components/home/HeroSection'
import TrustIndicators from '@/components/home/TrustIndicators'
import MeetCounsel from '@/components/home/MeetCounsel'
import HowIHelpSection from '@/components/home/HowIHelpSection'
import PracticeAreasPreview from '@/components/home/PracticeAreasPreview'
import InternationalReach from '@/components/home/InternationalReach'
import OfficeFeature from '@/components/home/OfficeFeature'
import ExperienceHighlights from '@/components/home/ExperienceHighlights'
import TestimonialsSection from '@/components/home/TestimonialsSection'
import InsightsPreview from '@/components/home/InsightsPreview'
import ContactCTA from '@/components/ContactCTA'
import JsonLd from '@/components/JsonLd'
import { publishedInsights } from '@/lib/insights-public'
import {
  generatePageMetadata,
  generatePersonJsonLd,
  generateLegalServiceJsonLd,
  generateFirmJsonLd,
} from '@/lib/metadata'

const SHOW_CLIENT_QUOTES = false

export const metadata: Metadata = generatePageMetadata({
  title: 'Vo Thien Hien — Vietnamese Lawyer for International Clients | Jurion & Partners',
  description:
    'Vo Thien Hien (Vo Thien Hien), Managing Partner of Jurion & Partners since 2018. Vietnamese lawyer with over 20 years of practice representing foreign clients in civil litigation, corporate law, family law, criminal defence, and arbitration. Clients from 20+ countries.',
  path: '/',
})

// Rendered per request: the insight cards link only to published CMS articles.
export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const publishedSlugs = (await publishedInsights()).map((doc) => doc.slug)
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Vo Thien Hien - Vietnamese Lawyer for International Clients',
      alternateName: 'Vo Thien Hien - Lawyer for International Clients',
      url: 'https://lawyer.id.vn',
      inLanguage: 'en',
      publisher: {
        '@type': 'Person',
        name: 'Vo Thien Hien',
        alternateName: 'Vo Thien Hien',
        jobTitle: 'Managing Partner',
        worksFor: generateFirmJsonLd(),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://lawyer.id.vn',
        },
      ],
    },
    generatePersonJsonLd(),
    generateLegalServiceJsonLd(),
  ]

  return (
    <>
      <JsonLd data={jsonLd} />
      <HeroSection />
      <TrustIndicators />
      <MeetCounsel />
      <HowIHelpSection />
      <PracticeAreasPreview />
      <InternationalReach />
      <OfficeFeature />
      <ExperienceHighlights />
      {/* The three July client quotes (James W., Sarah M., Mr Park, "used with
          permission") date from the generated first build and have no client
          source on file, so they are hidden under the owner's
          no-invented-testimonials rule (23/12/2026 audit). Set
          SHOW_CLIENT_QUOTES to true if Mr Hiển confirms they are real. */}
      {SHOW_CLIENT_QUOTES ? <TestimonialsSection /> : null}
      <InsightsPreview publishedSlugs={publishedSlugs} />
      <ContactCTA />
    </>
  )
}
