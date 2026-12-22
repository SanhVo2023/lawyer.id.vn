import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { fixture } from './worker-fixture.mjs'
import { verifyEditorialWorker } from './verify-editorial-worker.mjs'

const base = new URL(process.argv[2] || 'http://127.0.0.1:8882')
assert.ok(base.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'Only local fixtures are supported')
const stateDirectory = path.resolve(process.argv[3] || '')
assert.ok(stateDirectory.startsWith(path.resolve('.wrangler/integration') + path.sep) || stateDirectory.startsWith(path.join(process.env.LOCALAPPDATA || tmpdir(), 'Apolo', 'state') + path.sep), 'Pass the isolated fixture state directory')
const state = JSON.parse(readFileSync(path.join(stateDirectory, 'fixture.json'), 'utf8'))
// Allow the slow Windows local preview cold starts observed in this workspace.
const request = (route, options = {}) => fetch(new URL(route, base), { ...options, redirect: 'error', signal: AbortSignal.timeout(120000) })
for (const [route, content] of [
  ['/', null], ['/contact', null], ['/privacy-policy', null],
  ['/vietnam-legal-system-guide/court-system', 'Court System'],
  ['/practice-areas/civil-litigation', 'Civil Litigation'],
  ['/insights/top-legal-risks-foreign-investors-vietnam', 'Top 5 Legal Risks'],
]) {
  const response = await request(route)
  assert.equal(response.status, 200, route)
  const html = await response.text()
  assert.ok(html.includes('lang="en"'))
  assert.match(html, /name="robots" content="noindex/)
  if (content) assert.ok(html.includes(content), route)
}
assert.equal((await request('/vietnam-legal-system-guide/nonexistent-local')).status, 404)
assert.match(await (await request('/robots.txt')).text(), /Disallow: \/\s/)
assert.match(await (await request('/sitemap.xml')).text(), /court-system/)
assert.equal((await request('/admin/login')).status, 200)
assert.ok([401, 403].includes((await request('/api/contact-submissions')).status))
for (const filename of ['local-original.png', 'local-legacy-og.png']) {
  const response = await request('/api/media/file/' + filename)
  assert.equal(response.status, 200)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), Buffer.from(fixture.png, 'base64'))
}
const mediaResponse = await request('/api/media/' + state.mediaId)
assert.equal(mediaResponse.status, 200)
const media = await mediaResponse.json()
assert.equal(new URL(media.url).origin, base.origin)
const optimized = await request('/_next/image?url=' + encodeURIComponent(media.url) + '&w=64&q=75')
assert.equal(optimized.status, 200)
assert.match(optimized.headers.get('content-type') || '', /^image\//)

const name = 'Local international contact ' + randomUUID()
const sourceUrl = new URL('/contact', base).href
const submission = await request('/api/contact', { method: 'POST',
  headers: { 'Content-Type': 'application/json', Referer: sourceUrl, 'Accept-Language': 'en-CA', 'User-Agent': 'local-worker-fixture' },
  body: JSON.stringify({ requestId: randomUUID(), token: 'XXXX.DUMMY.TOKEN.XXXX', name, email: 'visitor@example.invalid', phone: '0900000000', country: 'Canada',
    matterType: 'corporate', message: 'Local international question.', company: '', elapsedMs: 3000 }),
})
assert.equal(submission.status, 201, await submission.clone().text())
const saved = await submission.json()
assert.equal(saved.success, true)
assert.ok(Number.isInteger(saved.id) && saved.id > 0)
assert.equal((await request('/api/contact', { method: 'POST', body: 'null' })).status, 415)
const ignored = await request('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: name + '-ignored', email: 'visitor@example.invalid', message: 'Ignored fixture', company: 'Bot field' }) })
assert.equal(ignored.status, 202)
assert.equal((await ignored.json()).success, false)

async function login(email) {
  const response = await request('/api/users/login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: fixture.password }) })
  assert.equal(response.status, 200)
  const result = await response.json()
  assert.ok(result.token)
  return { token: result.token, id: result.user.id }
}
const admin = await login(fixture.email)
const headers = { Authorization: 'JWT ' + admin.token, 'Content-Type': 'application/json' }
const recordResponse = await request('/api/contact-submissions/' + saved.id, { headers })
assert.equal(recordResponse.status, 200)
const record = await recordResponse.json()
for (const [key, value] of Object.entries({ name, country: 'Canada', matterType: 'corporate', sourceUrl,
  acceptLanguage: 'en-CA', userAgent: 'local-worker-fixture', status: 'new' })) assert.equal(record[key], value, key)
const ignoredRecords = await request('/api/contact-submissions?where[name][equals]=' + encodeURIComponent(name + '-ignored'), { headers })
assert.equal((await ignoredRecords.json()).totalDocs, 0)
const editor = await login('editor@example.invalid')
const editorHeaders = { Authorization: 'JWT ' + editor.token, 'Content-Type': 'application/json' }
assert.ok([401, 403].includes((await request('/api/contact-submissions', { headers: editorHeaders })).status))
assert.ok([403, 404].includes((await request('/api/users/' + admin.id, { method: 'PATCH', headers: editorHeaders,
  body: JSON.stringify({ email: 'hijack@example.invalid' }) })).status))

const title = 'Updated legal guide ' + randomUUID()
const edit = await request('/api/legal-guides/' + state.guideId, { method: 'PATCH', headers, body: JSON.stringify({ title, _status: 'published' }) })
assert.equal(edit.status, 200)
const savedGuide = await request('/api/legal-guides/' + state.guideId, { headers })
assert.equal(savedGuide.status, 200)
const guide = await savedGuide.json()
assert.equal(guide.title, title)
assert.ok(JSON.stringify(guide.content).includes('Local legal guide body.'))
const publicGuide = await request('/vietnam-legal-system-guide/published-local')
assert.equal(publicGuide.status, 200)
assert.ok((await publicGuide.text()).includes(title))
await verifyEditorialWorker({ request, headers, state, marker: randomUUID() })
console.log('PASS: English Worker routes, R2 media, private contacts, bot rejection, account permissions, CMS publication and Lexical editing')
