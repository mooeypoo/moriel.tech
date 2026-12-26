// Checks the links in the finished site.
//   npm run links           links inside the site. A broken one stops the build
//   npm run links:outside   links to other sites. It only warns, because other sites have bad days
import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { builtPages, decode } from './built-pages.ts'

const args = process.argv.slice(2)
const outside = args.includes('--outside')
const site = args.find(a => !a.startsWith('--')) ?? '.output/public'
const HOME = 'https://moriel.tech'
const pages = builtPages(site)
const byPath = new Map(pages.map(p => [p.path, p.html]))
/** Every address, and the pages it's on. */
const links = new Map<string, Set<string>>()
for (const { path, html } of pages) {
  const add = (link: string) => links.set(link, (links.get(link) ?? new Set()).add(path))
  for (const [, tag, rest] of html.replace(/<script\b[\s\S]*?<\/script>/g, '').matchAll(/<(\w+)([^>]*)>/g)) {
    for (const [, name, value] of rest!.matchAll(/\s(href|src|srcset|action|content)="([^"]*)"/g)) {
      const text = decode(value!)
      if (name === 'srcset') for (const one of text.split(',')) add(one.trim().split(/\s/)[0]!)
      // A shared link's picture and address are full addresses of this site.
      else if (name !== 'content' ? tag !== 'base' : text.startsWith(`${HOME}/`)) add(text)
    }
  }
}

if (!outside) {
  const problems: string[] = []
  for (const [link, on] of links) {
    const { origin, pathname, hash } = new URL(link, `${HOME}${[...on][0]}`)
    if (origin !== HOME) continue
    const path = decodeURIComponent(pathname).replace(/(.)\/$/, '$1')
    const file = join(site, path)
    const targets = link.startsWith('#') ? [...on].map(p => byPath.get(p)) : [byPath.get(path)]
    const isFile = existsSync(file) && statSync(file).isFile()
    if (!isFile && targets.includes(undefined)) problems.push(`${link} doesn't exist. It's on ${[...on].join(', ')}`)
    else if (hash && targets.some(html => html && !html.includes(`id="${decodeURIComponent(hash.slice(1))}"`))) problems.push(`${link} goes to a part of the page that doesn't exist. It's on ${[...on].join(', ')}`)
  }
  if (problems.length) {
    console.error(`\nBroken links:\n\n${problems.map(p => `  ${p}`).join('\n')}\n`)
    process.exit(1)
  }
  console.log(`Links: all ${links.size} are fine inside the site.`)
}
else {
  const urls = [...links.keys()].filter(l => /^https?:/.test(l) && !l.startsWith(HOME))
  const warn = (text: string) => console.log(process.env.GITHUB_ACTIONS ? `::warning title=Broken link::${text}` : `  ${text}`)
  let broken = 0
  const unsure: string[] = []
  const check = async (url: string) => {
    // YouTube answers "fine" for deleted videos, so ask its other service.
    const video = /youtube\.com\/watch\?v=/.test(url)
    const ask = video ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : url
    let answer = ''
    for (let tries = 2; tries; tries--) {
      try {
        const { ok, status } = await fetch(ask, { signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } })
        if (ok) return
        answer = String(status)
        if (status === 404 || status === 410 || (video && status < 500)) break
      }
      catch (error) { answer = (error as Error & { cause?: { code?: string } }).cause?.code ?? (error as Error).name }
    }
    if (/^(404|410|ENOTFOUND|ECONNREFUSED|CERT_.*)$/.test(answer) || (video && /^4/.test(answer))) {
      broken++
      warn(`${url} (${answer}), on ${[...links.get(url)!].join(', ')}`)
    }
    else unsure.push(`${url} (${answer})`)
  }
  const queue = [...urls]
  await Promise.all(Array.from({ length: 10 }, async () => { for (let url = queue.pop(); url; url = queue.pop()) await check(url) }))
  console.log(`Links to other sites: ${urls.length} checked, ${broken} broken.${unsure.length ? ` These sites didn't let me check:\n${unsure.map(u => `  ${u}`).join('\n')}` : ''}`)
}
