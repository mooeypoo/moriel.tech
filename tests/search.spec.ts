import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import sharp from 'sharp'

test('every page in the sitemap opens, has one address, and a picture that social sites can show', async ({ request }) => {
  const pages = [...(await (await request.get('/sitemap.xml')).text()).matchAll(/<loc>https:\/\/moriel\.tech(.*?)<\/loc>/g)].map(m => m[1]!)
  expect(pages).toEqual(expect.arrayContaining(['/', '/projects', '/projects/dddnd', '/talks/wait-tahw', '/speaking', '/videos']))
  expect(pages.filter(p => /thanks|404|200|rtl-works/.test(p))).toEqual([])
  const pictures = new Set<string>()
  for (const path of pages) {
    const answer = await request.get(path, { maxRedirects: 0 })
    expect(answer.status(), path).toBe(200)
    const html = await answer.text()
    expect(html.match(/rel="canonical"/g), path).toHaveLength(1)
    expect(html, path).toContain(`<link rel="canonical" href="https://moriel.tech${path}">`)
    for (const name of ['description', 'og:title', 'og:image:alt']) expect(html, `${path} ${name}`).toMatch(new RegExp(`="${name}" content="[^"]`))
    pictures.add(/"og:image" content="https:\/\/moriel\.tech([^"]+)"/.exec(html)![1]!)
  }
  for (const picture of pictures) {
    expect(await sharp(await (await request.get(picture)).body()).metadata(), picture).toMatchObject({ format: 'jpeg', width: 1200, height: 630 })
  }
})

test('search engines learn who this is', async ({ page, request }) => {
  for (const path of ['/', '/about']) {
    await page.goto(path)
    const person = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
    expect(person).toMatchObject({ '@type': 'Person', 'name': 'Moriel Schottlender', 'jobTitle': 'Principal Software Engineer' })
    expect(person.sameAs).toContain('https://github.com/mooeypoo')
  }
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://moriel.tech/sitemap.xml')
  expect(await (await request.get('/llms.txt')).text()).toContain('https://moriel.tech/projects/dddnd')
  expect(await (await request.get('/thanks')).text()).toContain('content="noindex"')
})

/** Runs the link check on a tiny site. */
function checkLinks(home: string) {
  const dir = mkdtempSync(join(tmpdir(), 'links-'))
  try {
    mkdirSync(join(dir, 'talks'))
    writeFileSync(join(dir, 'index.html'), home)
    writeFileSync(join(dir, 'talks.html'), '<h2 id="podcasts">Podcasts</h2>')
    writeFileSync(join(dir, 'a.webp'), '')
    execFileSync('node', ['scripts/check-links.ts', dir], { stdio: 'pipe' })
    return ''
  }
  catch (error) { return String((error as { stderr?: Buffer }).stderr) }
  finally { rmSync(dir, { recursive: true }) }
}

test('a broken link, picture or jump inside the site stops the build', () => {
  expect(checkLinks('<a href="/talks/#podcasts">x</a><img src="/a.webp" srcset="/a.webp 720w"><a href="https://example.com/x">x</a>')).toBe('')
  expect(checkLinks('<a href="/nope">x</a>')).toContain('/nope doesn\'t exist. It\'s on /')
  expect(checkLinks('<img src="/a.webp" srcset="/b.webp 720w">')).toContain('/b.webp')
  expect(checkLinks('<a href="/talks#nope">x</a>')).toContain('/talks#nope goes to a part of the page')
  expect(checkLinks('<meta property="og:image" content="https://moriel.tech/c.jpg">')).toContain('/c.jpg')
})

test('phones get small pictures, and nothing jumps while a project page loads', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.75 })
  const page = await context.newPage()
  const asked: string[] = []
  page.on('request', (r) => { if (r.resourceType() === 'image') asked.push(new URL(r.url()).pathname) })
  await page.route(/\.(webp|jpg)$/, async (route) => { await new Promise(done => setTimeout(done, 300)); await route.continue() })
  await page.addInitScript(() => {
    (window as any).moved = 0
    new PerformanceObserver((list) => { for (const e of list.getEntries()) (window as any).moved += (e as any).value }).observe({ type: 'layout-shift', buffered: true })
  })
  await page.goto('/projects/dddnd', { waitUntil: 'networkidle' })
  expect(await page.evaluate(() => (window as any).moved)).toBeLessThan(0.02)
  expect(asked).toContain('/img/small/dddnd.webp')
  expect(asked).not.toContain('/img/dddnd.webp')
  await context.close()
})
