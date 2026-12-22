/**
 * Maps a CMS (Lexical) article body onto the blocks of the July 2026 article
 * layout: intro paragraphs, numbered sections with a contents list, pull
 * quotes, the practical checklist box, the Key Takeaways box and the Author
 * Note. The twenty July articles were imported into the CMS in exactly this
 * order (scripts/legacy-editorial.ts), so the July page is rebuilt from them;
 * anything an editor adds that does not fit these blocks is shown as plain
 * paragraphs, headings or lists inside the current section.
 */

export type LexicalNode = {
  type: string
  text?: string
  tag?: string
  format?: number | string
  listType?: string
  url?: string
  fields?: { url?: string; newTab?: boolean }
  children?: LexicalNode[]
  [key: string]: unknown
}

export type BodyBlock =
  | { kind: 'paragraph'; nodes: LexicalNode[] }
  | { kind: 'subheading'; nodes: LexicalNode[] }
  | { kind: 'quote'; nodes: LexicalNode[] }
  | { kind: 'list'; ordered: boolean; items: LexicalNode[][] }

export type ArticleBody = {
  intro: BodyBlock[]
  sections: { id: string; heading: string; blocks: BodyBlock[] }[]
  checklist: { title: string; items: LexicalNode[][] } | null
  keyTakeaways: LexicalNode[][]
  authorNote: LexicalNode[][]
}

export function plainText(node: LexicalNode): string {
  if (typeof node.text === 'string') return node.text
  if (node.type === 'linebreak') return '\n'
  return (node.children ?? []).map(plainText).join('')
}

function anchor(label: string, used: Set<string>) {
  const base = label.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
  let id = base
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`
  used.add(id)
  return id
}

const isList = (node: LexicalNode | undefined) => node?.type === 'list'
const isOrdered = (node: LexicalNode) => node.tag === 'ol' || node.listType === 'number'
const listItems = (node: LexicalNode) => (node.children ?? []).map((item) => item.children ?? [])

function toBlock(node: LexicalNode): BodyBlock | null {
  switch (node.type) {
    case 'heading':
      return { kind: 'subheading', nodes: node.children ?? [] }
    case 'quote':
      return { kind: 'quote', nodes: node.children ?? [] }
    case 'list':
      return { kind: 'list', ordered: isOrdered(node), items: listItems(node) }
    case 'paragraph':
      return (node.children ?? []).length ? { kind: 'paragraph', nodes: node.children ?? [] } : null
    default:
      // Unknown block types (uploads, tables…) are shown as their text, if any.
      return plainText(node).trim() ? { kind: 'paragraph', nodes: [{ type: 'text', text: plainText(node) }] } : null
  }
}

export function parseArticleBody(content: { root: { children: unknown[] } } | null | undefined): ArticleBody {
  const body: ArticleBody = { intro: [], sections: [], checklist: null, keyTakeaways: [], authorNote: [] }
  const nodes = (content?.root?.children ?? []) as LexicalNode[]
  const used = new Set<string>()
  // Where loose blocks go: the intro, the current section, or the Author Note.
  let target: 'intro' | 'section' | 'author' = 'intro'

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    const isTopHeading = node.type === 'heading' && (node.tag === 'h2' || node.tag === 'h1' || !node.tag)
    if (isTopHeading) {
      const label = plainText(node).trim()
      const next = nodes[i + 1]
      if (/^key takeaways$/i.test(label) && isList(next)) {
        body.keyTakeaways = listItems(next!)
        i++
        target = 'section'
        continue
      }
      if (/^author'?s? note$/i.test(label)) {
        target = 'author'
        continue
      }
      if (!body.checklist && isList(next) && isOrdered(next!)) {
        body.checklist = { title: label, items: listItems(next!) }
        i++
        continue
      }
      body.sections.push({ id: anchor(label, used), heading: label, blocks: [] })
      target = 'section'
      continue
    }
    if (target === 'author' && node.type === 'paragraph') {
      if ((node.children ?? []).length) body.authorNote.push(node.children ?? [])
      continue
    }
    const block = toBlock(node)
    if (!block) continue
    if (target === 'intro' || body.sections.length === 0) body.intro.push(block)
    else body.sections[body.sections.length - 1].blocks.push(block)
  }
  return body
}
