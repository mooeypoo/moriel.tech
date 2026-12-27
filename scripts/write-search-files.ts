// Writes sitemap.xml for search engines and llms.txt for AI assistants, from the finished pages.
import { renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { builtPages, decode } from './built-pages.ts'

const site = process.argv[2] ?? '.output/public'
// Nuxt's empty page for sites that are built in the browser. This one isn't, and search engines could list it.
rmSync(join(site, '200.html'), { force: true })
// Hosts show 404.html for every address without a page. It's pages/[...lost].vue.
renameSync(join(site, 'lost.html'), join(site, '404.html'))
const found = (html: string, pattern: RegExp) => decode(pattern.exec(html)?.[1] ?? '')
const pages = builtPages(site).flatMap(({ path, html }) => {
  // Only pages with an address of their own. The thank-you and error pages have none.
  const url = found(html, /<link rel="canonical" href="([^"]+)"/)
  return url ? [{ path, url, title: found(html, /<meta property="og:title" content="([^"]*)"/), about: found(html, /<meta name="description" content="([^"]*)"/) }] : []
})
const escape = (url: string) => url.replaceAll('&', '&amp;')
writeFileSync(join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${escape(p.url)}</loc></url>`).join('\n')}
</urlset>
`)

const list = (title: string, chosen: typeof pages) => `## ${title}\n\n${chosen.map(p => `- [${p.title}](${p.url}): ${p.about}`).join('\n')}\n`
const inside = (folder: string) => pages.filter(p => p.path.startsWith(`/${folder}/`))
const home = pages.find(p => p.path === '/')!
writeFileSync(join(site, 'llms.txt'), [
  `# ${home.title}\n\n> ${home.about}\n`,
  list('Pages', pages.filter(p => p !== home && p.path.lastIndexOf('/') === 0)),
  list('Projects', inside('projects')),
  list('Talks and podcasts', inside('talks')),
].join('\n'))
console.log(`Search: ${pages.length} pages in sitemap.xml and llms.txt.`)
