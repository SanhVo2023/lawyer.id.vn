import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'
import snapshot from './legacy-editorial.json'
import { articlesData, DEFAULT_AUTHOR } from '../src/data/insights'
import { articlesIndex } from '../src/data/insights-index'

const hash = (value: string) => createHash('sha256').update(value).digest('hex')
for (const file of snapshot.sourceFiles) {
  const committed = execFileSync('git', ['show', snapshot.sourceCommit + ':' + file.path], { encoding: 'utf8' })
  const lf = committed.replace(/\r\n/g, '\n')
  assert.ok([hash(committed), hash(lf), hash(lf.replace(/\n/g, '\r\n'))].includes(file.sha256), 'Source hash: ' + file.path)
}
assert.deepEqual(snapshot.articles, JSON.parse(JSON.stringify(articlesData)))
assert.deepEqual(snapshot.archiveEntries, JSON.parse(JSON.stringify(articlesIndex)))
assert.equal(snapshot.defaultAuthor, DEFAULT_AUTHOR)
const guidePath = 'src/app/(frontend)/vietnam-legal-system-guide/[slug]/page.tsx'
const text = execFileSync('git', ['show', snapshot.sourceCommit + ':' + guidePath], { encoding: 'utf8' })
const ast = ts.createSourceFile(guidePath, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
let initializer: ts.Expression | undefined
ts.forEachChild(ast, node => {
  if (ts.isVariableStatement(node)) for (const declaration of node.declarationList.declarations) {
    if (declaration.name.getText(ast) === 'guidesData') initializer = declaration.initializer
  }
})
assert.ok(initializer && ts.isObjectLiteralExpression(initializer))
const original = runInNewContext('(' + initializer.getText(ast) + ')', {}, { timeout: 1000 })
assert.deepEqual(snapshot.guides, JSON.parse(JSON.stringify(original)))
assert.equal(Object.keys(snapshot.articles).length, 20)
assert.equal(Object.keys(snapshot.guides).length, 7)
console.log('PASS: eight source hashes, twenty complete articles, archive metadata, byline and seven original guides match the preserved Git revision')
