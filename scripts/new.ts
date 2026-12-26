// npm run new project "My project"   or   npm run new talk "My talk"
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const [kind, ...words] = process.argv.slice(2)
const name = words.join(' ').trim()
const slug = name.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

if ((kind !== 'project' && kind !== 'talk') || !slug) {
  console.error('Use it like this:\n  npm run new project "My project"\n  npm run new talk "My talk"')
  process.exit(1)
}
const file = `content/${kind}s/${slug}.md`
if (existsSync(file)) {
  console.error(`${file} already exists.`)
  process.exit(1)
}
const title = kind === 'talk' ? name.replaceAll('"', '\\"') : JSON.stringify(name)
writeFileSync(file, readFileSync(`content/${kind}s/_template.md`, 'utf8').replace('NAME', () => title).replace('DATE', new Date().toISOString().slice(0, 10)))
console.log(`Created ${file}. Fill it in, and it's on the site.`)
