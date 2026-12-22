import { cache } from 'react'
import type { LegalGuide } from '@/payload-types'
import { getPayload } from './payload'

/**
 * Public reads of the CMS legal guides (Cloudflare D1) for the July 2026 layout.
 * No authenticated user and overrideAccess:false: published guides only, so an
 * unpublished guide disappears from the list and its page returns 404.
 */
export const publishedGuides = cache(async (): Promise<LegalGuide[]> => {
  try {
    const payload = await getPayload()
    const result = await payload.find({
      collection: 'legal-guides', overrideAccess: false, draft: false,
      pagination: false, depth: 0, sort: ['order', 'id'],
    })
    return result.docs
  } catch (error) {
    console.error(JSON.stringify({ event: 'guides_unavailable', message: (error as Error)?.message }))
    return []
  }
})

export const getPublishedGuide = cache(async (slug: string): Promise<LegalGuide | null> => {
  const payload = await getPayload()
  const result = await payload.find({
    collection: 'legal-guides', overrideAccess: false, draft: false,
    where: { slug: { equals: slug } }, limit: 1, depth: 0,
  })
  return result.docs[0] ?? null
})
