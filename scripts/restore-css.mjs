// Puts back the site styles that were overwritten in apps/web/app/globals.css.
// Run from the repo root:
//   node scripts/restore-css.mjs              (searches git history)
//   node scripts/restore-css.mjs old.css      (uses a copy of the old file)
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const file = 'apps/web/app/globals.css'
const marker = '/* Admin workspace shell */'
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 })

// Plain class names written in the pages and components.
const used = new Set()
const scan = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) scan(path)
    else if (path.endsWith('.tsx')) {
      for (const match of readFileSync(path, 'utf8').matchAll(/className="([^"]+)"/g)) {
        for (const name of match[1].split(/\s+/)) if (name) used.add(name)
      }
    }
  }
}
scan('apps/web/app')
scan('apps/web/components')

const missing = (css) => {
  const defined = new Set([...css.matchAll(/\.([A-Za-z_][\w-]*)/g)].map((match) => match[1]))
  return [...used].filter((name) => !defined.has(name)).length
}

const current = readFileSync(file, 'utf8')
const start = current.indexOf(marker)
if (start === -1) {
  console.error(`"${marker}" is not in ${file}. Nothing was changed.`)
  process.exit(1)
}
const admin = current.slice(start)
const merge = (old) => `${old.split(marker)[0].trimEnd()}\n\n${admin}`

const candidates = []
if (process.argv[2]) {
  candidates.push({ from: process.argv[2], css: readFileSync(process.argv[2], 'utf8') })
} else {
  // Newest first, so the newest of equally complete versions wins.
  for (const hash of git('log', '--all', '--format=%h', '--', file).split('\n').filter(Boolean)) {
    try {
      candidates.push({ from: `commit ${hash}`, css: git('show', `${hash}:${file}`) })
    } catch {
      // The file did not exist in that commit.
    }
  }
}

let best = null
for (const candidate of candidates) {
  const merged = merge(candidate.css)
  const count = missing(merged)
  if (!best || count < best.count) best = { from: candidate.from, merged, count }
}

const before = missing(current)
if (!best || best.count >= before) {
  console.error(`No fuller version of ${file} was found (classes without a style: ${before}). Nothing was changed.`)
  process.exit(1)
}

writeFileSync(file, best.merged)
console.log(`Restored from ${best.from}. Classes without a style: ${before} before, ${best.count} now.`)
console.log(`Check the site, then commit. To undo: git checkout -- ${file}`)
