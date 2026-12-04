import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { DEFAULT_FLOOR, score } from '../src/services/ecoScoring.js'
import { rooms } from '../src/data/rooms.js'

const root = new URL('../dist/', import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('.vite/manifest.json', root)))
const pageNames = ['Home', 'Technology', 'Environment', 'Medicine', 'Space', 'Future']

// Follow static imports and emitted assets. Dynamic imports are visited only when
// their room is reached, so shared files are charged at their first use.
function collect(key, files = new Set(), visited = new Set()) {
  if (visited.has(key)) return files
  visited.add(key)
  const chunk = manifest[key]
  if (!chunk) throw new Error('Manifest entry missing: ' + key)
  for (const file of [chunk.file, ...(chunk.css ?? []), ...(chunk.assets ?? [])]) files.add(file)
  for (const dependency of chunk.imports ?? []) collect(dependency, files, visited)
  return files
}

const sizes = new Map()
function fileSize(file) {
  if (!sizes.has(file)) {
    const bytes = readFileSync(new URL(file, root))
    sizes.set(file, { raw: bytes.length, gzip: gzipSync(bytes).length })
  }
  return sizes.get(file)
}
function sum(files, kind) {
  return [...files].reduce((bytes, file) => bytes + fileSize(file)[kind], 0)
}
const shell = collect('index.html', new Set(['index.html']))
const seen = new Set()
let previousRaw = null
let previousGzip = null
const rows = rooms.map((room, index) => {
  const files = collect('src/pages/' + pageNames[index] + '.jsx', new Set(shell))
  const incremental = [...files].filter(file => !seen.has(file))
  incremental.forEach(file => seen.add(file))
  const standalone = { raw: sum(files, 'raw'), gzip: sum(files, 'gzip') }
  const raw = { transferred: sum(incremental, 'raw'), complete: true }
  const gzip = { transferred: sum(incremental, 'gzip'), complete: true }
  const rawResult = score(raw, previousRaw)
  const gzipResult = score(gzip, previousGzip)
  const row = { room: room.name, path: room.path, standalone, newRawBytes: raw.transferred, newGzipBytes: gzip.transferred,
    rawResult, gzipResult, files: incremental.map(file => ({ file, ...fileSize(file) })) }
  previousRaw = raw
  previousGzip = gzip
  return row
})

const summary = '# Production asset budget\n\n'
  + 'Canonical order with each file charged on first use. Standalone totals include the shared shell. Gzip sizes use independently compressed files and exclude HTTP headers. The raw and gzip results model asset payloads, while the browser tracker observes real transfers.\n\n'
  + 'Floor: ' + DEFAULT_FLOOR + ' bytes.\n\n'
  + '| Room | Standalone raw B | New raw B | New gzip B | Raw result | Gzip result |\n|---|---:|---:|---:|---|---|\n'
  + rows.map(row => '| ' + [row.room, row.standalone.raw, row.newRawBytes, row.newGzipBytes, row.rawResult.label, row.gzipResult.label].join(' | ') + ' |').join('\n')
  + '\n\n## Files charged to each room\n\n'
  + rows.map(row => '### ' + row.room + '\n\n' + row.files.map(f => '- `' + f.file + '` (' + f.raw + ' raw B / ' + f.gzip + ' gzip B)').join('\n')).join('\n\n') + '\n'

writeFileSync(new URL('../docs/asset-budget.md', import.meta.url), summary)
writeFileSync(new URL('../docs/asset-budget.json', import.meta.url), JSON.stringify({ floor: DEFAULT_FLOOR, rows }, null, 2) + '\n')
console.table(rows.map(({ room, newRawBytes, newGzipBytes, rawResult }) => ({ room, newRawBytes, newGzipBytes, result: rawResult.label })))
if (rows.some(row => row.rawResult.tone === 'bad' || row.gzipResult.tone === 'bad')) process.exitCode = 1
