// Release step for a restored database. Run with Payload's CLI against a
// deliberately selected local state (APOLO_LOCAL_STATE) before loading it into D1.
// Restores the text that was public on the previous host to the matching CMS
// records, fills their related links and publishes them. Records are matched by
// slug; nothing is created or deleted. Default is a read-only plan.
import snapshot from './legacy-editorial.json'
import { editorialParagraphs, legacyInsightBody } from './legacy-editorial.js'

if (process.argv.slice(2).some(arg => arg !== '--apply')) throw new Error('Usage: payload run scripts/publish-legacy-editorial.mts [-- --apply]')
const apply = process.argv.includes('--apply')
const { getPayload } = await import('payload')
const { default: config } = await import('../src/payload.config.js')
const { disposeBindings } = await import('../src/lib/cloudflare.js')
try {
  const payload = await getPayload({ config })
  const report: Record<string, unknown>[] = []
  const bySlug = async (collection: 'insights' | 'legal-guides' | 'practice-areas', slugs: string[]) => slugs.length
    ? (await payload.find({ collection, draft: true, overrideAccess: true, depth: 0, limit: slugs.length, where: { slug: { in: slugs } } })).docs
    : []
  for (const [slug, article] of Object.entries(snapshot.articles)) {
    const doc = (await payload.find({ collection: 'insights', draft: true, overrideAccess: true, depth: 0, limit: 1, where: { slug: { equals: slug } } })).docs[0]
    if (!doc) { report.push({ collection: 'insights', slug, action: 'missing' }); continue }
    const related = await bySlug('insights', article.relatedArticles)
    const practices = await bySlug('practice-areas', article.relatedPracticeAreas)
    const unresolved = [
      ...article.relatedArticles.filter(item => !related.some(found => found.slug === item)).map(item => 'insights/' + item),
      ...article.relatedPracticeAreas.filter(item => !practices.some(found => found.slug === item)).map(item => 'practice-areas/' + item),
    ]
    if (apply) await payload.update({ collection: 'insights', id: doc.id, overrideAccess: true, data: {
      content: legacyInsightBody(article),
      authorName: doc.authorName || ('author' in article && typeof article.author === 'string' ? article.author : snapshot.defaultAuthor),
      readingTime: doc.readingTime || article.readTime,
      relatedInsights: related.map(item => item.id), relatedPracticeAreas: practices.map(item => item.id), _status: 'published',
    } })
    report.push({ collection: 'insights', slug, id: doc.id, action: apply ? 'published' : 'publish', ...(unresolved.length ? { unresolved } : {}) })
  }
  for (const [slug, guide] of Object.entries(snapshot.guides)) {
    const [doc] = await bySlug('legal-guides', [slug])
    if (!doc) { report.push({ collection: 'legal-guides', slug, action: 'missing' }); continue }
    if (apply) await payload.update({ collection: 'legal-guides', id: doc.id, overrideAccess: true,
      data: { content: editorialParagraphs(guide.content), _status: 'published' } })
    report.push({ collection: 'legal-guides', slug, id: doc.id, action: apply ? 'published' : 'publish' })
  }
  console.log(JSON.stringify(report))
} finally { await disposeBindings() }
