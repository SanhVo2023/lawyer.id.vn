// Release step for the Phase 1 launch of 18/11/2026. Run with Payload's CLI against a
// deliberately selected local state (APOLO_LOCAL_STATE = .migration-private/release-20261118/v3)
// before loading it into D1. Default is a read-only plan; pass `-- --apply` to write.
//
// 1. Removes sentences that speak in Mr Hiển's voice and state unsourced facts about him
//    (years, counts, relationships, outcomes) and fixed response times from published insights.
//    Text nodes are edited in place; Lexical structure is kept.
// 2. Withdraws (unpublishes) insights that describe abolished authorities as current and cannot
//    stand without them.
// 3. Corrects the footer global (review sheet item 14, address.txt, doubled name).
// 4. Deletes the generated likenesses of Mr Hiển from the media library (review item 17).
// Records are matched by slug or filename; every edit must match exactly once.

if (process.argv.slice(2).some(arg => arg !== '--apply')) throw new Error('Usage: payload run scripts/fix-release-20261118.mts [-- --apply]')
const apply = process.argv.includes('--apply')
const { getPayload } = await import('payload')
const { default: config } = await import('../src/payload.config.js')
const { disposeBindings } = await import('../src/lib/cloudflare.js')

// [find, replacement]; a null replacement deletes the whole block (paragraph, list item) holding the text.
type Edit = [string, string | null]
const insightEdits: Record<string, Edit[]> = {
  'top-legal-risks-foreign-investors-vietnam': [
    ['After more than a decade representing foreign companies entering, operating, scaling, and exiting Vietnamese investments, certain mistakes recur. ', ''],
    [', in my experience,', ''],
    [' I have seen contracts and even share issuances later challenged on the basis of capital-adequacy defects.', ''],
    ['I have arbitrated and litigated JV disputes for ten years. Almost without exception, the outcome correlates', 'In joint-venture disputes, the outcome usually correlates'],
    ['Many of the contracts I review are templates lifted from a foreign jurisdiction with a Vietnamese-law governing-law clause superimposed. The combination produces', 'A template lifted from a foreign jurisdiction with a Vietnamese-law governing-law clause superimposed can produce'],
    [' Many disputes I have seen would have been pre-empted by a board that included an independent voice.', ''],
    ['This article reflects general guidance based on hundreds of foreign-investment matters in Vietnam.', 'This article reflects general guidance.'],
  ],
  'getting-divorced-vietnam-foreigner-guide': [
    [', drawing on more than a decade representing foreign clients in matters of every type — straightforward consensual separations, contested divorces', ', from straightforward consensual separations to contested divorces'],
    ['the most common outcome in my practice is that one spouse', 'a common arrangement is that one spouse'],
  ],
  'enforcement-foreign-arbitral-awards-vietnam': [
    [' Cross-border arbitration practice is among my core areas, and I work routinely with international firms across Europe, North America, and Asia.', ''],
  ],
  'due-diligence-checklist-vietnam': [
    ['Pre-investment legal due diligence is one of my core practice areas. ', ''],
  ],
  'buying-property-vietnam-foreigner': [
    [', and I do this directly with the relevant department on every transaction.', '.'],
    ['I have seen tens of thousands of dollars in legal fees saved at acquisition turn into hundreds of thousands of dollars in remediation costs — or total loss — when fundamental defects emerge later.', 'Legal fees saved at acquisition can turn into much larger remediation costs — or total loss — when fundamental defects emerge later.'],
  ],
  'instructing-local-counsel-vietnam': [
    [' It draws on more than a decade of working with international firms — Magic Circle, US AmLaw 100, regional Asian firms, and specialist boutiques — across hundreds of matters.', ''],
    ['I conduct all client communication in English with international clients.', 'Client communication is supported by an English speaking legal team.'],
    ['I retain a complete electronic file for every matter for ten years and longer where regulatory requirements apply.', null],
    ['I provide written updates monthly on active matters and immediately on significant developments. The cadence can be adjusted to your preference.', 'The frequency of written updates is agreed with you at the start of the matter.'],
    [' My practice has worked alongside more than 100 international firms on transactional and contentious matters across the past decade.', ''],
  ],
  'vietnam-foreign-investment-law-2026': [
    [' In my practice, I have spent the early months of 2026 advising existing clients on whether their current structures remain optimal, and counselling new entrants on how to position themselves to capture the benefits without falling foul of the tightened obligations.', ''],
    ['I have spent the first quarter of 2026 advising clients on the practical impact of these changes. ', ''],
  ],
  'protecting-ip-vietnam': [
    [' that I see in my practice.', '.'],
  ],
  'representative-office-vs-subsidiary-vietnam': [
    ['I advise on the rep office vs subsidiary choice multiple times each month. ', ''],
  ],
  'exit-strategies-foreign-investors-vietnam': [
    [' It also offers a practical sequence that I have used across dozens of foreign-investor exits.', ' It also offers a practical sequence.'],
    ['In my experience, treaty protections rarely', 'Treaty protections rarely'],
    ['I have advised on dozens of foreign-investor exits from Vietnamese investments across the past decade. ', ''],
  ],
  'arrested-in-vietnam-foreign-national': [
    ['I have represented foreign clients in Vietnamese criminal proceedings for over a decade. The clients who do best are not the ones who happened to be innocent (most are, in fact, blameless or at most peripheral to the alleged conduct). They are the ones who, with their families and their lawyers, made calm and informed decisions in the early hours.', 'Calm and informed decisions in the early hours, taken with family and with a lawyer, matter a great deal.'],
    [' Many of the foreign-national matters I have handled involve early statements taken with inadequate interpretation — sometimes a friend of the suspect, sometimes a junior officer, sometimes machine translation.', ''],
    ['I see this pattern repeatedly: a commercial counterparty (often a Vietnamese partner or supplier) pursues criminal complaint', 'In some matters, a commercial counterparty (often a Vietnamese partner or supplier) pursues a criminal complaint'],
    ['Common scenarios I see', 'Common scenarios'],
    ['In my practice, securing bail', 'Securing bail'],
    [' at any hour — we maintain capacity to respond to urgent matters around the clock.', '.'],
  ],
  'child-custody-across-borders-vietnam': [
    ['I have represented foreign and Vietnamese parents in cross-border custody matters for over a decade — some originating in Vietnam, some originating abroad with Vietnamese enforcement, many involving parallel proceedings. ', ''],
  ],
  'enforcement-foreign-judgments-vietnam': [
    ['I have managed both kinds of enforcement — arbitral awards under the New York Convention and court judgments under bilateral treaties and reciprocity — for foreign-firm clients across the past decade. ', ''],
    [' in my experience:', ':'],
    [' I have managed both arbitral-award and foreign-judgment recognition matters across the past decade and am happy to provide a confidential preliminary assessment.', ''],
  ],
  'vietnam-court-system-common-law-differences': [
    ['I regularly brief foreign-firm partners on Vietnamese-court procedure as part of cross-border litigation engagements. ', ''],
  ],
  'cross-border-service-of-process-vietnam': [
    [' — usually within 48 hours.', '.'],
  ],
  'vietnam-real-estate-foreign-investment': [
    ['I represent foreign developers, fund-backed investors, and joint-venture structures across the residential, mixed-use, industrial, and hospitality segments. Most of the questions I am asked at the feasibility stage are commercial; most of the questions I am asked at year three are legal.', 'At the feasibility stage of a project, most questions are commercial; by year three, most are legal.'],
    [' I have already seen provincial authorities apply this provision more aggressively in 2025 than the equivalent rule was applied under the old law.', ''],
    [" I have seen projects where the FIE's land allocation was procedurally defective in ways that did not surface until foreign apartment buyers tried to register their LURCs years later. The defect was the developer's, but the loss landed on the buyers.", ''],
    [' I have seen developers oversell to foreign buyers in highly desirable projects and then face costly contract restructuring or refunds at the registration stage.', ''],
    [' I verify cap status with the relevant Department of Construction before any deposit on every purchase I act on. The verification takes a few days and prevents most preventable failures.', ' Cap status should be verified before any deposit is paid.'],
    [' I have litigated multiple disputes where developers attempted to invoke force majeure for ordinary commercial difficulties — Vietnamese courts have generally rejected those attempts but the litigation itself takes 12-24 months.', ''],
    [" I have seen EIA-driven design changes add six to nine months to schedules where the developer's original design did not anticipate the new public-consultation requirements.", ''],
    [' approved by the Ministry of Natural Resources and Environment or its provincial counterpart,', ' approved by the competent environmental authority,'],
    ['I act for foreign developers, funds, and individual investors across the Vietnamese real estate market. ', ''],
  ],
  'vietnam-fintech-regulations': [
    ['the regulatory points I am most often asked about by foreign fintech clients:', 'the main regulatory points for foreign fintech entrants:'],
    [' AML programme design is one of the items I review most frequently for foreign fintech clients establishing in Vietnam.', ''],
    ['I advise foreign fintech entrants on licensing, structuring, and Vietnamese regulatory engagement, often alongside foreign financial-services counsel. ', ''],
  ],
}

const withdraw: Record<string, string> = {
  'work-permit-disputes-vietnam': 'describes MOLISA and the Decree 152/2020 work-permit procedure as current; not confirmed against an official source',
  'vietnam-manufacturing-employment-law': 'describes DOLISA/MOLISA as the current registration, notification and accident-reporting authorities throughout',
}

const footer = {
  description: "Managing Partner at Apolo Lawyers. Helping foreign clients, expatriates, and international businesses navigate Vietnam's legal system with clarity and confidence.",
  address1: 'Head Office: APOLO LAWYERS - Solicitors & Litigators, 108 Tran Dinh Xu Street, Cau Ong Lanh Ward, Ho Chi Minh City, Vietnam',
  address2: 'Branch: EAST SAI GON BRANCH - APOLO LAWYERS LAWFIRM, 9th/F, Tower K&M Building, 33 Ung Van Khiem Street, Thanh My Tay Ward, Ho Chi Minh City, Vietnam',
  copyright: '© 2026 Vo Thien Hien — Apolo Lawyers. All rights reserved.',
}

const likenesses = [
  'hero-about-portrait-043e86a0.webp', 'about-hero-cinematic-1963dd1f.webp', 'about-mr-hien-desk-bd4a1f21.webp',
  'about-mr-hien-bookshelf-2c088245.webp', 'about-mr-hien-meeting-0de7fb66.webp', 'about-mr-hien-walking-3f32c261.webp',
  'about-mr-hien-speaking-6c193131.webp',
]

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[]; [key: string]: unknown }
const blockTypes = new Set(['paragraph', 'heading', 'listitem', 'quote'])
const textOf = (node: LexicalNode): string => node.type === 'text' ? node.text || '' : (node.children || []).map(textOf).join('')

function editContent(content: unknown, edits: Edit[]) {
  const doc = structuredClone(content) as { root: LexicalNode }
  const problems: string[] = []
  const changed: string[] = []
  const doomed = new Set<LexicalNode>()
  for (const [find, replacement] of edits) {
    const hits: { node: LexicalNode; block: LexicalNode | undefined }[] = []
    const walk = (node: LexicalNode, block: LexicalNode | undefined) => {
      const here = node.type && blockTypes.has(node.type) ? node : block
      if (node.type === 'text' && typeof node.text === 'string') {
        for (let i = node.text.indexOf(find); i >= 0; i = node.text.indexOf(find, i + 1)) hits.push({ node, block: here })
      }
      for (const child of node.children || []) walk(child, here)
    }
    walk(doc.root, undefined)
    if (hits.length !== 1) { problems.push(`${hits.length} matches: ${find.slice(0, 80)}`); continue }
    const [{ node, block }] = hits
    if (replacement === null) {
      if (!block) { problems.push(`no block for: ${find.slice(0, 80)}`); continue }
      doomed.add(block)
      changed.push(`DELETE BLOCK: ${textOf(block).slice(0, 160)}`)
    } else {
      node.text = (node.text as string).replace(find, replacement)
      changed.push(textOf(block || node).slice(0, 220))
    }
  }
  // Drop emptied text nodes and blocks; keep every other node as it was.
  const prune = (node: LexicalNode): boolean => {
    if (doomed.has(node)) return false
    if (node.type === 'text') return (node.text || '').length > 0
    if (node.children) node.children = node.children.filter(prune)
    if (node.type && blockTypes.has(node.type) && !textOf(node).trim()) return false
    return true
  }
  prune(doc.root)
  return { doc, problems, changed }
}

try {
  const payload = await getPayload({ config })
  const report: Record<string, unknown>[] = []
  let problems = 0
  for (const [slug, edits] of Object.entries(insightEdits)) {
    const doc = (await payload.find({ collection: 'insights', draft: false, overrideAccess: true, depth: 0, limit: 1, where: { slug: { equals: slug } } })).docs[0]
    if (!doc) { report.push({ collection: 'insights', slug, action: 'missing' }); problems++; continue }
    const result = editContent(doc.content, edits)
    problems += result.problems.length
    if (apply && !result.problems.length) {
      await payload.update({ collection: 'insights', id: doc.id, overrideAccess: true, data: { content: result.doc as never, _status: 'published' } })
    }
    report.push({ collection: 'insights', slug, id: doc.id, status: doc._status, action: apply ? 'edited' : 'edit', edits: edits.length, ...(result.problems.length ? { problems: result.problems } : {}), changed: result.changed })
  }
  for (const [slug, reason] of Object.entries(withdraw)) {
    const doc = (await payload.find({ collection: 'insights', draft: false, overrideAccess: true, depth: 0, limit: 1, where: { slug: { equals: slug } } })).docs[0]
    if (!doc) { report.push({ collection: 'insights', slug, action: 'missing' }); problems++; continue }
    if (apply) await payload.update({ collection: 'insights', id: doc.id, overrideAccess: true, data: { _status: 'draft' } })
    report.push({ collection: 'insights', slug, id: doc.id, status: doc._status, action: apply ? 'unpublished' : 'unpublish', reason })
  }
  const current = await payload.findGlobal({ slug: 'footer', depth: 0, overrideAccess: true })
  const footerChanges = Object.fromEntries(Object.entries(footer).filter(([key, value]) => (current as unknown as Record<string, unknown>)[key] !== value))
  if (apply && Object.keys(footerChanges).length) await payload.updateGlobal({ slug: 'footer', overrideAccess: true, data: footerChanges as never })
  report.push({ global: 'footer', action: apply ? 'updated' : 'update', fields: Object.keys(footerChanges) })
  const media = await payload.find({ collection: 'media', overrideAccess: true, depth: 0, limit: likenesses.length, where: { filename: { in: likenesses } } })
  if (media.docs.length !== likenesses.length) { problems++; report.push({ collection: 'media', action: 'missing', found: media.docs.map(m => m.filename) }) }
  for (const item of media.docs) {
    if (apply) await payload.delete({ collection: 'media', id: item.id, overrideAccess: true })
    report.push({ collection: 'media', id: item.id, slug: item.filename, action: apply ? 'deleted' : 'delete' })
  }
  const counts: Record<string, number> = {}
  for (const collection of ['insights', 'legal-guides'] as const) {
    counts[collection + ':published'] = (await payload.count({ collection, overrideAccess: true, where: { _status: { equals: 'published' } } })).totalDocs
  }
  counts.media = (await payload.count({ collection: 'media', overrideAccess: true })).totalDocs
  console.log(JSON.stringify(report))
  console.log(JSON.stringify({ total: report.length, problems, apply, counts }))
  if (problems) process.exitCode = 1
} finally { await disposeBindings() }
