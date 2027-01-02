import { createServer } from 'node:http'
import { expect, test, type BrowserContext, type Page } from '@playwright/test'

/** Notices every attempt to use a cookie: in headers, in scripts, and what's left at the end. An attempt counts even if it failed. */
async function watchCookies(page: Page, context: BrowserContext) {
  const attempts: string[] = []
  await page.exposeFunction('reportCookie', (how: string) => { attempts.push(how) })
  await page.addInitScript(() => {
    const report = (how: string) => (window as any).reportCookie(`${how} on ${location.host}`)
    const real = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie')!
    Object.defineProperty(document, 'cookie', { get() { report('read'); return real.get!.call(document) }, set(v) { report('write'); real.set!.call(document, v) } })
    const store = (window as any).cookieStore
    for (const name of ['get', 'getAll', 'set', 'delete']) if (store) store[name] = () => { report(`cookieStore.${name}`); return Promise.resolve(null) }
  })
  page.on('response', async (r) => { for (const h of await r.headersArray().catch(() => [])) if (h.name.toLowerCase() === 'set-cookie') attempts.push(`set-cookie from ${new URL(r.url()).host}`) })
  page.on('request', async (r) => { if ((await r.allHeaders().catch(() => ({} as Record<string, string>))).cookie) attempts.push(`cookie sent to ${new URL(r.url()).host}`) })
  return async () => [...attempts, ...(await context.cookies()).map(c => `kept: ${c.name}`)]
}

test('no page tries to use a cookie', async ({ page, context, request }) => {
  test.slow()
  const found = await watchCookies(page, context)
  const paths = [...(await (await request.get('/sitemap.xml')).text()).matchAll(/<loc>https:\/\/moriel\.tech(.*?)<\/loc>/g)].map(m => m[1] || '/')
  expect(paths).toContain('/privacy')
  for (const path of [...paths, '/thanks', '/no-such-page']) await page.goto(path, { waitUntil: 'networkidle' })
  expect(await found()).toEqual([])
})

// Without this, a check that notices nothing would look like a site that does nothing.
test('the cookie check notices cookies, even ones that are deleted right away', async ({ page, context }) => {
  const server = createServer((_, res) => res
    .writeHead(200, { 'content-type': 'text/html', 'set-cookie': ['a=1', 'a=; Max-Age=0'] })
    .end('<script>document.cookie="b=1";document.cookie="b=;max-age=0";cookieStore.set("c","1")</script>'))
  await new Promise<void>(done => server.listen(0, done))
  const found = await watchCookies(page, context)
  const { port } = server.address() as { port: number }
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle' })
  await expect.poll(async () => (await found()).sort()).toEqual([
    `cookieStore.set on localhost:${port}`, `set-cookie from localhost:${port}`, `set-cookie from localhost:${port}`, `write on localhost:${port}`, `write on localhost:${port}`,
  ])
  server.close()
})
