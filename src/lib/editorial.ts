import { cache } from 'react'
import type { Payload, Where } from 'payload'
import type { Insight, LegalGuide } from '../payload-types'
import { getPayload } from './payload'

export const insightCategories = {
  investor: 'For foreign investors', expat: 'For expats & individuals',
  lawfirm: 'For foreign law firms', industry: 'Industry insights',
} as const
export type InsightCategory = keyof typeof insightCategories
export const editorialPageSize = 12
export function parseEditorialPage(value: unknown) {
  return typeof value === 'string' && /^[1-9]\d{0,6}$/.test(value) ? Number(value) : 1
}

// These public reads intentionally do not receive an authenticated request.
// React cache deduplicates within a render, not across visitor requests.
export const getPublicInsight = cache(async (slug: string) => {
  const payload = await getPayload()
  const result = await payload.find({ collection: 'insights', overrideAccess: false,
    draft: false, where: { slug: { equals: slug } }, limit: 1, depth: 2 })
  return result.docs[0] || null
})
export const getPublicGuide = cache(async (slug: string) => {
  const payload = await getPayload()
  const result = await payload.find({ collection: 'legal-guides', overrideAccess: false,
    draft: false, where: { slug: { equals: slug } }, limit: 1, depth: 1 })
  return result.docs[0] || null
})

export async function publicInsightPage(payload: Payload, requestedPage = 1, category?: InsightCategory) {
  const where: Where | undefined = category ? { category: { equals: category } } : undefined
  // Count separately: the D1 adapter can report zero totals on an empty offset.
  const count = await payload.count({ collection: 'insights', overrideAccess: false, where })
  const totalPages = Math.max(1, Math.ceil(count.totalDocs / editorialPageSize))
  const page = Math.min(Math.max(1, requestedPage), totalPages)
  const result = await payload.find({ collection: 'insights', overrideAccess: false, draft: false,
    where, page, limit: editorialPageSize, sort: ['-publishedDate', 'id'], depth: 1 })
  return { ...result, page, totalDocs: count.totalDocs, totalPages }
}

export async function publicGuidePage(payload: Payload, requestedPage = 1) {
  const count = await payload.count({ collection: 'legal-guides', overrideAccess: false })
  const totalPages = Math.max(1, Math.ceil(count.totalDocs / editorialPageSize))
  const page = Math.min(Math.max(1, requestedPage), totalPages)
  const result = await payload.find({ collection: 'legal-guides', overrideAccess: false, draft: false,
    page, limit: editorialPageSize, sort: ['order', 'id'], depth: 1 })
  return { ...result, page, totalDocs: count.totalDocs, totalPages }
}

export async function publicInsightsBySlug(slugs: string[]) {
  if (!slugs.length) return []
  const payload = await getPayload()
  const result = await payload.find({ collection: 'insights', overrideAccess: false, draft: false,
    where: { slug: { in: slugs } }, limit: slugs.length, depth: 0 })
  return slugs.flatMap(slug => result.docs.filter(doc => doc.slug === slug))
}

export function publishedInsightRelations(items: Insight['relatedInsights']) {
  return (items || []).filter((item): item is Insight => typeof item === 'object' && item !== null && item._status === 'published')
}
export function publishedGuideRelations(items: LegalGuide['relatedGuides']) {
  return (items || []).filter((item): item is LegalGuide => typeof item === 'object' && item !== null && item._status === 'published')
}

export async function publicEditorialSitemap(payload: Payload) {
  const items: { collection: 'insights' | 'legal-guides'; slug: string; updatedAt: string }[] = []
  for (const collection of ['insights', 'legal-guides'] as const) {
    let page = 1
    while (true) {
      const result = await payload.find({ collection, overrideAccess: false, draft: false,
        page, limit: 500, depth: 0, sort: 'id', select: { slug: true, updatedAt: true } })
      items.push(...result.docs.map(doc => ({ collection, slug: doc.slug, updatedAt: doc.updatedAt })))
      if (!result.hasNextPage) break
      page++
    }
  }
  return items
}
