import Link from 'next/link'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
}

// Rendered exclusively over dark navy hero sections site-wide, so every tone
// must be light. The current-page crumb previously used `text-primary` (dark
// navy) which was invisible on the hero (QA-LID-019/023/026/029/031/033/035/038/040).
export default function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="py-4">
      <ol className="flex flex-wrap items-center gap-2 text-sm font-[family-name:var(--font-inter)]">
        <li>
          <Link href="/" className="text-white/60 hover:text-accent transition-colors">
            Home
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-2">
            <svg className="h-3 w-3 flex-shrink-0 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            {item.href ? (
              <Link href={item.href} className="text-white/60 hover:text-accent transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-white/90 font-medium" aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
