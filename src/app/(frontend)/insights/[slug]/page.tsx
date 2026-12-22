import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import ContactCTA from '@/components/ContactCTA'
import ArticleHero from '@/components/insights/ArticleHero'
import TableOfContents from '@/components/insights/TableOfContents'
import PullQuote from '@/components/insights/PullQuote'
import KeyTakeaways from '@/components/insights/KeyTakeaways'
import LexicalInline from '@/components/insights/LexicalInline'
import { generatePageMetadata, generateBreadcrumbJsonLd, generateFirmJsonLd } from '@/lib/metadata'
import { practiceAreasData } from '@/data/practice-areas'
import { articlesData } from '@/data/insights'
import {
  getPublishedInsight,
  insightCategoryLabels,
  insightHeroImage,
  publishedInsightCards,
} from '@/lib/insights-public'
import { parseArticleBody, type BodyBlock } from '@/lib/insight-body'
import type { Insight, PracticeArea } from '@/payload-types'

// Read from the CMS on every request: only published articles render; a draft,
// a withdrawn or an unknown slug returns a real 404.
export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const a = await getPublishedInsight(slug)
  if (!a) notFound()
  return generatePageMetadata({
    title: a.meta?.title || a.title,
    description: a.meta?.description || a.excerpt || a.title,
    path: `/insights/${slug}`,
  })
}

const paragraphClass = 'text-lg text-text-secondary leading-relaxed'

function Block({ block }: { block: BodyBlock }) {
  switch (block.kind) {
    case 'quote':
      return <PullQuote><LexicalInline nodes={block.nodes} /></PullQuote>
    case 'subheading':
      return <h3 className="text-xl font-semibold text-primary leading-snug"><LexicalInline nodes={block.nodes} /></h3>
    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul'
      return (
        <ListTag className={`${block.ordered ? 'list-decimal' : 'list-disc'} pl-6 space-y-2 ${paragraphClass}`}>
          {block.items.map((item, i) => <li key={i}><LexicalInline nodes={item} /></li>)}
        </ListTag>
      )
    }
    default:
      return <p className={paragraphClass}><LexicalInline nodes={block.nodes} /></p>
  }
}

/** Related articles chosen in the CMS (published only), else the July list (published only). */
async function relatedArticles(a: Insight) {
  const chosen = (a.relatedInsights ?? [])
    .map((item) => (typeof item === 'object' && item ? item.slug : null))
    .filter((slug): slug is string => Boolean(slug))
  const slugs = chosen.length ? chosen : (articlesData[a.slug]?.relatedArticles ?? [])
  return publishedInsightCards(slugs.filter((slug) => slug !== a.slug))
}

function relatedAreas(a: Insight) {
  const chosen = (a.relatedPracticeAreas ?? [])
    .map((item) => (typeof item === 'object' && item ? (item as PracticeArea).slug : null))
    .filter((slug): slug is string => Boolean(slug))
  const slugs = chosen.length ? chosen : (articlesData[a.slug]?.relatedPracticeAreas ?? [])
  return slugs
    .map((s) => ({ slug: s, title: practiceAreasData[s]?.title }))
    .filter((x) => x.title)
}

export default async function InsightDetailPage({ params }: Props) {
  const { slug } = await params
  const a = await getPublishedInsight(slug)
  if (!a) notFound()

  const body = parseArticleBody(a.content)
  const category = insightCategoryLabels[a.category] ?? a.category
  const relatedArticleEntries = await relatedArticles(a)
  const relatedAreaEntries = relatedAreas(a)
  const author = a.authorName?.trim() || null
  const isHenry = author === 'Vo Thien Hien'

  const jsonLd = [
    generateBreadcrumbJsonLd([
      { name: 'Home', url: '/' },
      { name: 'Legal Insights', url: '/insights' },
      { name: a.title, url: `/insights/${slug}` },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: a.title,
      datePublished: a.publishedDate,
      dateModified: a.updatedAt,
      ...(author
        ? {
            author: isHenry
              ? { '@type': 'Person', name: 'Vo Thien Hien', url: 'https://lawyer.id.vn/about' }
              : { '@type': 'Organization', name: author },
          }
        : {}),
      publisher: generateFirmJsonLd(),
    },
  ]

  return (
    <>
      <JsonLd data={jsonLd} />

      <ArticleHero
        title={a.title}
        category={category}
        date={a.publishedDate}
        readTime={a.readingTime ?? ''}
        hero={insightHeroImage(a)}
        excerpt={a.excerpt ?? ''}
        author={author}
      />

      <article className="py-10 sm:py-14 md:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {/* TOC sidebar */}
            <div className="lg:col-span-3 order-1 lg:order-1">
              <TableOfContents items={body.sections.map((s) => ({ id: s.id, label: s.heading }))} />
            </div>

            {/* Article body */}
            <div className="lg:col-span-9 order-2 lg:order-2 max-w-3xl">
              {/* Intro */}
              {body.intro.length > 0 && (
                <div className="space-y-5 mb-12">
                  {body.intro.map((block, i) =>
                    block.kind === 'paragraph' ? (
                      <p
                        key={i}
                        className="text-lg text-text-secondary leading-relaxed first:text-xl first:text-primary first:font-medium"
                      >
                        <LexicalInline nodes={block.nodes} />
                      </p>
                    ) : (
                      <Block key={i} block={block} />
                    ),
                  )}
                </div>
              )}

              {/* Sections */}
              {body.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-32 mb-12">
                  <h2 className="text-2xl md:text-3xl font-bold text-primary leading-tight mb-6">
                    {section.heading}
                  </h2>
                  <div className="space-y-5">
                    {section.blocks.map((block, i) => (block.kind === 'quote' ? null : <Block key={i} block={block} />))}
                  </div>
                  {/* As in July, a section's pull quote follows its text. */}
                  {section.blocks.map((block, i) => (block.kind === 'quote' ? <Block key={`q${i}`} block={block} /> : null))}
                </section>
              ))}

              {/* Practical checklist */}
              {body.checklist && (
                <section className="my-12 rounded-sm border border-border bg-surface p-8">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-accent font-[family-name:var(--font-inter)] mb-6">
                    {body.checklist.title}
                  </h3>
                  <ol className="space-y-3">
                    {body.checklist.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-4">
                        <span className="flex-shrink-0 mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-full border-2 border-accent text-accent text-xs font-bold font-[family-name:var(--font-inter)]">
                          {i + 1}
                        </span>
                        <span className="text-base text-primary leading-relaxed"><LexicalInline nodes={item} /></span>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* Key takeaways */}
              {body.keyTakeaways.length > 0 && (
                <KeyTakeaways items={body.keyTakeaways.map((item, i) => <LexicalInline key={i} nodes={item} />)} />
              )}

              {/* Author note */}
              {body.authorNote.length > 0 && (
                <aside className="my-12 rounded-sm border-l-4 border-accent bg-surface p-6">
                  <span className="text-xs uppercase tracking-[0.2em] text-accent font-medium font-[family-name:var(--font-inter)]">
                    Author Note
                  </span>
                  {body.authorNote.map((nodes, i) => (
                    <p key={i} className="mt-2 text-base text-text-secondary leading-relaxed italic">
                      <LexicalInline nodes={nodes} />
                    </p>
                  ))}
                </aside>
              )}

              {/* Related */}
              {(relatedArticleEntries.length > 0 || relatedAreaEntries.length > 0) && (
              <div className="mt-16 border-t border-border pt-12">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-accent font-[family-name:var(--font-inter)] mb-6">
                  Continue Reading
                </h3>

                {relatedArticleEntries.length > 0 && (
                  <div className="mb-8">
                    <p className="text-xs uppercase tracking-wider text-text-secondary font-[family-name:var(--font-inter)] mb-4">
                      Related Articles
                    </p>
                    <ul className="space-y-3">
                      {relatedArticleEntries.map((r) => (
                        <li key={r.slug}>
                          <Link
                            href={`/insights/${r.slug}`}
                            className="block group p-4 rounded-sm border border-border hover:border-accent/40 hover:bg-surface transition-all"
                          >
                            <div className="text-base font-semibold text-primary group-hover:text-accent transition-colors">
                              {r.title}
                            </div>
                            <p className="mt-1 text-sm text-text-secondary line-clamp-2">{r.excerpt}</p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {relatedAreaEntries.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-wider text-text-secondary font-[family-name:var(--font-inter)] mb-4">
                      Related Practice Areas
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {relatedAreaEntries.map((p) => (
                        <Link
                          key={p.slug}
                          href={`/practice-areas/${p.slug}`}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-accent/30 bg-accent/5 text-sm text-accent font-medium hover:bg-accent hover:text-white transition-colors"
                        >
                          {p.title}
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              )}
            </div>
          </div>
        </div>
      </article>

      <ContactCTA />
    </>
  )
}
