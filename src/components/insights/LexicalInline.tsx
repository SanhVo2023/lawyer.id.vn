import type { ReactNode } from 'react'
import type { LexicalNode } from '@/lib/insight-body'

const BOLD = 1
const ITALIC = 2
const STRIKE = 4
const UNDERLINE = 8
const CODE = 16

function safeHref(url: unknown): string | null {
  if (typeof url !== 'string') return null
  const value = url.trim()
  return /^(https?:|mailto:|tel:|\/|#)/i.test(value) ? value : null
}

function renderNode(node: LexicalNode, key: number): ReactNode {
  if (node.type === 'linebreak') return <br key={key} />
  if (node.type === 'text') {
    const format = typeof node.format === 'number' ? node.format : 0
    let out: ReactNode = node.text ?? ''
    if (format & CODE) out = <code>{out}</code>
    if (format & UNDERLINE) out = <u>{out}</u>
    if (format & STRIKE) out = <s>{out}</s>
    if (format & ITALIC) out = <em>{out}</em>
    // Bold reads as <strong>, as the July **bold** markers did.
    if (format & BOLD) out = <strong>{out}</strong>
    return <span key={key}>{out}</span>
  }
  if (node.type === 'link' || node.type === 'autolink') {
    const href = safeHref(node.fields?.url ?? node.url)
    const children = (node.children ?? []).map(renderNode)
    if (!href) return <span key={key}>{children}</span>
    const external = /^https?:/i.test(href)
    return (
      <a
        key={key}
        href={href}
        className="text-accent hover:underline"
        {...(external || node.fields?.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    )
  }
  return <span key={key}>{(node.children ?? []).map(renderNode)}</span>
}

/** Inline content (text, bold, italic, links, line breaks) of one Lexical block. */
export default function LexicalInline({ nodes }: { nodes: LexicalNode[] }) {
  return <>{nodes.map(renderNode)}</>
}
