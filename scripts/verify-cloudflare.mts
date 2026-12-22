import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { mkdirSync, writeFileSync } from 'node:fs'
import type { LegalGuide } from '../src/payload-types.js'
import { fixture } from './worker-fixture.mjs'
import { verifyUserAccess } from './verify-user-access.mjs'
import { verifyEditorialMigration, verifyEditorialPublication } from './verify-editorial'

const stateDirectory = path.join(process.env.LOCALAPPDATA || tmpdir(), 'Apolo', 'state', 'international-worker-' + randomUUID().slice(0, 8))
delete process.env.CLOUDFLARE_ENV
Object.assign(process.env, {
  NODE_ENV: 'production', APOLO_LOCAL_TEST: 'true', CLOUDFLARE_REMOTE: 'false',
  CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false', APOLO_LOCAL_STATE: stateDirectory + '/v3',
  PAYLOAD_SECRET: fixture.secret, NEXT_PUBLIC_SITE_URL: 'http://127.0.0.1:8882',
})
function richText(text: string): NonNullable<LegalGuide['content']> {
  return { root: { type: 'root', direction: null, format: '', indent: 0, version: 1, children: [
    { type: 'paragraph', direction: null, format: '', indent: 0, version: 1, children: [
      { type: 'text', text, detail: 0, format: 0, mode: 'normal', style: '', version: 1 },
    ] },
  ] } }
}
const { getBindings, disposeBindings } = await import('../src/lib/cloudflare.js')
let failed = false
try {
  // OpenNext preview initializes its default state, not Wrangler's --persist-to.
  // Initialize the tag cache in this isolated fixture before Worker acceptance.
  const bindings = await getBindings()
  assert.ok(bindings.NEXT_TAG_CACHE_D1, 'The isolated fixture needs a D1 tag-cache binding')
  await bindings.NEXT_TAG_CACHE_D1.prepare(
    'CREATE TABLE IF NOT EXISTS revalidations (tag TEXT NOT NULL, revalidatedAt INTEGER NOT NULL, stale INTEGER, expire INTEGER default NULL, UNIQUE(tag) ON CONFLICT REPLACE)',
  ).run()
  const { getPayload, createLocalReq } = await import('payload')
  const { default: config } = await import('../src/payload.config.js')
  const payload = await getPayload({ config })
  const { migrations } = await import('../src/migrations/index.js')
  assert.ok(migrations.length > 0)
  const migrationArgs = { db: payload.db.drizzle, payload, req: await createLocalReq({}, payload) }
  await migrations[0].up(migrationArgs)
  assert.equal(migrations.length, 3)
  await verifyEditorialMigration(migrations[1], migrationArgs)
  for (const migration of migrations.slice(2)) await migration.up(migrationArgs)
  const admin = await payload.create({ collection: 'users', data: {
    email: fixture.email, password: fixture.password, role: 'admin',
  } })
  const login = await payload.login({ collection: 'users', data: { email: fixture.email, password: fixture.password } })
  assert.ok(login.user)
  assert.equal(login.user.id, admin.id)
  assert.ok(login.token)
  const editor = await verifyUserAccess(payload, admin)

  const editorial = await verifyEditorialPublication(payload, admin, editor)
  const bytes = Buffer.from(fixture.png, 'base64')
  const media = await payload.create({ collection: 'media', data: { alt: 'Local original' }, file: {
    name: 'local-original.png', data: bytes, mimetype: 'image/png', size: bytes.length,
  } })
  const { R2 } = await getBindings()
  const original = await R2.get('local-original.png')
  assert.ok(original)
  assert.deepEqual(Buffer.from(await original.arrayBuffer()), bytes)
  await R2.put('local-legacy-og.png', bytes, { httpMetadata: { contentType: 'image/png' } })
  await payload.update({ collection: 'media', id: media.id, data: { sizes: { og: {
    filename: 'local-legacy-og.png', width: 1200, height: 630, mimeType: 'image/png', filesize: bytes.length,
  } } } })
  const edited = await payload.update({ collection: 'media', id: media.id, data: { alt: 'Local edited original' } })
  assert.equal(edited.sizes?.og?.filename, 'local-legacy-og.png')
  assert.match(edited.sizes?.og?.url || '', /local-legacy-og\.png/)

  const relatedGuide = await payload.create({ collection: 'legal-guides', data: {
    _status: 'published', title: 'Related local guide', slug: 'related-local', content: richText('Related guide body.'),
  } })
  const guide = await payload.create({ collection: 'legal-guides', data: {
    _status: 'published', title: 'Local legal guide', slug: 'published-local', content: richText('Local legal guide body.'),
    featuredImage: media.id, relatedGuides: [relatedGuide.id],
  } })
  const practice = await payload.create({ collection: 'practice-areas', data: {
    title: 'Local practice', slug: 'local-practice', description: richText('Local practice body.'), featuredImage: media.id,
    keyServices: [{ title: 'Local service', description: 'Local service description' }],
    faq: [{ question: 'Local question?', answer: 'Local answer.' }],
  } })
  const insight = await payload.create({ collection: 'insights', data: {
    _status: 'published', title: 'Local insight', slug: 'published-local', content: richText('Local insight body.'),
    publishedDate: '2026-01-01T00:00:00.000Z', category: 'investor', targetAudience: 'investor',
    practiceArea: practice.id, featuredImage: media.id, tags: [{ tag: 'local' }],
  } })
  const nationality = await payload.create({ collection: 'nationality-guides', data: {
    title: 'Local Canadian guide', slug: 'local-canada', country: 'Canada',
    content: richText('Local country-specific guide body.'), relatedInsights: [insight.id],
    keyTopics: [{ topic: 'Local topic', description: 'Local description' }], featuredImage: media.id,
  } })
  const guideRead = await payload.findByID({ collection: 'legal-guides', id: guide.id, depth: 2, overrideAccess: false })
  assert.ok(JSON.stringify(guideRead.content).includes('Local legal guide body.'))
  assert.equal(typeof guideRead.relatedGuides?.[0] === 'object' && guideRead.relatedGuides[0].id, relatedGuide.id)
  const nationalityRead = await payload.findByID({ collection: 'nationality-guides', id: nationality.id, depth: 2, overrideAccess: false })
  assert.equal(nationalityRead.country, 'Canada')
  assert.equal(typeof nationalityRead.relatedInsights?.[0] === 'object' && nationalityRead.relatedInsights[0].id, insight.id)
  const insightRead = await payload.findByID({ collection: 'insights', id: insight.id, depth: 1, overrideAccess: false })
  assert.equal(typeof insightRead.practiceArea === 'object' && insightRead.practiceArea?.id, practice.id)
  await payload.updateGlobal({ slug: 'profile', data: { name: 'Local professional', portrait: media.id } })
  assert.equal((await payload.findGlobal({ slug: 'profile', overrideAccess: false })).name, 'Local professional')

  await payload.updateGlobal({ slug: 'contact-settings', data: {
    enabled: true, turnstileSiteKey: '1x00000000000000000000AA', notificationEmail: 'staff@example.invalid',
    previewHostnames: ['example.com', 'localhost', '127.0.0.1'],
  } })
  const contact = await payload.create({ collection: 'contact-submissions', overrideAccess: false, user: admin, data: {
    name: 'Local visitor', email: 'visitor@example.invalid', phone: '0900000000', country: 'Canada',
    matterType: 'corporate', message: 'Local international question', status: 'new',
    sourceUrl: 'https://example.invalid/contact', acceptLanguage: 'en-CA', userAgent: 'local-fixture',
  } })
  assert.equal(contact.status, 'new')
  assert.equal(contact.country, 'Canada')
  assert.equal(contact.matterType, 'corporate')
  assert.equal(contact.sourceUrl, 'https://example.invalid/contact')
  await assert.rejects(payload.find({ collection: 'contact-submissions', overrideAccess: false }))
  await assert.rejects(payload.find({ collection: 'contact-submissions', overrideAccess: false, user: editor }))
  await assert.rejects(payload.update({ collection: 'contact-submissions', id: contact.id,
    overrideAccess: false, user: editor, data: { status: 'closed' } }))
  await payload.update({ collection: 'contact-submissions', id: contact.id,
    overrideAccess: false, user: admin, data: { status: 'reviewed' } })
  assert.equal((await payload.findByID({ collection: 'contact-submissions', id: contact.id,
    overrideAccess: false, user: admin })).status, 'reviewed')
  assert.equal((await payload.db.drizzle.$client.prepare('PRAGMA foreign_key_check').all()).results.length, 0)

  mkdirSync(stateDirectory, { recursive: true })
  writeFileSync(stateDirectory + '/fixture.json', JSON.stringify({ stateDirectory, guideId: guide.id,
    practiceId: practice.id, insightId: insight.id, mediaId: media.id, editorial }, null, 2) + '\n')
  console.log('PASS: D1 migrations/login, user permissions, Lexical guides/relations, private international contacts, and root-level R2 media')
  console.log('Preview state directory: ' + stateDirectory)
} catch (error) {
  failed = true
  console.error(error)
} finally {
  await disposeBindings()
}
process.exitCode = failed ? 1 : 0
