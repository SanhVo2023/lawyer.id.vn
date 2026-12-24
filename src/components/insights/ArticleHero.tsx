import Image from 'next/image'
import Breadcrumb from '@/components/layout/Breadcrumb'
import Badge from '@/components/ui/Badge'
interface ArticleHeroProps {
  title: string
  category: string
  date: string
  readTime: string
  /** Resolved by src/lib/insights-public.ts (the July file for July articles). */
  hero: { src: string; alt: string; unoptimized?: boolean }
  excerpt: string
  /** Byline from the CMS; the "By … ·" part is left out when it is blank. */
  author?: string | null
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function ArticleHero({
  title,
  category,
  date,
  readTime,
  hero,
  excerpt,
  author,
}: ArticleHeroProps) {
  return (
    <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-32 md:pb-20 bg-primary overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={hero.src}
          alt={hero.alt}
          fill
          priority
          unoptimized={hero.unoptimized}
          sizes="100vw"
          // The per-article images keep their subject in the right third; on
          // narrow screens the crop leans right so the subject stays in view.
          className="object-cover object-[72%_50%] md:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/90 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: 'Legal Insights', href: '/insights' },
            { label: title },
          ]}
        />

        <div className="mt-8 max-w-3xl">
          <div className="flex items-center gap-3">
            <Badge variant="teal">{category}</Badge>
            <span className="text-xs text-accent uppercase tracking-[0.2em] font-[family-name:var(--font-inter)]">
              {readTime ? `${readTime} read` : null}
            </span>
          </div>

          <h1 className="mt-6 text-3xl font-bold text-white md:text-4xl lg:text-5xl leading-tight">
            {title}
          </h1>

          <div className="mt-6 h-[2px] w-20 bg-accent" />

          <p className="mt-6 text-lg text-white/80 leading-relaxed">{excerpt}</p>

          <p className="mt-8 text-sm text-white/50 font-[family-name:var(--font-inter)]">
            {author ? `By ${author} · ` : ''}{formatDate(date)}
          </p>
          {/* Editorial team email, per the 22/11/2026 brief (R55). */}
          {author && /editorial/i.test(author) ? (
            <p className="mt-2 text-sm text-white/50 font-[family-name:var(--font-inter)]">
              <a href="mailto:editorial@jurionpartners.com" className="transition-colors hover:text-accent">
                editorial@jurionpartners.com
              </a>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
