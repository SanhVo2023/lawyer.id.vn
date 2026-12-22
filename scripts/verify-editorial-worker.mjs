import assert from 'node:assert/strict'

export async function verifyEditorialWorker({ request, headers, state, marker }) {
  const json = async (route, method, data) => {
    const response = await request(route, { method, headers, ...(data ? { body: JSON.stringify(data) } : {}) })
    assert.ok(response.ok, method + ' ' + route + ': ' + response.status + (response.ok ? '' : ' ' + await response.text()))
    return response.json()
  }
  for (const collection of ['insights','legal-guides']) {
    for (const draft of [false, true]) {
      const response = await request('/api/' + collection + '?draft=' + draft + '&depth=3&limit=100')
      assert.equal(response.status, 200)
      const result = await response.json()
      assert.ok(result.docs.every(doc => doc._status === 'published'))
      assert.doesNotMatch(JSON.stringify(result), /PRIVATE/)
      assert.ok([401,403,404].includes((await request('/api/' + collection + '/900?draft=' + draft)).status))
    }
    assert.ok([401,403].includes((await request('/api/' + collection + '/versions')).status))
    assert.equal((await request('/api/' + collection + '/versions', { headers })).status, 200)
  }
  for (const [route, collection, filter] of [['/insights','insights','&where[category][equals]=expat'], ['/vietnam-legal-system-guide','legal-guides','']]) {
    const records = await (await request('/api/' + collection + '?depth=0&limit=100' + filter)).json()
    const known = new Set(records.docs.map(doc => doc.slug))
    for (const [page, expected] of [[1,12],[2,records.totalDocs-12],[999,records.totalDocs-12]]) {
      const response = await request(route + '?page=' + page + (filter ? '&category=expat' : ''))
      assert.equal(response.status, 200)
      const html = await response.text()
      const links = new Set([...html.matchAll(/href="([^"]+)"/g)].map(match => match[1]).filter(href => known.has(href.split('/').at(-1))))
      assert.equal(links.size, expected, route + ' page ' + page)
      assert.doesNotMatch(html, /PRIVATE/)
      assert.match(html, /counsel-pagination/)
    }
  }
  const original = state.editorial.articleSlug
  const originalRoute = '/insights/' + original
  const originalHtml = await (await request(originalRoute)).text()
  assert.match(originalHtml, /On this page/)
  assert.match(originalHtml, /id="article-/)
  assert.match(originalHtml, /<strong>/)
  assert.ok(originalHtml.includes('counsel-reading'))
  // A private imported legacy article must never fall back to old source text.
  assert.equal((await request('/insights/buying-property-vietnam-foreigner')).status, 404)

  for (const collection of ['insights','legal-guides']) {
    const prefix = collection === 'insights' ? '/insights' : '/vietnam-legal-system-guide'
    const slug = 'lifecycle-' + collection + '-' + marker
    const approved = 'Approved ' + slug
    const { doc } = await json('/api/' + collection, 'POST', {
      title: 'PRIVATE initial ' + slug, slug, content: { root: { type: 'root', version: 1, direction: null, format: '', indent: 0,
        children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: 'Approved lifecycle body', detail: 0, format: 0, mode: 'normal', style: '' }] }] } },
      ...(collection === 'insights' ? { category: 'investor', publishedDate: '2026-10-19', relatedInsights: [900], meta: { title: 'PRIVATE metadata ' + slug } } : { relatedGuides: [900] }),
    })
    const parentId = collection === 'insights' ? state.editorial.articleId : state.editorial.guideId
    const relationship = collection === 'insights' ? 'relatedInsights' : 'relatedGuides'
    const parentRoute = collection === 'insights' ? originalRoute : '/vietnam-legal-system-guide/court-system'
    const originalParent = await json('/api/' + collection + '/' + parentId + '?depth=0', 'GET')
    try {
      await json('/api/' + collection + '/' + parentId, 'PATCH', { [relationship]: [doc.id], _status: 'published' })
      const hidden = async () => {
        assert.equal((await request(prefix + '/' + slug)).status, 404)
        for (const route of [prefix, '/sitemap.xml', parentRoute]) {
          const html = await (await request(route)).text()
          assert.ok(!html.includes(slug), route + ' must omit private/withdrawn records')
          assert.doesNotMatch(html, /PRIVATE/)
        }
      }
      await hidden()
      await json('/api/' + collection + '/' + doc.id, 'PATCH', { title: approved, meta: { title: approved + ' metadata' }, _status: 'published' })
      if (collection === 'insights') {
        const probe = '</script><script data-editorial-probe>window.editorialProbe=true</script>'
        await json('/api/insights/' + doc.id, 'PATCH', { title: approved + probe, _status: 'published' })
        const html = await (await request(prefix + '/' + slug)).text()
        assert.ok(!html.includes('<script data-editorial-probe>'), 'CMS text must not escape the JSON-LD script')
        assert.ok(html.includes('\\u003c/script>'), 'JSON-LD escapes opening angle brackets')
        await json('/api/insights/' + doc.id, 'PATCH', { title: approved, _status: 'published' })
      }
      let response = await request(prefix + '/' + slug)
      assert.equal(response.status, 200)
      assert.ok((await response.text()).includes(approved + ' metadata'))
      for (const route of [prefix, '/sitemap.xml', parentRoute]) assert.ok((await (await request(route)).text()).includes(slug), route)
      await json('/api/' + collection + '/' + doc.id + '?draft=true', 'PATCH', { title: 'PRIVATE revision ' + slug, meta: { title: 'PRIVATE metadata ' + slug }, _status: 'draft' })
      for (const route of [prefix + '/' + slug, parentRoute]) {
        const html = await (await request(route)).text()
        assert.ok(html.includes(approved))
        assert.doesNotMatch(html, /PRIVATE/)
      }
      assert.match((await json('/api/' + collection + '/' + doc.id + '?draft=true', 'GET')).title, /PRIVATE revision/)
      await json('/api/' + collection + '/' + doc.id, 'PATCH', { _status: 'draft' })
      await hidden()
      await json('/api/' + collection + '/' + doc.id, 'PATCH', { title: approved + ' revised', meta: { title: approved + ' metadata revised' }, _status: 'published' })
      assert.ok((await (await request(prefix + '/' + slug)).text()).includes(approved + ' revised'))
      await json('/api/' + collection + '/' + doc.id, 'DELETE')
      await hidden()
    } finally {
      await json('/api/' + collection + '/' + parentId, 'PATCH', { [relationship]: originalParent[relationship], _status: 'published' })
      await request('/api/' + collection + '/' + doc.id, { method: 'DELETE', headers })
    }
  }
  // Static service references must also follow editorial withdrawal.
  const target = '/insights/' + state.editorial.articleSlug
  // Discover actual source service slugs from the rendered service index.
  const serviceHtml = await (await request('/practice-areas')).text()
  const serviceRoutes = [...new Set([...serviceHtml.matchAll(/href="(\/practice-areas\/[^"]+)"/g)].map(match => match[1]))]
  const linked = []
  for (const route of serviceRoutes) if ((await (await request(route)).text()).includes(target)) linked.push(route)
  assert.ok(linked.length, 'At least one real service route must link the source article fixture')
  await json('/api/insights/' + state.editorial.articleId, 'PATCH', { _status: 'draft' })
  try {
    for (const route of linked) assert.ok(!(await (await request(route)).text()).includes(target), 'Service must remove withdrawn article: ' + route)
  } finally { await json('/api/insights/' + state.editorial.articleId, 'PATCH', { _status: 'published' }) }
  console.log('PASS: Worker draft/version privacy, archives, metadata, related links, publish/revise/withdraw/republish/delete and service withdrawal')
}
