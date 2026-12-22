import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import Breadcrumb from '@/components/layout/Breadcrumb'
import ContactCTA from '@/components/ContactCTA'
import LexicalInline from '@/components/insights/LexicalInline'
import { generatePageMetadata, generateBreadcrumbJsonLd } from '@/lib/metadata'
import { getPublishedGuide } from '@/lib/guides-public'
import { plainText, type LexicalNode } from '@/lib/insight-body'

// The guides were placeholder text in the July source; they now come from the
// CMS (same seven guides), read on every request: published guides only, and an
// unpublished or unknown guide returns a real 404.
export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const guide = await getPublishedGuide(slug)
  if (!guide) notFound()

  return generatePageMetadata({
    title: guide.meta?.title || `${guide.title} — Vietnam Legal System Guide`,
    description: guide.meta?.description || guide.excerpt || guide.title,
    path: `/vietnam-legal-system-guide/${slug}`,
  })
}

const textClass = 'text-lg text-text-secondary leading-relaxed'

function GuideBlock({ node }: { node: LexicalNode }) {
  const children = node.children ?? []
  if (node.type === 'heading') {
    return <h2 className="text-2xl font-bold text-primary leading-tight pt-4"><LexicalInline nodes={children} /></h2>
  }
  if (node.type === 'list') {
    const ordered = node.tag === 'ol' || node.listType === 'number'
    const ListTag = ordered ? 'ol' : 'ul'
    return (
      <ListTag className={`${ordered ? 'list-decimal' : 'list-disc'} pl-6 space-y-2 ${textClass}`}>
        {children.map((item, i) => <li key={i}><LexicalInline nodes={item.children ?? []} /></li>)}
      </ListTag>
    )
  }
  if (node.type === 'quote') {
    return <blockquote className={`border-l-4 border-accent pl-6 italic ${textClass}`}><LexicalInline nodes={children} /></blockquote>
  }
  if (node.type === 'paragraph') {
    return children.length ? <p className={textClass}><LexicalInline nodes={children} /></p> : null
  }
  const text = plainText(node).trim()
  return text ? <p className={textClass}>{text}</p> : null
}

export default async function LegalGuideDetailPage({ params }: Props) {
  const { slug } = await params
  const guide = await getPublishedGuide(slug)

  if (!guide) {
    notFound()
  }

  const nodes = (guide.content?.root?.children ?? []) as LexicalNode[]

  const jsonLd = [
    generateBreadcrumbJsonLd([
      { name: 'Home', url: '/' },
      { name: 'Vietnam Legal System Guide', url: '/vietnam-legal-system-guide' },
      { name: guide.title, url: `/vietnam-legal-system-guide/${slug}` },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.excerpt ?? undefined,
      author: { '@type': 'Person', name: 'Vo Thien Hien' },
    },
  ]

  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="bg-primary pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-32 md:pb-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: 'Vietnam Legal System Guide', href: '/vietnam-legal-system-guide' },
              { label: guide.title },
            ]}
          />
          <div className="mt-8 max-w-3xl">
            <h1 className="text-3xl font-bold text-white md:text-4xl lg:text-5xl">
              {guide.title}
            </h1>
            {guide.excerpt && <p className="mt-4 text-lg text-white/60">{guide.excerpt}</p>}
          </div>
        </div>
      </section>

      <article className="py-10 sm:py-14 md:py-20">
        <div className="mx-auto max-w-3xl px-6 lg:px-8 space-y-6">
          {nodes.map((node, i) => <GuideBlock key={i} node={node} />)}

          <div className="border-t border-border pt-8 mt-12 flex items-center gap-4">
            <Link
              href="/vietnam-legal-system-guide"
              className="text-sm font-medium font-[family-name:var(--font-inter)] uppercase tracking-wider text-accent hover:text-primary transition-colors"
            >
              ← All Guides
            </Link>
            <Link
              href="/contact"
              className="text-sm font-medium font-[family-name:var(--font-inter)] uppercase tracking-wider text-accent hover:text-primary transition-colors"
            >
              Need Help? Contact Us →
            </Link>
          </div>
        </div>
      </article>

      <ContactCTA />
    </>
  )
}
