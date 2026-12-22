import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

// Capture the reviewed pre-migration revision once; never replace its snapshot.
const source = path.resolve(process.argv[2] || '.')
const expectedCommit = '995642e99a50efc5c18147a670deebfa50b09c63'
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: source, encoding: 'utf8' }).trim()
assert.equal(commit, expectedCommit, 'Capture must use the pre-publication source revision')
const destination = path.join(source, 'scripts/legacy-editorial.json')
assert.equal(existsSync(destination), false, 'Preserve the existing snapshot')
const files = ['src/data/insights.ts', 'src/data/insights-investors.ts', 'src/data/insights-expats.ts',
  'src/data/insights-lawfirms.ts', 'src/data/insights-industry.ts', 'src/data/insights-index.ts',
  'src/app/(frontend)/vietnam-legal-system-guide/[slug]/page.tsx', 'src/scripts/import-content.ts']
const sourceFiles = files.map(file => ({ path: file,
  sha256: createHash('sha256').update(readFileSync(path.join(source, file))).digest('hex') }))
const { articlesData, DEFAULT_AUTHOR } = await import(pathToFileURL(path.join(source, 'src/data/insights.ts')).href)
const { articlesIndex } = await import(pathToFileURL(path.join(source, 'src/data/insights-index.ts')).href)
const guidePath = path.join(source, files[6])
const sourceText = readFileSync(guidePath, 'utf8')
const ast = ts.createSourceFile(guidePath, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
let initializer: ts.Expression | undefined
ts.forEachChild(ast, node => {
  if (ts.isVariableStatement(node)) for (const declaration of node.declarationList.declarations) {
    if (declaration.name.getText(ast) === 'guidesData') initializer = declaration.initializer
  }
})
assert.ok(initializer && ts.isObjectLiteralExpression(initializer))
const guides = runInNewContext('(' + initializer.getText(ast) + ')', {}, { timeout: 1000 })
assert.equal(Object.keys(articlesData).length, 20)
assert.equal(Object.keys(guides).length, 7)
const snapshot = { sourceCommit: commit, sourceFiles, defaultAuthor: DEFAULT_AUTHOR,
  articles: articlesData, archiveEntries: articlesIndex, guides,
  note: 'Unreviewed legacy material. Import as drafts only; existing CMS records require comparison. Guide text is captured from the public route, not the older divergent seed script.' }
writeFileSync(destination, JSON.stringify(snapshot, null, 2) + '\n', { flag: 'wx' })
console.log('Preserved 20 articles, seven guides, archive metadata and source hashes: ' + destination)
