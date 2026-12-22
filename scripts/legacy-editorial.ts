import type { Payload } from 'payload'
import type { Insight, User } from '../src/payload-types'
import snapshot from './legacy-editorial.json'

type Node = { type: string; version: number; [key: string]: unknown }
const inline = (value: string): Node[] => value.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map(part => ({
  type: 'text', version: 1, text: part.startsWith('**') && part.endsWith('**') ? part.slice(2, -2) : part,
  format: part.startsWith('**') && part.endsWith('**') ? 1 : 0, detail: 0, mode: 'normal', style: '',
}))
const block = (type: string, text: string): Node => ({ type, version: 1,
  children: inline(text), direction: null, format: '', indent: 0, ...(type === 'heading' ? { tag: 'h2' } : {}) })
const list = (items: string[], ordered = false): Node => ({ type: 'list', version: 1,
  tag: ordered ? 'ol' : 'ul', listType: ordered ? 'number' : 'bullet', start: 1,
  direction: null, format: '', indent: 0, children: items.map((text, index) => ({
    type: 'listitem', version: 1, value: index + 1, children: inline(text), direction: null, format: '', indent: 0,
  })),
})
export const editorialDocument = (children: Node[]): NonNullable<Insight['content']> => ({
  root: { type: 'root', version: 1, children, direction: null, format: '', indent: 0 },
})
export const editorialParagraphs = (paragraphs: string[]) => editorialDocument(paragraphs.map(text => block('paragraph', text)))

type LegacyArticle = (typeof snapshot.articles)[keyof typeof snapshot.articles]
export function legacyInsightBody(article: LegacyArticle): NonNullable<Insight['content']> {
  const checklist = 'practicalChecklist' in article ? article.practicalChecklist : null
  return editorialDocument([
    ...article.intro.map(text => block('paragraph', text)),
    ...article.sections.flatMap(section => [block('heading', section.heading),
      ...section.body.map(text => block('paragraph', text)),
      ...('pullQuote' in section && section.pullQuote ? [block('quote', section.pullQuote)] : []),
    ]),
    ...(checklist ? [block('heading', checklist.title), list(checklist.items, true)] : []),
    ...(article.keyTakeaways.length ? [block('heading', 'Key takeaways'), list(article.keyTakeaways)] : []),
    ...(article.authorNote ? [block('heading', 'Author note'), block('paragraph', article.authorNote)] : []),
  ])
}

function category(value: string): Insight['category'] {
  if (/investor/i.test(value)) return 'investor'
  if (/expat/i.test(value)) return 'expat'
  if (/law firm/i.test(value)) return 'lawfirm'
  if (/industry/i.test(value)) return 'industry'
  throw new Error('Unmapped legacy category: ' + value)
}

type ImportResult = { collection: 'insights' | 'legal-guides'; slug: string;
  action: 'create-draft' | 'created-draft' | 'skip-existing'; id?: number; unresolvedRelationships?: string[] }

// Default is a read-only plan. Existing CMS records, including drafts, are
// never overwritten. Missing relationships are reported for reconciliation.
export async function importLegacyEditorial(payload: Payload, user: User, apply = false): Promise<ImportResult[]> {
  if (user.role !== 'admin') throw new Error('Legacy editorial import requires an administrator')
  const result: ImportResult[] = []
  const created = new Map<string, number>()
  for (const [slug, article] of Object.entries(snapshot.articles)) {
    const existing = await payload.find({ collection: 'insights', overrideAccess: false, user,
      draft: true, where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    if (existing.docs[0]) { result.push({ collection: 'insights', slug, action: 'skip-existing', id: existing.docs[0].id }); continue }
    if (!apply) { result.push({ collection: 'insights', slug, action: 'create-draft' }); continue }
    const doc = await payload.create({ collection: 'insights', overrideAccess: false, user, data: {
      title: article.title, slug, excerpt: article.excerpt, content: legacyInsightBody(article),
      publishedDate: new Date(article.date).toISOString(), category: category(article.category),
      authorName: 'author' in article && typeof article.author === 'string' ? article.author : snapshot.defaultAuthor,
      readingTime: article.readTime, legacyImageId: article.heroImageId, _status: 'draft',
    } })
    created.set(slug, doc.id)
    result.push({ collection: 'insights', slug, action: 'created-draft', id: doc.id })
  }
  // Only documents created in this invocation receive relationship writes.
  for (const [slug, id] of created) {
    const article = snapshot.articles[slug as keyof typeof snapshot.articles]
    const insights = await payload.find({ collection: 'insights', overrideAccess: false, user,
      where: { slug: { in: article.relatedArticles } }, limit: Math.max(1, article.relatedArticles.length), depth: 0 })
    const practices = await payload.find({ collection: 'practice-areas', overrideAccess: false, user,
      where: { slug: { in: article.relatedPracticeAreas } }, limit: Math.max(1, article.relatedPracticeAreas.length), depth: 0 })
    await payload.update({ collection: 'insights', id, overrideAccess: false, user, data: {
      relatedInsights: insights.docs.map(doc => doc.id), relatedPracticeAreas: practices.docs.map(doc => doc.id), _status: 'draft',
    } })
    const unresolved = [
      ...article.relatedArticles.filter(slug => !insights.docs.some(doc => doc.slug === slug)).map(slug => 'insights/' + slug),
      ...article.relatedPracticeAreas.filter(slug => !practices.docs.some(doc => doc.slug === slug)).map(slug => 'practice-areas/' + slug),
    ]
    const report = result.find(item => item.collection === 'insights' && item.slug === slug)
    if (report && unresolved.length) report.unresolvedRelationships = unresolved
  }
  let order = 0
  for (const [slug, guide] of Object.entries(snapshot.guides)) {
    order++
    const existing = await payload.find({ collection: 'legal-guides', overrideAccess: false, user,
      draft: true, where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    if (existing.docs[0]) { result.push({ collection: 'legal-guides', slug, action: 'skip-existing', id: existing.docs[0].id }); continue }
    if (!apply) { result.push({ collection: 'legal-guides', slug, action: 'create-draft' }); continue }
    const doc = await payload.create({ collection: 'legal-guides', overrideAccess: false, user, data: {
      title: guide.title, slug, excerpt: guide.description, content: editorialParagraphs(guide.content), order, _status: 'draft',
    } })
    result.push({ collection: 'legal-guides', slug, action: 'created-draft', id: doc.id })
  }
  return result
}
