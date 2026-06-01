/**
 * One-off seed: import the site's hardcoded content (src/data + src/lib/images)
 * into the PayloadCMS collections so images and articles are listed/editable in
 * the admin. The PUBLIC SITE still renders from src/data — this only populates
 * the CMS for browsing/editing (per owner request 2026-06-01).
 *
 * Mechanism: plain `tsx` (resolves the @/ tsconfig alias; `payload run` does not
 * here) + the Payload LOCAL API. Idempotent — re-running skips docs whose slug
 * (or media filename) already exists.
 *
 * Run:  npx tsx src/scripts/import-content.ts
 * Needs:
 *   - .env (DATABASE_URI, PAYLOAD_SECRET, R2_* for Media uploads).
 *   - On Next 16, patch node_modules/payload/dist/bin/loadEnv.js line 1 to a
 *     namespace import: `import * as nextEnvImport from '@next/env'` and
 *     `const { loadEnvConfig } = nextEnvImport.default ?? nextEnvImport` —
 *     @next/env has no default export in Next 16, so the stock file throws
 *     "Cannot destructure property 'loadEnvConfig'". (node_modules only; not
 *     committed — reapply after `npm install`.)
 */
import 'dotenv/config'
import fs from 'fs'
import os from 'os'
import path from 'path'

// ---------------------------------------------------------------------------
// Lexical (PayloadCMS v3) serialized-state builders — see
// shared-assets/LEXICAL_FORMAT_REFERENCE.md
// ---------------------------------------------------------------------------
type Node = Record<string, unknown>
const txt = (text: string, format = 0): Node => ({
  type: 'text', text, format, detail: 0, mode: 'normal', style: '', version: 1,
})
const para = (s: string): Node => ({
  type: 'paragraph', children: [txt(s)], direction: null, format: '', indent: 0, version: 1,
})
const heading = (s: string, tag = 'h2'): Node => ({
  type: 'heading', tag, children: [txt(s)], direction: null, format: '', indent: 0, version: 1,
})
const quote = (s: string): Node => ({
  type: 'quote', children: [txt(s)], direction: null, format: '', indent: 0, version: 1,
})
const bulletList = (items: string[]): Node => ({
  type: 'list', tag: 'ul', listType: 'bullet', start: 1,
  children: items.filter(Boolean).map((it, i) => ({
    type: 'listitem', value: i + 1, children: [txt(it)],
    direction: null, format: '', indent: 0, version: 1,
  })),
  direction: null, format: '', indent: 0, version: 1,
})
const paras = (arr?: string[]): Node[] => (arr || []).filter(Boolean).map(para)
const richDoc = (children: Node[]) => ({
  root: {
    type: 'root',
    children: children.length ? children : [para('')],
    direction: null, format: '', indent: 0, version: 1,
  },
})
/** Split a free-text block (with \n\n paragraph breaks) into a rich-text doc. */
const fromText = (s?: string) =>
  richDoc((s || '').split(/\n\n+/).map((x) => x.trim()).filter(Boolean).map(para))

function mapInsightCategory(c: string): 'investor' | 'expat' | 'lawfirm' | 'industry' {
  const s = (c || '').toLowerCase()
  if (s.includes('investor')) return 'investor'
  if (s.includes('expat')) return 'expat'
  if (s.includes('law firm') || s.includes('lawfirm')) return 'lawfirm'
  return 'industry'
}

// 7 legal-system guides — inlined from the (frozen) route page (placeholder copy).
const legalGuides: Record<string, { title: string; description: string; content: string[] }> = {
  'court-system': {
    title: "Understanding Vietnam's Court System",
    description: 'How Vietnamese courts are organized and what to expect as a foreign litigant.',
    content: [
      "Vietnam's court system is organized in a hierarchical structure with four levels: District People's Courts, Provincial People's Courts, High People's Courts (in Hanoi, Da Nang, and Ho Chi Minh City), and the Supreme People's Court.",
      "For foreign litigants, most first-instance cases are heard at the Provincial People's Court level, which has jurisdiction over cases with foreign elements. Understanding this jurisdictional rule is important for planning your legal strategy.",
    ],
  },
  'civil-procedure': {
    title: 'How Civil Lawsuits Work in Vietnam',
    description: 'Step-by-step overview of civil proceedings from filing to enforcement.',
    content: [
      'Civil litigation in Vietnam follows the Civil Procedure Code, which governs the process from filing a claim through trial and enforcement. The procedure differs from common law systems in several important ways.',
    ],
  },
  'foreign-ownership': {
    title: 'Foreign Ownership of Property in Vietnam',
    description: 'What foreigners can and cannot own, and how to protect your investment.',
    content: [
      'Vietnam\'s land law operates on the principle that all land belongs to the state. Individuals and organizations hold "land use rights" rather than ownership. For foreigners, the rules are more restrictive but still allow meaningful property investment.',
    ],
  },
  'dispute-resolution': {
    title: 'Dispute Resolution in Vietnam: Your Options',
    description: 'Comparing litigation, arbitration, and mediation for international disputes.',
    content: [
      'When disputes arise in Vietnam, foreign parties have several resolution options: negotiation, mediation, arbitration, and litigation. Each has distinct advantages and is suited to different types of disputes.',
    ],
  },
  'contract-law': {
    title: 'Vietnam Contract Law: Key Principles for Foreign Businesses',
    description: 'Essential contract law principles that differ from common law jurisdictions.',
    content: [
      "Vietnam's Civil Code governs contract law and contains principles that may surprise businesses from common law jurisdictions. Understanding these differences before entering contracts with Vietnamese parties is essential.",
    ],
  },
  'labor-law': {
    title: 'Vietnam Labor Law: What Foreign Employers Must Know',
    description: 'Employment regulations, termination rules, and compliance requirements.',
    content: [
      "Vietnam's Labor Code provides strong protections for employees. Foreign employers operating in Vietnam must comply with these regulations, which include restrictions on termination, mandatory benefits, and work permit requirements for foreign staff.",
    ],
  },
  'family-law': {
    title: 'Vietnam Family Law: Marriage, Divorce, and Child Custody',
    description: 'Family law framework for marriages and divorces involving foreign nationals.',
    content: [
      "Vietnam's Law on Marriage and Family governs marriages, divorces, and child custody. When a foreign national is involved, these matters take on additional complexity, including questions of jurisdiction and applicable law.",
    ],
  },
}

async function main() {
  const { getPayload } = await import('payload')
  const { default: config } = await import('@payload-config')
  const { articlesData } = await import('@/data/insights')
  const { casesData } = await import('@/data/experience')
  const { practiceAreasData } = await import('@/data/practice-areas')
  const { IMAGES } = await import('@/lib/images')

  const payload = await getPayload({ config })
  const log = (...a: unknown[]) => console.log(...a)

  const findBySlug = async (collection: string, slug: string) => {
    const r = await payload.find({ collection: collection as never, where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    return r.docs[0] as { id: number } | undefined
  }

  // ---- 1. MEDIA (download from R2 → re-upload through Payload) ----------
  log('\n=== IMAGES ===')
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lid-img-'))
  const imgKeyToMedia: Record<string, number> = {}
  for (const [key, img] of Object.entries(IMAGES) as [string, { cdn: string; alt?: string; name?: string }][]) {
    const url = img.cdn
    const filename = url.split('/').pop() as string
    const alt = img.alt || img.name || key
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
    if (existing.docs[0]) { imgKeyToMedia[key] = (existing.docs[0] as { id: number }).id; log('skip (exists)', key); continue }
    try {
      const res = await fetch(url)
      if (!res.ok) { log('  FETCH FAIL', key, res.status); continue }
      const fp = path.join(tmpDir, filename)
      fs.writeFileSync(fp, Buffer.from(await res.arrayBuffer()))
      const media = await payload.create({ collection: 'media', data: { alt }, filePath: fp })
      imgKeyToMedia[key] = (media as { id: number }).id
      log('  +', key, '->', (media as { id: number }).id)
    } catch (e) {
      log('  ERROR', key, (e as Error).message)
    }
  }

  // ---- 2. PRACTICE AREAS ------------------------------------------------
  log('\n=== PRACTICE AREAS ===')
  const paSlugToId: Record<string, number> = {}
  let paOrder = 0
  for (const [slug, pa] of Object.entries(practiceAreasData) as [string, any][]) {
    paOrder++
    const existing = await findBySlug('practice-areas', slug)
    if (existing) { paSlugToId[slug] = existing.id; log('skip (exists)', slug); continue }
    const descChildren: Node[] = [
      ...paras(pa.introduction),
      ...(pa.whyItMatters?.length ? [heading('Why It Matters'), ...paras(pa.whyItMatters)] : []),
    ]
    const created = await payload.create({
      collection: 'practice-areas',
      data: {
        title: pa.title,
        slug,
        description: richDoc(descChildren),
        excerpt: pa.metaDescription,
        featuredImage: imgKeyToMedia[pa.heroImageId] ?? undefined,
        faq: (pa.faq || []).map((f: { question: string; answer: string }) => ({ question: f.question, answer: f.answer })),
        order: paOrder,
      } as never,
    })
    paSlugToId[slug] = (created as { id: number }).id
    log('  +', slug, '->', (created as { id: number }).id)
  }

  // ---- 3. EXPERIENCE ----------------------------------------------------
  log('\n=== EXPERIENCE ===')
  for (const [slug, c] of Object.entries(casesData) as [string, any][]) {
    if (await findBySlug('experience', slug)) { log('skip (exists)', slug); continue }
    const created = await payload.create({
      collection: 'experience',
      data: {
        title: c.title,
        slug,
        country: c.country,
        year: c.year,
        matterValue: c.matterValue,
        challenge: fromText(c.challenge),
        approach: fromText(c.approach),
        outcome: fromText(c.outcome),
        practiceArea: paSlugToId[c.practiceAreaSlug] ?? undefined,
        featuredImage: c.heroImageId ? (imgKeyToMedia[c.heroImageId] ?? undefined) : undefined,
      } as never,
    })
    log('  +', slug, '->', (created as { id: number }).id)
  }

  // ---- 4. INSIGHTS ------------------------------------------------------
  log('\n=== INSIGHTS ===')
  for (const [slug, a] of Object.entries(articlesData) as [string, any][]) {
    if (await findBySlug('insights', slug)) { log('skip (exists)', slug); continue }
    const children: Node[] = [
      ...paras(a.intro),
      ...((a.sections || []).flatMap((s: any) => [
        heading(s.heading),
        ...paras(s.body),
        ...(s.pullQuote ? [quote(s.pullQuote)] : []),
      ])),
      ...(a.keyTakeaways?.length ? [heading('Key Takeaways'), bulletList(a.keyTakeaways)] : []),
      ...(a.practicalChecklist ? [heading(a.practicalChecklist.title), bulletList(a.practicalChecklist.items)] : []),
      ...(a.authorNote ? [heading('Author Note'), para(a.authorNote)] : []),
    ]
    const created = await payload.create({
      collection: 'insights',
      data: {
        title: a.title,
        slug,
        content: richDoc(children),
        excerpt: a.excerpt,
        publishedDate: new Date(a.date).toISOString(),
        category: mapInsightCategory(a.category),
        featuredImage: imgKeyToMedia[a.heroImageId] ?? undefined,
        practiceArea: (a.relatedPracticeAreas?.[0] && paSlugToId[a.relatedPracticeAreas[0]]) || undefined,
      } as never,
    })
    log('  +', slug, '->', (created as { id: number }).id)
  }

  // ---- 5. LEGAL GUIDES --------------------------------------------------
  log('\n=== LEGAL GUIDES ===')
  let lgOrder = 0
  for (const [slug, g] of Object.entries(legalGuides)) {
    lgOrder++
    if (await findBySlug('legal-guides', slug)) { log('skip (exists)', slug); continue }
    const created = await payload.create({
      collection: 'legal-guides',
      data: {
        title: g.title,
        slug,
        excerpt: g.description,
        content: richDoc(paras(g.content)),
        order: lgOrder,
      } as never,
    })
    log('  +', slug, '->', (created as { id: number }).id)
  }

  // ---- counts -----------------------------------------------------------
  log('\n=== FINAL COUNTS ===')
  for (const c of ['media', 'practice-areas', 'experience', 'insights', 'legal-guides']) {
    const r = await payload.count({ collection: c as never })
    log(`${c}: ${r.totalDocs}`)
  }
  log('\nIMPORT_DONE')
  process.exit(0)
}

main().catch((err) => {
  console.error('IMPORT_FAIL', err)
  process.exit(1)
})
