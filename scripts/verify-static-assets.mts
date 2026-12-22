import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {renderToStaticMarkup} from 'react-dom/server'
import {createElement} from 'react'
import {IMAGES} from '../src/lib/images.js'
import Flag from '../src/components/ui/Flag.js'

const manifest=JSON.parse(await readFile('docs/static-asset-sources.json','utf8'))
for(const item of manifest.items){
  const bytes=await readFile('public'+item.path)
  assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256)
  if(item.imageKey)assert.equal(IMAGES[item.imageKey as keyof typeof IMAGES].cdn,item.path)
  if(item.flagCode){
    const html=renderToStaticMarkup(createElement(Flag,{code:item.flagCode,size:500}))
    assert.ok(html.includes('src="'+item.path+'"'))
    assert.ok(!html.includes('flagcdn.com'))
  }
}
assert.ok(renderToStaticMarkup(createElement(Flag,{emoji:'\u{1f1fa}\u{1f1f8}'})).includes('/images/flags/us.svg'))
assert.equal(renderToStaticMarkup(createElement(Flag,{code:'../secret'})),'')
assert.equal(renderToStaticMarkup(createElement(Flag,{code:'zz'})),'')
console.log('PASS: every packaged artwork/flag hash, local image mapping, emoji flag and unknown-code handling')
