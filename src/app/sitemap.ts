import type { MetadataRoute } from 'next'
import { practiceAreaSlugs } from '@/data/practice-areas'
import { caseSlugs } from '@/data/experience'
import { publishedInsights } from '@/lib/insights-public'
import { publishedGuides } from '@/lib/guides-public'

// Built per request from the CMS (Cloudflare D1), so it lists exactly the
// published articles and guides; drafts never appear.
export const dynamic = 'force-dynamic'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://lawyer.id.vn'

const staticPages = [
  { path: '/', priority: 1.0, changeFrequency: 'weekly' as const },
  { path: '/about', priority: 0.9, changeFrequency: 'monthly' as const },
  { path: '/practice-areas', priority: 0.9, changeFrequency: 'monthly' as const },
  { path: '/experience', priority: 0.8, changeFrequency: 'monthly' as const },
  { path: '/insights', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/working-with-foreign-clients', priority: 0.8, changeFrequency: 'monthly' as const },
  { path: '/vietnam-legal-system-guide', priority: 0.8, changeFrequency: 'monthly' as const },
  { path: '/faq', priority: 0.7, changeFrequency: 'monthly' as const },
  { path: '/contact', priority: 0.8, changeFrequency: 'yearly' as const },
  { path: '/credentials', priority: 0.7, changeFrequency: 'yearly' as const },
  { path: '/privacy-policy', priority: 0.3, changeFrequency: 'yearly' as const },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const [insights, guides] = await Promise.all([publishedInsights(), publishedGuides()])

  const staticEntries: MetadataRoute.Sitemap = staticPages.map((page) => ({
    url: `${siteUrl}${page.path}`,
    lastModified: now,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }))

  const practiceAreaEntries: MetadataRoute.Sitemap = practiceAreaSlugs.map((slug) => ({
    url: `${siteUrl}/practice-areas/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const experienceEntries: MetadataRoute.Sitemap = caseSlugs.map((slug) => ({
    url: `${siteUrl}/experience/${slug}`,
    lastModified: now,
    changeFrequency: 'yearly' as const,
    priority: 0.7,
  }))

  const insightEntries: MetadataRoute.Sitemap = insights.map((doc) => ({
    url: `${siteUrl}/insights/${encodeURIComponent(doc.slug)}`,
    lastModified: new Date(doc.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const legalGuideEntries: MetadataRoute.Sitemap = guides.map((doc) => ({
    url: `${siteUrl}/vietnam-legal-system-guide/${encodeURIComponent(doc.slug)}`,
    lastModified: new Date(doc.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [
    ...staticEntries,
    ...practiceAreaEntries,
    ...experienceEntries,
    ...insightEntries,
    ...legalGuideEntries,
  ]
}
