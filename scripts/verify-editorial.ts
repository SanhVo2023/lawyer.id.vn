import assert from 'node:assert/strict'
import type { Payload } from 'payload'
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-d1-sqlite'
import type { User } from '../src/payload-types'
import snapshot from './legacy-editorial.json'
import { importLegacyEditorial, legacyInsightBody, editorialParagraphs } from './legacy-editorial'
import { editorialText, prepareEditorialBody, type EditorialNode } from '../src/lib/editorial-body'

type Migration = { up: (args: MigrateUpArgs) => Promise<void>; down: (args: MigrateDownArgs) => Promise<void> }

export async function verifyEditorialMigration(migration: Migration, args: MigrateUpArgs) {
  const client = args.db.$client
  await client.batch([
    client.prepare("INSERT INTO insights (id,title,slug,content,published_date,category,excerpt,meta_title) VALUES (900,'PRIVATE original insight','legacy-private',?,'2026-01-01','investor','Original excerpt','Original metadata')").bind(JSON.stringify(editorialParagraphs(['Original insight body.']))),
    client.prepare("INSERT INTO insights_tags (_order,_parent_id,id,tag) VALUES (1,900,'original-tag','Original tag')"),
    client.prepare("INSERT INTO legal_guides (id,title,slug,content,`order`) VALUES (900,'PRIVATE original guide','legacy-private',?,2)").bind(JSON.stringify(editorialParagraphs(['Original guide body.']))),
    client.prepare("INSERT INTO legal_guides_rels (`order`,parent_id,path,legal_guides_id) VALUES (1,900,'relatedGuides',900)"),
  ])
  const tables = ['insights','insights_tags','legal_guides','legal_guides_rels']
  const before = new Map<string, unknown>()
  const constraints = new Map<string, unknown>()
  for (const table of tables) {
    before.set(table, (await client.prepare('SELECT * FROM ' + table + ' ORDER BY id').all()).results)
    constraints.set(table, (await client.prepare('PRAGMA table_info(' + table + ')').all()).results)
  }
  const broken = { ...args, db: { $client: {
    prepare: (sql: string) => client.prepare(sql),
    batch: (items: Parameters<typeof client.batch>[0]) => client.batch([...items, client.prepare('SELECT * FROM missing_atomic_test')]),
  } } } as unknown as MigrateUpArgs
  await assert.rejects(migration.up(broken))
  assert.equal((await client.prepare("SELECT name FROM sqlite_master WHERE name='_insights_v'").all()).results.length, 0)
  assert.ok(!(await client.prepare('PRAGMA table_info(insights)').all()).results.some(row => row.name === '_status'))
  await migration.up(args)
  for (const table of tables) {
    const after = (await client.prepare('SELECT * FROM ' + table + ' ORDER BY id').all()).results
    if (table === 'insights' || table === 'legal_guides') for (const row of after) {
      assert.equal(row._status, 'draft')
      delete row._status
      if (table === 'insights') { delete row.author_name; delete row.reading_time; delete row.legacy_image_id }
    }
    assert.deepEqual(after, before.get(table), 'Preserve original rows: ' + table)
    const schema = (await client.prepare('PRAGMA table_info(' + table + ')').all()).results
    for (const original of constraints.get(table) as { name: string }[]) assert.deepEqual(schema.find(row => row.name === original.name), original)
  }
  assert.equal((await client.prepare('SELECT * FROM _insights_v WHERE parent_id=900').all()).results.length, 1)
  assert.equal((await client.prepare('SELECT * FROM _legal_guides_v WHERE parent_id=900').all()).results.length, 1)
  const tags = (await client.prepare('SELECT * FROM _insights_v_version_tags').all()).results
  assert.equal(tags[0]._uuid, 'original-tag')
  assert.equal(tags[0].tag, 'Original tag')
  assert.equal((await client.prepare('SELECT * FROM _legal_guides_v_rels').all()).results[0].path, 'version.relatedGuides')
  await assert.rejects(migration.down(args), /rollback is blocked/)
  console.log('PASS: atomic migration rollback, preserved original rows/constraints/IDs and private revision backfill')
}

export async function verifyEditorialPublication(payload: Payload, admin: User, editor: User) {
  const { publicInsightPage, publicGuidePage, publicEditorialSitemap, parseEditorialPage } = await import('../src/lib/editorial')
  for (const collection of ['insights','legal-guides'] as const) {
    const base = collection === 'insights' ? { publishedDate: '2026-10-19T00:00:00Z', category: 'investor' as const } : {}
    const original = await payload.findByID({ collection, id: 900, draft: true, user: editor, overrideAccess: false })
    assert.match(JSON.stringify(original), /Original/)
    assert.equal(original._status, 'draft')
    await assert.rejects(payload.findByID({ collection, id: 900, overrideAccess: false }))
    await assert.rejects(payload.findVersions({ collection, overrideAccess: false }))
    assert.ok((await payload.findVersions({ collection, overrideAccess: false, user: editor })).docs.length)
    await assert.rejects(payload.create({ collection, overrideAccess: false, data: { ...base, title: 'Anonymous', slug: 'anonymous' } }))
    await assert.rejects(payload.update({ collection, id: 900, overrideAccess: false, data: { title: 'Changed' } }))
    await assert.rejects(payload.delete({ collection, id: 900, overrideAccess: false }))
    await assert.rejects(payload.create({ collection, user: editor, overrideAccess: false, draft: true, data: { title: 'Missing required' } }))
    const working = await payload.create({ collection, user: editor, overrideAccess: false,
      data: { ...base, title: 'Approved working copy', slug: 'working-copy', content: editorialParagraphs(['Approved body']), _status: 'published' } })
    await payload.update({ collection, id: working.id, user: editor, overrideAccess: false, draft: true,
      data: { title: 'PRIVATE working revision', content: editorialParagraphs(['PRIVATE revised body']), _status: 'draft' } })
    for (const draft of [false, true]) {
      const publicDoc = await payload.findByID({ collection, id: working.id, overrideAccess: false, draft, disableErrors: true })
      // An explicit anonymous draft query may return 404; it must never reveal
      // the newer private revision. Normal public reads keep the approved copy.
      if (draft && !publicDoc) continue
      assert.ok(publicDoc, collection + ' must retain its approved public revision')
      assert.equal(publicDoc.title, 'Approved working copy')
      assert.doesNotMatch(JSON.stringify(publicDoc), /PRIVATE/)
    }
    assert.equal((await payload.findByID({ collection, id: working.id, user: editor, overrideAccess: false, draft: true })).title, 'PRIVATE working revision')
    await payload.update({ collection, id: working.id, user: editor, overrideAccess: false, data: { _status: 'draft' } })
    await assert.rejects(payload.findByID({ collection, id: working.id, overrideAccess: false }))
    await payload.update({ collection, id: working.id, user: editor, overrideAccess: false, data: { title: 'Republished copy', _status: 'published' } })
    assert.equal((await payload.findByID({ collection, id: working.id, overrideAccess: false })).title, 'Republished copy')
    await payload.delete({ collection, id: working.id, user: editor, overrideAccess: false })
  }
  // Preserve both approved CMS collisions and draft collisions during import.
  assert.equal((await importLegacyEditorial(payload, admin)).filter(item => item.action === 'create-draft').length, 27)
  const collisionSlug = Object.keys(snapshot.articles).at(-1)!
  const collision = await payload.create({ collection: 'insights', data: { title: 'Existing CMS copy', slug: collisionSlug,
    category: 'industry', publishedDate: '2026-01-01', content: editorialParagraphs(['Keep existing CMS content']), _status: 'published' } })
  const guideCollisionSlug = Object.keys(snapshot.guides).at(-1)!
  const guideCollision = await payload.create({ collection: 'legal-guides', data: { title: 'PRIVATE CMS draft', slug: guideCollisionSlug,
    content: editorialParagraphs(['Keep existing CMS guide']), _status: 'draft' } })
  await assert.rejects(importLegacyEditorial(payload, editor, true), /administrator/)
  const report = await importLegacyEditorial(payload, admin, true)
  assert.equal(report.filter(item => item.action === 'created-draft').length, 25)
  assert.ok(report.some(item => item.unresolvedRelationships?.some(path => path.startsWith('practice-areas/'))))
  const saved = async (collection: 'insights' | 'legal-guides', id: number) => payload.findByID({ collection, id, draft: true, overrideAccess: false, user: admin, depth: 0 })
  assert.deepEqual(await saved('insights', collision.id), collision)
  assert.deepEqual(await saved('legal-guides', guideCollision.id), guideCollision)
  const again = await importLegacyEditorial(payload, admin, true)
  assert.equal(again.length, 27)
  assert.ok(again.every(item => item.action === 'skip-existing'))

  for (const [slug, article] of Object.entries(snapshot.articles)) {
    const expected = [...article.intro, ...article.sections.flatMap(section => [section.heading, ...section.body,
      ...('pullQuote' in section && section.pullQuote ? [section.pullQuote] : [])]),
      ...('practicalChecklist' in article ? [article.practicalChecklist.title, ...article.practicalChecklist.items] : []),
      ...(article.keyTakeaways.length ? ['Key takeaways', ...article.keyTakeaways] : []),
      ...(article.authorNote ? ['Author note', article.authorNote] : []),
    ].join('').replace(/\*\*/g, '')
    assert.equal(editorialText(legacyInsightBody(article).root as EditorialNode), expected)
    if (slug === collisionSlug) continue
    const item = report.find(item => item.collection === 'insights' && item.slug === slug)!
    const record = await saved('insights', item.id!)
    assert.equal(record._status, 'draft')
    assert.equal(editorialText(record.content!.root as EditorialNode), expected)
    assert.equal(record.title, article.title)
    assert.equal(record.slug, slug)
  }
  for (const [slug, guide] of Object.entries(snapshot.guides)) {
    if (slug === guideCollisionSlug) continue
    const item = report.find(item => item.collection === 'legal-guides' && item.slug === slug)!
    const record = await saved('legal-guides', item.id!)
    assert.equal(record._status, 'draft')
    assert.equal(editorialText(record.content!.root as EditorialNode), guide.content.join('').replace(/\*\*/g, ''))
  }
  const headingTree = { root: { children: ['A','A','A-2','Đ'].map(text => ({ type: 'heading', tag: 'h1', version: 1, children: [{ type: 'text', version: 1, text }] })) } }
  const prepared = prepareEditorialBody(headingTree)
  assert.equal(new Set(prepared.items.map(item => item.id)).size, 4)
  assert.ok(prepared.content.root.children.every(node => node.tag === 'h2'))
  assert.ok(headingTree.root.children.every(node => node.tag === 'h1'))

  // Explicitly approve ONLY isolated test fixtures for visual acceptance.
  const articleSlug = 'top-legal-risks-foreign-investors-vietnam'
  const articleId = report.find(item => item.collection === 'insights' && item.slug === articleSlug)!.id!
  const guideId = report.find(item => item.collection === 'legal-guides' && item.slug === 'court-system')!.id!
  await payload.update({ collection: 'insights', id: articleId, data: { _status: 'published' } })
  await payload.update({ collection: 'legal-guides', id: guideId, data: { _status: 'published' } })
  const publicArticle = await payload.findByID({ collection: 'insights', id: articleId, depth: 2, overrideAccess: false })
  assert.doesNotMatch(JSON.stringify(publicArticle), /PRIVATE/)
  assert.ok((publicArticle.relatedInsights || []).every(item => typeof item !== 'object' || item._status === 'published'))
  for (let index = 1; index <= 15; index++) {
    await payload.create({ collection: 'insights', data: { title: index <= 13 ? 'Archive approved ' + index : 'PRIVATE archive ' + index,
      slug: 'archive-' + index, category: 'expat', publishedDate: '2026-09-' + String(index).padStart(2, '0'), _status: index <= 13 ? 'published' : 'draft' } })
    await payload.create({ collection: 'legal-guides', data: { title: index <= 13 ? 'Guide approved ' + index : 'PRIVATE guide ' + index,
      slug: 'archive-' + index, order: index + 100, _status: index <= 13 ? 'published' : 'draft' } })
  }
  const first = await publicInsightPage(payload, 1, 'expat')
  const last = await publicInsightPage(payload, 999, 'expat')
  assert.equal(first.docs.length, 12); assert.equal(first.totalDocs, 13); assert.equal(last.page, 2); assert.equal(last.docs.length, 1)
  assert.ok([...first.docs, ...last.docs].every(doc => doc.category === 'expat' && doc._status === 'published'))
  const guides = await publicGuidePage(payload, 999)
  assert.equal(guides.page, 2)
  assert.equal(guides.totalDocs, 14)
  assert.equal(guides.docs.length, 2)
  assert.equal(parseEditorialPage('bad'), 1); assert.equal(parseEditorialPage('-1'), 1); assert.equal(parseEditorialPage('2'), 2)
  const sitemap = await publicEditorialSitemap(payload)
  assert.ok(sitemap.some(item => item.slug === articleSlug))
  assert.ok(!sitemap.some(item => item.slug === 'legacy-private' || item.slug === 'archive-14'))
  console.log('PASS: draft isolation, editor lifecycle, repeat-safe draft import, complete source bodies, relationships, heading anchors and filtered pagination')
  return { articleId, guideId, articleSlug, report }
}
