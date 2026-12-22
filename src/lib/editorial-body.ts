export type EditorialNode = {
  type: string
  version: number
  text?: string
  tag?: string
  id?: string
  children?: EditorialNode[]
  [key: string]: unknown
}

export function editorialText(node: EditorialNode): string {
  return typeof node.text === 'string' ? node.text : (node.children || []).map(editorialText).join('')
}

// Allocate anchors once for the rendered tree and its native contents links.
export function prepareEditorialBody(content: { root: { children: unknown[]; [key: string]: unknown } }) {
  const items: { id: string; label: string }[] = []
  const allocated = new Map<string, number>()
  const usedIds = new Set<string>()
  function visit(node: EditorialNode): EditorialNode {
    const copy = { ...node, ...(node.children ? { children: node.children.map(visit) } : {}) }
    if (node.type === 'heading') {
      const label = editorialText(node).trim()
      const base = label.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
      let count = (allocated.get(base) || 0) + 1
      let id = 'article-' + base + (count > 1 ? '-' + count : '')
      while (usedIds.has(id)) { count++; id = 'article-' + base + '-' + count }
      allocated.set(base, count)
      usedIds.add(id)
      copy.id = id
      copy.tag = ['h2', 'h3', 'h4', 'h5', 'h6'].includes(node.tag || '') ? node.tag : 'h2'
      if (label) items.push({ id: copy.id, label })
    }
    return copy
  }
  const children = (content.root.children as EditorialNode[]).map(visit)
  return { content: { root: { ...content.root, children } }, items }
}
