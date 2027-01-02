import { expect, test, type Page } from '@playwright/test'
import { approvedSource, countedAddress, isAllowed, youtubeKind } from '../analytics/events'

/** Words that must never reach Plausible, wherever somebody puts them. */
const SECRET = 'canary-7f3a'
const LOCAL = 'http://localhost:4173'
interface Sent { n: string, u: string, r?: string | null, p?: Record<string, string>, d: string }

/**
 * Opens the built site under its real address, without the internet, and collects what it would send.
 * `on` is what the build writes into the page when COUNT_VISITS=on.
 */
async function live(tab: Page, { on = true, plausible = 'works', host = 'moriel.tech' } = {}) {
  const sent: Sent[] = []
  const raw: string[] = []
  // Plausible ignores automated browsers, unless this is set.
  await tab.addInitScript(() => { Object.assign(window, { __plausible: true }) })
  await tab.route(/.*/, async (route) => {
    const url = new URL(route.request().url())
    if (url.hostname === 'plausible.io') {
      raw.push(JSON.stringify(await route.request().allHeaders()) + route.request().postData())
      sent.push(route.request().postDataJSON())
      return plausible === 'works' ? route.fulfill({ status: 202, body: 'ok' }) : route.abort()
    }
    if (url.hostname !== host) return route.fulfill({ contentType: 'text/html', body: 'another site' })
    // Node's own fetch: a page that moves on throws away the browser's.
    const response = await fetch(LOCAL + url.pathname + url.search)
    const type = response.headers.get('content-type') ?? ''
    const body = Buffer.from(await response.arrayBuffer())
    const page = on && type.includes('html') ? body.toString().replace('<head>', '<head><meta name="count-visits" content="on">') : body
    // Nobody is waiting for the answer anymore when the page has moved on.
    await route.fulfill({ status: response.status, contentType: type, body: page }).catch(() => undefined)
  })
  const names = () => sent.map(s => s.n).filter(n => n !== 'engagement')
  const open = async (path: string, referer?: string) => {
    await tab.goto(`https://${host}${path}`, { referer })
    await tab.waitForFunction(() => (window as any).useNuxtApp?.().isHydrating === false)
  }
  return { sent, raw, names, open, of: (n: string) => sent.filter(s => s.n === n) }
}

test('only listed events, details and values are allowed', () => {
  expect(isAllowed('Invite Clicked', { place: 'hero' })).toBe(true)
  expect(isAllowed('Portfolio Viewed')).toBe(true)
  for (const [name, details] of [
    ['Invite Clicked', {}], ['Invite Clicked', { place: SECRET }], ['Invite Clicked', { place: 'hero', email: SECRET }],
    ['Invite Clicked', { email: 'hero' }], [SECRET, {}], ['toString', {}], ['Portfolio Viewed', { constructor: 'x' }],
  ] as const) expect(isAllowed(name, details as Record<string, string>), `${name} ${JSON.stringify(details)}`).toBe(false)
})

test('addresses lose everything private, and sources are only well-known sites', () => {
  const paths = ['/', '/talks', '/talks/wait-tahw']
  expect(countedAddress(`/talks/?q=${SECRET}#${SECRET}`, paths)).toBe('https://moriel.tech/talks')
  expect(countedAddress('/', paths)).toBe('https://moriel.tech/')
  expect(countedAddress(`/talks/${SECRET}`, paths)).toBeUndefined()
  expect(approvedSource(`https://dddnd.app/share?x=${SECRET}`)).toBe('https://dddnd.app/')
  expect(approvedSource('https://www.google.co.uk/')).toBe('https://google.com/')
  for (const odd of ['', 'dddnd.app', `https://${SECRET}.example/`, 'https://dddnd.app.evil.example/', 'https://google.evil/', 'https://blog.moriel.tech/']) expect(approvedSource(odd), odd).toBeNull()
})

test('nothing is counted unless the build turned it on, and only at the real address', async ({ page, browser }) => {
  const off = await live(page, { on: false })
  await off.open('/')
  await page.waitForTimeout(1500)
  expect(off.sent).toEqual([])
  const other = await (await browser.newContext()).newPage()
  const preview = await live(other, { host: 'deploy-preview-1--morieltech.netlify.app' })
  await preview.open('/')
  await other.waitForTimeout(1500)
  expect(preview.sent).toEqual([])
  await other.context().close()
})

test('the way from the homepage to the form is counted, step by step, without anything private', async ({ page, context }) => {
  const { sent, raw, names, open, of } = await live(page)
  await open(`/?utm_source=${SECRET}&email=${SECRET}#${SECRET}`, `https://dddnd.app/${SECRET}?x=${SECRET}`)
  await expect.poll(names).toEqual(['pageview', 'Portfolio Viewed', 'Invite Visible'])
  await page.locator('#talks').scrollIntoViewIfNeeded()
  await page.locator('[aria-labelledby="talks"] h3 a').first().scrollIntoViewIfNeeded()
  await expect.poll(() => of('Talks Visible').length).toBe(1)
  await page.locator('.hero').getByRole('link', { name: 'Invite me to speak' }).click()
  await expect.poll(() => of('pageview').map(s => s.u)).toEqual(['https://moriel.tech/', 'https://moriel.tech/speaking'])
  expect(of('Invite Clicked')).toMatchObject([{ p: { place: 'hero' }, u: 'https://moriel.tech/' }])

  // A choice alone isn't a start. The first answer is, once, whatever it says.
  await page.getByRole('radio', { name: 'Podcast or interview' }).check()
  expect(of('Speaking Contact Started')).toEqual([])
  await page.getByLabel('Your name').fill(SECRET)
  await page.getByLabel('Your email').fill(`${SECRET}@example.com`)
  await expect.poll(() => of('Speaking Contact Started').map(s => s.p)).toEqual([{ kind: 'podcast' }])

  await page.evaluate(() => dispatchEvent(new Event('blur')))
  expect(sent.every(s => s.d === 'moriel.tech' && /^https:\/\/moriel\.tech\/(speaking)?$/.test(s.u))).toBe(true)
  expect(sent.filter(s => s.n !== 'engagement').every(s => s.r === 'https://dddnd.app/')).toBe(true)
  expect(raw.join('\n')).not.toContain(SECRET)
  expect(raw.join('\n')).not.toMatch(/"cookie"/i)
  expect(await context.cookies()).toEqual([])
  expect(await page.evaluate(() => [Object.keys(localStorage), Object.keys(sessionStorage)])).toEqual([[], ['vue-router:scroll']])
})

test('each page is counted once, and private or missing pages never are', async ({ page }) => {
  const { open, of, sent } = await live(page)
  await open('/about')
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Talks' }).click()
  await expect.poll(() => of('pageview').length).toBe(2)
  expect(of('Section Selected').map(s => s.p)).toEqual([{ section: 'talks' }])
  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' }).click()
  await expect(page.locator('h1')).toHaveText('What this site knows about you')
  await page.goBack()
  await expect.poll(() => of('pageview').map(s => new URL(s.u).pathname)).toEqual(['/about', '/talks', '/talks'])
  expect(of('Portfolio Viewed')).toHaveLength(1)

  const before = sent.length
  await open(`/talks/${SECRET}`)
  await open('/privacy')
  await page.waitForTimeout(1300)
  expect(sent.slice(before).filter(s => s.n !== 'engagement')).toEqual([])
  expect(sent.map(s => s.u).join()).not.toMatch(/privacy|canary/)
})

test('seen means half of it, for a whole second, in the tab somebody looks at', async ({ page }) => {
  const { open, of } = await live(page)
  const show = (state: string) => page.evaluate((state) => {
    Object.defineProperty(document, 'visibilityState', { value: state, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  }, state)
  await page.addInitScript(() => Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }))
  await open('/')
  await page.waitForTimeout(1400)
  expect(of('Invite Visible')).toEqual([])
  await show('visible')
  await page.waitForTimeout(400)
  await show('hidden')
  await page.waitForTimeout(1200)
  expect(of('Invite Visible'), 'the second starts over').toEqual([])
  await show('visible')
  await expect.poll(() => of('Invite Visible').length).toBe(1)
})

for (const era of ['1989', '1992', '1997', '2000', '2012', '2018', 'future']) {
  test(`${era} counts the same things as today`, async ({ page }) => {
    const { open, of } = await live(page)
    await open(`/?era=${era}`)
    await expect(page.locator(`[data-era="${era}"]`)).toBeVisible()
    await page.locator('.r-latest a[href^="/talks/"]').first().scrollIntoViewIfNeeded()
    await expect.poll(() => of('Talks Visible').length).toBe(1)
    await page.locator('.r-invite a[href="/speaking"]').scrollIntoViewIfNeeded()
    await expect.poll(() => of('Invite Visible').some(s => s.p?.place === 'band')).toBe(true)
    await page.locator('.r-invite a[href="/speaking"]').click()
    await expect.poll(() => of('Invite Clicked').map(s => s.p)).toEqual([{ place: 'band' }])
    await expect.poll(() => of('pageview').map(s => s.u)).toEqual(['https://moriel.tech/', 'https://moriel.tech/speaking'])
  })
}

test('talks, the blog and the time slider are counted by what was pressed', async ({ page }) => {
  const { open, of } = await live(page)
  await open('/talks/wait-tahw')
  await page.locator('.video > a').click()
  await expect(page.locator('.video iframe')).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}\?/)
  expect(of('Talk Opened').map(s => s.p)).toEqual([{ place: 'talk', way: 'play' }])
  expect(of('Video Started').map(s => s.p)).toEqual([{ place: 'talk' }])
  expect(of('YouTube Link Clicked')).toEqual([])
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Blog' }).click()
  await expect.poll(() => of('Writing Link Clicked').map(s => s.p)).toEqual([{ kind: 'index', place: 'menu' }])
  for (const way of ['earlier', 'later', 'earlier']) await page.getByRole('button', { name: `Go to ${way === 'earlier' ? 'an' : 'a'} ${way} web` }).click()
  await expect.poll(() => of('Timeline Used').length).toBe(1)
})

test('playing a video here and leaving for YouTube are counted apart', async ({ page, context }) => {
  expect(['https://youtu.be/xpumLsaAWGw', 'https://www.youtube.com/watch?v=x', 'https://www.youtube.com/@MorielTech', 'https://youtube.com/playlist?list=x', 'https://youtube.com.evil.example/watch'].map(u => youtubeKind(new URL(u))))
    .toEqual(['video', 'video', 'channel', 'channel', undefined])
  const { open, of } = await live(page)
  await open('/videos')
  // Another tab is YouTube itself, so nothing plays here.
  const [tab] = await Promise.all([context.waitForEvent('page'), page.locator('.video > a').click({ modifiers: ['ControlOrMeta'] })])
  await tab.close()
  await expect.poll(() => of('YouTube Link Clicked').map(s => s.p)).toEqual([{ kind: 'video', place: 'page' }])
  expect(of('Video Started')).toEqual([])
  await page.locator('.video > a').click()
  await expect.poll(() => of('Video Started').map(s => s.p)).toEqual([{ place: 'videos' }])
  const [channel] = await Promise.all([context.waitForEvent('page'), page.getByRole('contentinfo').getByRole('link', { name: 'YouTube' }).click({ modifiers: ['ControlOrMeta'] })])
  await channel.close()
  await expect.poll(() => of('YouTube Link Clicked').map(s => s.p).at(-1)).toEqual({ kind: 'channel', place: 'footer' })
  expect(of('YouTube Link Clicked')).toHaveLength(2)
  expect(of('Talk Opened')).toEqual([])
})

test('the site works the same when Plausible is blocked', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  const { open } = await live(page, { plausible: 'blocked' })
  await open('/')
  await page.locator('.hero').getByRole('link', { name: 'Invite me to speak' }).click()
  await expect(page).toHaveURL('https://moriel.tech/speaking')
  await expect(page.getByLabel('Your name')).toBeVisible()
  expect(errors).toEqual([])
})
