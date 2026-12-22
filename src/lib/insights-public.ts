import { cache } from 'react'
import type { Insight, Media } from '@/payload-types'
import { getPayload } from './payload'
import { cmsImage } from './cms-image'
import { FALLBACK_IMAGE } from './fallback-image'
import { IMAGES } from './images'
import { ARTICLE_IMAGES, CATEGORY_IMAGES, type ArticleCategory } from './article-images'

/**
 * Public reads of the CMS insights (Cloudflare D1) for the July 2026 layout.
 *
 * Every read runs WITHOUT an authenticated user and with overrideAccess:false,
 * so the collection's read rule applies: only published articles are returned,
 * and an unpublished (draft) article is simply absent (its page 404s). Port of
 * 15/12/2026: the July site rendered the same twenty articles from source
 * files; the text now comes from the CMS, where the owner edits it.
 */

/** The July category labels, keyed by the CMS category value. */
export const insightCategoryLabels: Record<Insight['category'], string> = {
  investor: 'For Foreign Investors',
  expat: 'For Expats',
  lawfirm: 'For Foreign Law Firms',
  industry: 'Industry-Specific',
}

export type InsightCard = {
  slug: string
  title: string
  category: string
  excerpt: string
  readTime: string
  date: string
}

export function insightCard(doc: Insight): InsightCard {
  return {
    slug: doc.slug,
    title: doc.title,
    category: insightCategoryLabels[doc.category] ?? doc.category,
    excerpt: doc.excerpt ?? '',
    readTime: doc.readingTime ?? '',
    date: doc.publishedDate,
  }
}

/** All published articles, newest first. Empty when the CMS cannot be read. */
export const publishedInsights = cache(async (): Promise<Insight[]> => {
  try {
    const payload = await getPayload()
    const result = await payload.find({
      collection: 'insights', overrideAccess: false, draft: false,
      pagination: false, depth: 0, sort: ['-publishedDate', 'id'],
    })
    return result.docs
  } catch (error) {
    console.error(JSON.stringify({ event: 'insights_unavailable', message: (error as Error)?.message }))
    return []
  }
})

/** Published articles for the given slugs, in the order given (drafts dropped). */
export async function publishedInsightCards(slugs: readonly string[]): Promise<InsightCard[]> {
  const docs = await publishedInsights()
  return slugs.flatMap((slug) => docs.filter((doc) => doc.slug === slug).map(insightCard))
}

/** One published article, or null (draft, deleted or unknown slug). */
export const getPublishedInsight = cache(async (slug: string): Promise<Insight | null> => {
  const payload = await getPayload()
  const result = await payload.find({
    collection: 'insights', overrideAccess: false, draft: false,
    where: { slug: { equals: slug } }, limit: 1, depth: 2,
  })
  return result.docs[0] ?? null
})

/**
 * The article's hero image, in this order (23/12/2026 audit):
 * 1. a picture the editor uploaded for this article in the CMS;
 * 2. the article's own image in /images/articles (src/lib/article-images.ts);
 * 3. the image of the article's category, so a new article still looks finished.
 * The CMS media of the twenty July articles are the two shared July files
 * (article-hero-investor / article-hero-expat, same file names as in
 * /images/legacy); those count as "no picture of its own" and are skipped.
 */
export function insightHeroImage(doc: Insight): { src: string; alt: string; unoptimized?: boolean } {
  const media = doc.featuredImage && typeof doc.featuredImage === 'object' ? (doc.featuredImage as Media) : null
  const isSharedJulyFile =
    !!media?.filename && Object.values(IMAGES).some((image) => image.cdn === '/images/legacy/' + media.filename)
  if (media && !isSharedJulyFile) {
    const uploaded = cmsImage(media)
    if (uploaded) return { src: uploaded.src, alt: uploaded.alt, unoptimized: true }
  }
  const own = ARTICLE_IMAGES[doc.slug]
  if (own) return own
  const byCategory = CATEGORY_IMAGES[doc.category as ArticleCategory]
  if (byCategory) return byCategory
  return { src: FALLBACK_IMAGE, alt: '' }
}
