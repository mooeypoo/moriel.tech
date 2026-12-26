// Checks every content file and says what to fix, in which file. Runs before `dev` and `build`, because
// Nuxt Content itself publishes invalid files without complaining (see docs/adr/0001-stack.md).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import type { z } from 'zod'
import { pageSchema, projectSchema, siteSchema, speakerSchema, talkSchema, themeSchema } from '../content.schema.ts'

const root = process.argv[2] ?? '.'
const problems: string[] = []
const report = (file: string, message: string) => problems.push(`content/${file}\n    ${message}`)

function check<T extends z.ZodType>(file: string, yaml: string, schema: T): z.infer<T> | undefined {
  let data: unknown
  // Nuxt Content turns an unquoted date into a different kind of value, so read it the same way and ask for quotes.
  try { data = parse(yaml, { customTags: ['timestamp'] }) }
  catch (error) { return void report(file, `is not valid YAML: ${(error as Error).message.split('\n')[0]}`) }
  const known = schema instanceof Object && 'shape' in schema ? Object.keys(schema.shape as object) : []
  for (const key of Object.keys(data as object ?? {})) if (!known.includes(key)) report(file, `${key}: isn't a field we know. Is it a typo?`)
  const result = schema.safeParse(data)
  if (result.success) return result.data
  for (const issue of result.error.issues) {
    const missing = issue.code === 'invalid_type' && issue.message.endsWith('received undefined')
    report(file, `${issue.path.join('.') || 'file'}: ${missing ? 'is missing' : issue.message}`)
  }
}

function collection<T extends z.ZodType>(folder: string, schema: T) {
  const items = new Map<string, z.infer<T>>()
  for (const name of readdirSync(join(root, 'content', folder)).filter(f => f.endsWith('.md') && !f.startsWith('_'))) {
    const file = `${folder}/${name}`
    if (!/^[a-z0-9-]+\.md$/.test(name)) report(file, 'the file name becomes the address, so use only a-z, 0-9 and "-"')
    const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(root, 'content', file), 'utf8'))?.[1]
    if (front === undefined) report(file, 'must start with settings between two "---" lines')
    else {
      const data = check(file, front, schema)
      if (data) items.set(name.slice(0, -3), data)
    }
  }
  return items
}

const singleton = <T extends z.ZodType>(file: string, schema: T) => check(file, readFileSync(join(root, 'content', file), 'utf8'), schema)

const projects = collection('projects', projectSchema)
const talks = collection('talks', talkSchema)
const themes = collection('themes', themeSchema)
const pages = collection('pages', pageSchema)
const site = singleton('site.yml', siteSchema)
const speaker = singleton('speaker.yml', speakerSchema)

// A file with its own problems is already reported. Don't also claim it doesn't exist.
const exists = (folder: string, slug: string) => existsSync(join(root, 'content', folder, `${slug}.md`))

function checkPicture(file: string, image: string) {
  const path = join(root, 'public', image)
  if (!existsSync(path)) report(file, `the picture public${image} doesn't exist`)
  else if (statSync(path).size > 500_000) report(file, `the picture public${image} is ${Math.round(statSync(path).size / 1000)} KB. Make it smaller than 500 KB; about 1200 pixels wide is enough`)
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (light! + 0.05) / (dark! + 0.05)
}

for (const { file } of speaker?.headshots ?? []) checkPicture('speaker.yml', file)
for (const { title, link } of speaker?.topics ?? []) {
  const [, folder, slug] = /^\/(projects|talks)\/([^/]+)$/.exec(link?.url ?? '') ?? []
  if (link && !(folder ? exists(folder, slug!) : /^https?:\/\//.test(link.url))) report('speaker.yml', `topics: "${title}" links to ${link.url}, which doesn't exist. Use a full address, or one like /talks/name`)
}
for (const [slug, { photo, photoAlt, updated }] of pages) {
  if (photo) checkPicture(`pages/${slug}.md`, photo)
  if (photo && !photoAlt) report(`pages/${slug}.md`, 'photoAlt: is missing. Describe the photo for people who can\'t see it')
  if (slug === 'now' && !updated) report('pages/now.md', 'updated: is missing. Write the date you changed it, like "2026-12-26"')
}

for (const [folder, items] of [['projects', projects], ['talks', talks]] as const) {
  for (const [slug, item] of items) {
    const file = `${folder}/${slug}.md`
    const promo = 'promo' in item ? item.promo : undefined
    if (item.cover && !item.coverAlt) report(file, 'coverAlt: is missing. Describe the cover for people who can\'t see it')
    for (const theme of item.themes) if (!exists('themes', theme)) report(file, `themes: "${theme}" doesn't exist. Choose from: ${[...themes.keys()].join(', ')}`)
    for (const { type, ref } of item.related) {
      const found = type === 'project' ? exists('projects', ref) : type === 'talk' ? exists('talks', ref) : /^https?:\/\//.test(ref)
      if (!found) report(file, `related: "${ref}" ${type === 'project' || type === 'talk' ? `isn't a ${type} we have` : 'must be a full address'}`)
    }
    for (const image of [item.cover, ...(promo?.art ?? []), promo?.popup.icon]) {
      if (image) checkPicture(file, image)
    }
    if (promo && promo.art.length === 1 && !promo.artAlt) report(file, 'promo.artAlt: is missing. Describe the picture for people who can\'t see it')
    if (promo && Math.min(contrast(promo.color, '#170818'), contrast(promo.color, '#111111')) < 4.5) report(file, `promo.color: ${promo.color} is too dark to read. Choose a lighter one`)
  }
}

if (site) {
  for (const { title, themes: used } of site.series) for (const theme of used) if (!exists('themes', theme)) report('site.yml', `series: "${title}" uses the theme "${theme}", which doesn't exist. Choose from: ${[...themes.keys()].join(', ')}`)
  const promotable = [...projects].filter(([, p]) => p.promo && !p.draft).map(([slug]) => slug)
  if (!exists('projects', site.promote) || (projects.has(site.promote) && !promotable.includes(site.promote))) {
    report('site.yml', `promote: "${site.promote}" can't be promoted. Choose from: ${promotable.join(', ')}`)
  }
  for (const [folder, items, list] of [['projects', projects, site.home.projects.featured], ['talks', talks, site.home.talks.featured]] as const) {
    for (const slug of list) {
      if (!exists(folder, slug)) report('site.yml', `home.${folder}.featured: "${slug}" doesn't exist. Choose from: ${[...items.keys()].join(', ')}`)
      else if (items.get(slug)?.draft) report('site.yml', `home.${folder}.featured: "${slug}" is a draft`)
    }
  }
}

if (problems.length) {
  console.error(`\n${problems.length} thing${problems.length > 1 ? 's' : ''} to fix in the content:\n\n${problems.join('\n')}\n`)
  process.exit(1)
}
console.log(`Content is fine: ${projects.size} projects, ${talks.size} talks, ${themes.size} themes.`)
