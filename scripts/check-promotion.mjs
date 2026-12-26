// Stops the build with a readable message when content/site.yml promotes something that can't be promoted.
// M1 grows this into the full content validator.
import { existsSync, readFileSync, readdirSync } from 'node:fs'

const slug = /^promote:\s*["']?([\w-]+)/m.exec(readFileSync('content/site.yml', 'utf8'))?.[1]
const file = `content/projects/${slug}.md`
const canPromote = path => /^promo:\s*$/m.test(readFileSync(path, 'utf8').split(/^---\s*$/m)[1] ?? '')

if (!slug || !existsSync(file) || !canPromote(file)) {
  const options = readdirSync('content/projects').filter(f => f.endsWith('.md') && canPromote(`content/projects/${f}`)).map(f => f.slice(0, -3))
  console.error(`\ncontent/site.yml: "promote: ${slug ?? ''}" doesn't work.\nProjects with a "promo" block: ${options.join(', ')}\n`)
  process.exit(1)
}
