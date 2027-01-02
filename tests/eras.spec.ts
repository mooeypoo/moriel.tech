import { readdirSync, readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import type { Latest } from '../scripts/feeds'

const ERAS = ['1989', '1992', '1997', '2000', '2012', '2018', 'today', 'future']
const PAGES = ['/', '/projects', '/projects/dddnd', '/talks', '/talks/wait-tahw', '/contact', '/about', '/speaking', '/now', '/videos', '/privacy']

const onScreen = (page: Page) => page.locator('[data-era]').getAttribute('data-era')
const slider = (page: Page) => page.getByRole('slider')

/** Opens a page and waits until its era is on screen and the scripts are running. */
async function open(page: Page, path: string, era = 'today') {
  await page.goto(era === 'today' ? path : `${path}?era=${era}`)
  await page.waitForFunction(() => (window as any).useNuxtApp?.().isHydrating === false)
  await expect(page.locator(`[data-era="${era}"]`)).toBeVisible()
}

for (const path of PAGES) {
  test(`${path} works in every era`, async ({ page }) => {
    const problems: string[] = []
    page.on('pageerror', e => problems.push(e.message))
    page.on('console', m => { if (/hydration|mismatch/i.test(m.text())) problems.push(m.text()) })
    await open(page, path)
    const heading = await page.locator('main h1').innerText()

    await slider(page).focus()
    await page.keyboard.press('Home')
    for (const era of ERAS) {
      await expect(page.locator(`[data-era="${era}"]`)).toBeVisible()
      await expect(page.locator('main h1')).toHaveText(heading, { ignoreCase: true })
      await expect(page.locator('main')).toHaveCount(1)
      // The menu, the promotion and the way to book are reachable everywhere.
      for (const name of ['Talks', 'Play DDDnD', /Invite me/]) await expect(page.getByRole('link', { name }).first()).toBeVisible()
      await expect(page.getByRole('navigation', { name: 'Main' }).locator('a[href="https://blog.moriel.tech"]')).toBeVisible()
      await page.keyboard.press('ArrowRight')
    }
    expect(problems).toEqual([])
  })
}

const isDraft = (folder: string, f: string) => /^draft: true/m.test(readFileSync(`content/${folder}/${f}`, 'utf8'))
const files = (folder: string) => readdirSync(`content/${folder}`).filter(f => !f.startsWith('_'))

test('/projects links to every project in every era', async ({ page }) => {
  await open(page, '/projects')
  const names = files('projects').filter(f => !isDraft('projects', f)).map(f => /^title: "?(.*?)"?$/m.exec(readFileSync(`content/projects/${f}`, 'utf8'))![1]!)
  await slider(page).focus()
  await page.keyboard.press('Home')
  for (const era of ERAS) {
    await expect(page.locator(`[data-era="${era}"]`)).toBeVisible()
    for (const name of names) await expect(page.locator('main').getByText(name, { exact: true }).first(), `${name} in ${era}`).toBeVisible()
    await page.keyboard.press('ArrowRight')
  }
})

test('/talks lists every time a talk was given, in every era', async ({ page }) => {
  await open(page, '/talks')
  const total = files('talks').reduce((sum, f) => sum + readFileSync(`content/talks/${f}`, 'utf8').match(/^ {2}- event:/gm)!.length, 0)
  await slider(page).focus()
  await page.keyboard.press('Home')
  for (const era of ERAS) {
    await expect(page.locator(`[data-era="${era}"]`)).toBeVisible()
    await expect(page.locator('main tbody tr')).toHaveCount(total)
    await page.keyboard.press('ArrowRight')
  }
})

test('filters narrow the list, and the address remembers them', async ({ page }) => {
  await open(page, '/talks')
  await page.getByRole('button', { name: 'Podcasts' }).click()
  await expect(page.locator('main tbody tr')).toHaveCount(2)
  await expect(page).toHaveURL(/#podcasts$/)
  await page.reload()
  await expect(page.locator('main tbody tr')).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Podcasts' })).toHaveAttribute('aria-pressed', 'true')

  await open(page, '/projects')
  await page.getByRole('button', { name: 'Games' }).click()
  await expect(page.getByRole('heading', { name: 'DDDnD' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'WikiRealms' })).toHaveCount(0)
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'WikiRealms' })).toBeVisible()
  await expect(page).not.toHaveURL(/#/)
})

test('project cards fill every row, whatever the filter', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, '/projects')
  for (const filter of ['All', 'Experiments', 'Human-centered tools', 'Products', 'Playground']) {
    await page.getByRole('button', { name: filter, exact: true }).click()
    const gaps = await page.locator('.wall').evaluate((wall) => {
      const right = new Map<number, number>()
      for (const li of wall.children) {
        const box = li.getBoundingClientRect()
        right.set(Math.round(box.top), Math.max(right.get(Math.round(box.top)) ?? 0, box.right))
      }
      return [...right.values()].map(r => Math.round(wall.getBoundingClientRect().right - r))
    })
    expect(gaps.every(g => Math.abs(g) <= 1), `${filter}: ${gaps}`).toBe(true)
  }
})

test('words on a colored tile always fit, even the longest tagline', async ({ page }) => {
  for (const width of [1440, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await open(page, '/projects')
    await page.evaluate(() => document.fonts.ready)
    const cut = await page.locator('.pic.words').evaluateAll(tiles => tiles.filter((tile) => {
      const words = tile.firstElementChild!
      const fits = () => words.getBoundingClientRect().height <= tile.getBoundingClientRect().height + 1
      if (!fits()) return true
      // The longest tagline a project can have.
      words.textContent = 'An unusually thorough tagline that uses all of the hundred and twenty characters a project is ever allowed to have here.'
      tile.classList.add('long')
      return !fits()
    }).length)
    expect(cut, `at ${width}px`).toBe(0)
  }
})

test('drafts are nowhere on the site', async ({ request }) => {
  const drafts = ['projects', 'talks'].flatMap(folder => files(folder).filter(f => isDraft(folder, f)).map(f => `/${folder}/${f.slice(0, -3)}`))
  for (const draft of drafts) expect((await request.get(draft)).status(), draft).toBe(404)
  for (const path of ['/', '/projects', '/talks', '/projects/rtl-wtf', '/projects/what-ai-assumes', '/sitemap.xml', '/llms.txt']) {
    const text = await (await request.get(path)).text()
    for (const draft of drafts) expect(text, path).not.toContain(draft)
  }
})

test('the posters move with the buttons and stop at both ends', async ({ page }) => {
  await open(page, '/')
  const next = page.getByRole('button', { name: 'Next project' })
  const place = page.locator('.steps p')
  const total = await page.locator('.posters li').count()
  await expect(page.getByRole('button', { name: 'Previous project' })).toHaveAttribute('aria-disabled', 'true')
  for (let i = 2; i <= total; i++) {
    await next.click()
    await expect(place).toHaveText(`${i} of ${total}`)
  }
  await expect(next).toHaveAttribute('aria-disabled', 'true')
  await expect.poll(async () => {
    const box = (await page.locator('.posters li').last().boundingBox())!
    return box.x >= 0 && box.x + box.width <= page.viewportSize()!.width
  }).toBe(true)
})

// A page may still be fetching ahead when its test ends.
test.afterEach(({ page }) => page.unrouteAll({ behavior: 'ignoreErrors' }))

/** Turns the popup on, or off, in the pages this test opens, whatever site.yml says. So it stays tested while it's off. */
async function setPopup(page: Page, on: boolean) {
  await page.route('**/_payload.json*', async (route) => {
    // Nuxt's format: one long list, where objects hold the places of their values.
    const data = await (await route.fetch()).json() as any[]
    for (const item of data) if (item?.promotePopup !== undefined) item.promotePopup = data.length
    await route.fulfill({ json: [...data, on] })
  })
}

test('the popup stays away while it is turned off', async ({ page }) => {
  await setPopup(page, false)
  await page.clock.install()
  for (const era of ['today', '1997', 'future']) {
    await open(page, '/talks/wait-tahw', era)
    await page.clock.runFor(30000)
    await expect(page.locator('.popup'), era).toHaveCount(0)
  }
})

test('the popup comes once per visit, in the words of the era, and closes', async ({ page }) => {
  await setPopup(page, true)
  await page.clock.install()
  await open(page, '/talks/wait-tahw', '1989')
  const popup = page.locator('.popup')
  await page.clock.runFor(5000)
  await expect(popup).toHaveCount(0)
  await page.clock.runFor(8000)
  await expect(popup).toContainText('BBS Quest')
  await slider(page).focus()
  await page.keyboard.press('End')
  await expect(popup).toContainText('Neural Alert')
  await page.keyboard.press('Escape')
  await expect(popup).toHaveCount(0)
  await page.goto('/talks/wait-tahw')
  await page.clock.runFor(30000)
  await expect(popup).toHaveCount(0)
})

test('the popup never covers a button, the promotion or the contact form', async ({ page }) => {
  await setPopup(page, true)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.install()
  await open(page, '/contact')
  await page.clock.runFor(30000)
  await expect(page.locator('.popup')).toHaveCount(0)
  await open(page, '/') // the "Invite me to speak" button is where the popup would be
  await page.clock.runFor(30000)
  await expect(page.locator('.popup')).toHaveCount(0)
  await page.locator('.themes h3').nth(1).scrollIntoViewIfNeeded()
  await page.clock.runFor(2000)
  await expect(page.locator('.popup')).toContainText('Stakeholder Ping')
  // While it fades in, its colors can't be measured.
  await page.locator('.popup').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  const { violations } = await new AxeBuilder({ page }).include('.popup').analyze()
  expect(violations.flatMap(v => v.nodes.map(n => `${v.id} ${n.target}: ${n.failureSummary}`))).toEqual([])
})

test('a video loads from YouTube only when asked, and it is the one in the picture', async ({ page }) => {
  const asked: string[] = []
  await page.route(/youtube|ytimg/, (route) => { asked.push(route.request().url()); return route.fulfill({ contentType: 'text/html', body: 'video' }) })
  await open(page, '/talks/wait-tahw')
  expect(asked).toEqual([])
  await page.getByRole('link', { name: /Watch Wait, \?tahW: The Twisted Road to Right-to-Left Language Support Strange Loop, 2017$/ }).click()
  await expect(page.locator('iframe')).toBeFocused()
  expect(asked[0]).toContain('youtube-nocookie.com/embed/xpumLsaAWGw')
})

const latest = JSON.parse(readFileSync('content/latest.json', 'utf8')) as Latest

for (const [path, items] of [['/videos', latest.videos], ['/', [...latest.videos.slice(0, 3), ...latest.posts.slice(0, 3)]]] as const) {
  test(`${path} shows the newest items in every era, and loads nothing from YouTube`, async ({ page }) => {
    const asked: string[] = []
    page.on('request', (r) => { if (/youtube|ytimg|blog\.moriel/.test(r.url())) asked.push(r.url()) })
    await open(page, path)
    await slider(page).focus()
    await page.keyboard.press('Home')
    for (const era of ERAS) {
      await expect(page.locator(`[data-era="${era}"]`)).toBeVisible()
      for (const { url } of items) await expect(page.locator(`main a[href="${url}"]`).first(), `${url} in ${era}`).toBeVisible()
      await page.keyboard.press('ArrowRight')
    }
    expect(asked).toEqual([])
  })
}

test('a shared link opens in its era, with one era on the page', async ({ page }) => {
  await open(page, '/projects/dddnd', '1997')
  await expect(page.locator('.r-title')).toBeVisible()
  await expect(page.locator('header.site, .band')).toHaveCount(0)
  await expect(page).toHaveURL(/era=1997/)
})

test('the era survives a reload and moving between pages, and there is a way back', async ({ page }) => {
  await open(page, '/', '2000')
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL(/\/projects\?era=2000/)
  await page.goto('/about')
  await expect(page.locator('[data-era="2000"]')).toBeVisible()
  await page.getByRole('button', { name: 'Back to today' }).click()
  await expect(page.locator('[data-era="today"]')).toBeVisible()
  await expect(page).not.toHaveURL(/era=/)
})

test('today\'s page is hidden while another era loads', async ({ page }) => {
  await page.route('**/_nuxt/*.js', route => route.abort())
  await page.goto('/?era=1997')
  await expect(page.locator('main')).toBeHidden()
})

test('dragging follows the pointer and the slider stays still', async ({ page }) => {
  await open(page, '/')
  const before = (await slider(page).boundingBox())!
  const x = (i: number) => before.x + 10 + (before.width - 20) * i / 7
  const y = before.y + before.height / 2
  await page.mouse.move(x(6), y)
  await page.mouse.down()
  for (const i of [5, 2, 0, 7, 3, 0]) {
    await page.mouse.move(x(i), y, { steps: 4 })
    await expect.poll(() => onScreen(page)).toBe(ERAS[i])
    expect((await slider(page).boundingBox())!.x).toBeCloseTo(before.x, 0)
  }
  await page.mouse.up()
})

// In small groups, so they can run side by side.
const CHECKED = [
  ['/', '/contact', '/projects/plotdevice'],
  ['/projects', '/talks', '/talks/wait-tahw'],
  ['/projects/rtl-wtf', '/projects/techbro-skills', '/talks/when-knowledge-is-free'],
  ['/about', '/speaking', '/now'],
  ['/videos', '/nothing/here'],
]
for (const width of [1440, 390, 320]) {
  for (const era of ERAS) for (const paths of CHECKED) {
    test(`${era} at ${width}px: ${paths.join(' ')} accessible, and no sideways scrolling`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' })
      const page = await context.newPage()
      for (const path of paths) {
        await open(page, path, era)
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} overflows`).toBeLessThanOrEqual(0)
        const { violations } = await new AxeBuilder({ page }).analyze()
        expect(violations.map(v => `${path} ${v.id}: ${v.nodes[0]!.target}`)).toEqual([])
      }
      await context.close()
    })
  }
}

for (const folder of ['talks', 'projects']) {
  test(`every page in ${folder} fits a 320px phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    const own = files(folder).filter(f => !isDraft(folder, f) && !/^detail: false/m.test(readFileSync(`content/${folder}/${f}`, 'utf8')))
    for (const f of own) {
      await page.goto(`/${folder}/${f.slice(0, -3)}`)
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), f).toBeLessThanOrEqual(0)
    }
  })
}

/** Links that open in the wrong place. */
const wrongTabs = (page: Page) => page.evaluate(() => [...document.querySelectorAll('a')]
  .filter(a => (/^http/.test(a.protocol) && a.host !== location.host) !== (a.target === '_blank' && a.getAttribute('aria-describedby') === 'new-tab')).map(a => a.href))

test('links to other sites open in a new tab, on every page', async ({ page, request }) => {
  test.slow() // it opens them all
  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const [, path] of sitemap.matchAll(/<loc>https:\/\/moriel\.tech(.*?)<\/loc>/g)) {
    await open(page, path || '/')
    expect(await wrongTabs(page), path).toEqual([])
  }
})

for (const path of ['/', '/projects/dddnd', '/talks', '/videos', '/about']) {
  test(`links to other sites on ${path} open in a new tab, in every era`, async ({ page }) => {
    await open(page, path)
    await slider(page).focus()
    await page.keyboard.press('Home')
    for (const era of ERAS) {
      await expect(page.locator(`[data-era="${era}"]`)).toBeVisible()
      await expect.poll(() => wrongTabs(page), era).toEqual([])
      await page.keyboard.press('ArrowRight')
    }
  })
}

test('a link to another site opens beside this one, and a link inside the site doesn\'t', async ({ page, context }) => {
  await context.route(url => url.hostname !== 'localhost', route => route.fulfill({ contentType: 'text/html', body: 'another site' }))
  await open(page, '/projects')
  await page.getByRole('link', { name: 'About', exact: true }).first().click()
  await expect(page).toHaveURL(/\/about$/)
  const link = page.locator('main a[href^="https://"]').first()
  await expect(link).toHaveAccessibleDescription('Opens in a new tab')
  const [other] = await Promise.all([context.waitForEvent('page'), link.click()])
  await expect(other.locator('body')).toHaveText('another site')
  await expect(page).toHaveURL(/\/about$/)
  expect(context.pages()).toHaveLength(2)
})

test('the credits link lands on the credits', async ({ page }) => {
  await open(page, '/')
  await page.getByRole('link', { name: 'Credits and thanks' }).click()
  await expect(page.locator('#credits-and-thanks')).toBeInViewport()
})

const FIELDS = ['form-name', 'era', 'subject', 'bot-field', 'type', 'event', 'event-url', 'dates', 'place', 'city', 'travel', 'audience', 'topic', 'show', 'show-url', 'show-audience', 'show-topic', 'recording-date', 'show-format', 'fullname', 'email', 'message']

for (const path of ['/contact', '/speaking']) {
  test(`the form on ${path} reaches Netlify complete, without scripts`, async ({ request }) => {
    const html = await (await request.get(path)).text()
    expect(html).toContain('data-netlify="true"')
    for (const name of FIELDS) expect(html).toContain(`name="${name}"`)
  })
}

/** Catches what the form sends, so nothing leaves the computer. */
async function catchForm(page: Page) {
  const sent: URLSearchParams[] = []
  await page.route('**/thanks', (route) => {
    if (route.request().method() !== 'POST') return route.continue()
    sent.push(new URLSearchParams(route.request().postData()!))
    return route.fulfill({ contentType: 'text/html', body: 'sent' })
  })
  return sent
}

test('the form asks what fits, and names the email after the event', async ({ page }) => {
  const sent = await catchForm(page)
  await open(page, '/speaking', '1997')
  await expect(page.getByRole('radio', { name: 'Speaking at an event' })).toBeChecked()
  await expect(page.getByLabel('Show name')).toBeHidden()
  await page.getByLabel('Event name').fill('DDD Europe 2027')
  await page.getByRole('radio', { name: 'In person' }).check()
  await page.getByRole('radio', { name: 'No', exact: true }).check()
  await expect(page.getByText('Remote works great too!')).toBeVisible()
  await page.getByRole('radio', { name: 'Remote' }).check()
  await expect(page.getByLabel('City')).toBeHidden()
  await page.getByLabel('Topic').selectOption('The Physics of Software')
  await page.getByLabel('Your name').fill('Test')
  await page.getByLabel('Your email').fill('test@example.com')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect.poll(() => sent.length).toBe(1)
  expect(Object.fromEntries(sent[0]!)).toMatchObject({ 'form-name': 'Contact', 'era': '1997', 'type': 'speaking', 'subject': '[Speaking] DDD Europe 2027', 'topic': 'The Physics of Software', 'place': 'Remote' })
  expect(sent[0]!.has('show')).toBe(false)
})

test('the form says what is missing, and goes there', async ({ page }) => {
  const sent = await catchForm(page)
  await open(page, '/contact')
  await expect(page.getByLabel('Event name')).toBeHidden()
  await page.getByLabel('Your name').fill('Test')
  await page.getByLabel('Your email').fill('test')
  await page.getByRole('button', { name: 'Send' }).click()
  const email = page.getByLabel('Your email')
  await expect(email).toBeFocused()
  await expect(email).toHaveAccessibleDescription(/name@example\.com/)
  await expect(page.getByLabel('Your message')).toHaveAccessibleDescription('Please write a message.')
  const { violations } = await new AxeBuilder({ page }).include('form').analyze()
  expect(violations.map(v => v.id)).toEqual([])
  await email.fill('test@example.com')
  await expect(page.getByText(/name@example\.com/)).toHaveCount(0)
  await page.getByLabel('Your message').fill('Hello')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect.poll(() => sent[0]?.get('subject')).toBe('[Contact] Test')
})

test('links can open the form on the right kind', async ({ page }) => {
  await open(page, '/contact?type=podcast')
  await expect(page.getByLabel('Show name')).toBeVisible()
  await open(page, '/speaking', '2012')
  await page.getByRole('link', { name: 'Tech standup' }).click()
  const comedy = page.getByRole('radio', { name: 'Comedy set' })
  await expect(comedy).toBeChecked()
  await expect(comedy).toBeFocused()
  await expect(comedy).toBeInViewport()
  await expect(page).toHaveURL(/era=2012/)
})

test('without scripts, the form still changes with the first answer', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
  await page.goto('/speaking')
  await page.getByRole('radio', { name: 'Podcast or interview' }).check()
  await expect(page.getByLabel('Show name')).toBeVisible()
  await expect(page.getByLabel('Event name')).toBeHidden()
})

test('the speaker kit copies a bio, and the photos exist', async ({ page, context, request }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page, '/speaking')
  await page.getByRole('button', { name: 'Copy Long bio' }).click()
  await expect(page.getByText('Copied', { exact: true })).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toMatch(/^Moriel Schottlender is[\s\S]*\n\n[\s\S]*comedy\.$/)
  const photos = await page.locator('a[download]').evaluateAll(links => links.map(a => (a as HTMLAnchorElement).href))
  expect(photos).toHaveLength(2)
  for (const photo of photos) expect((await request.get(photo)).headers()['content-type']).toBe('image/jpeg')
})

test('nothing keeps moving for more than five seconds, unless there is a way to stop it', async ({ page }) => {
  for (const era of ['today', ...ERAS.filter(e => e !== 'today')]) {
    await open(page, '/', era)
    const endless = await page.evaluate(() => document.getAnimations().filter(a => Number(a.effect!.getComputedTiming().endTime) > 5000).length)
    // The slow pictures of 1992 have no button, on purpose: each takes ten seconds, once.
    if (era === '1992') continue
    expect(endless, era).toBe({ 1997: 1 }[era] ?? 0)
  }
  await open(page, '/', '1997')
  const sign = page.getByAltText('Under construction')
  await expect(sign).toHaveAttribute('src', /construction\.gif/)
  await page.getByRole('button', { name: 'Make it stop' }).click()
  await expect(sign).toHaveAttribute('src', /still\.gif/)
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  await expect(page.getByText('Best viewed in Netscape')).toBeInViewport()
})

test('with reduced motion, nothing moves in any era', async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage()
  for (const era of ['today', ...ERAS.filter(e => e !== 'today')]) {
    await open(page, '/', era)
    expect(await page.evaluate(() => document.getAnimations().length), era).toBe(0)
  }
  await open(page, '/', '1997')
  expect(await page.getByAltText('Under construction').evaluate(img => (img as HTMLImageElement).currentSrc)).toContain('still')
})

test('1989 links to pictures and says what they show', async ({ page, request }) => {
  await open(page, '/projects/dddnd', '1989')
  await expect(page.locator('main img:visible')).toHaveCount(0)
  await expect(page.locator('.r-file')).toContainText('gold castle emblem')
  expect((await request.get((await page.getByRole('link', { name: 'Picture' }).getAttribute('href'))!)).ok()).toBe(true)
})

for (const [path, count] of [['/projects/dddnd', 1], ['/talks/wait-tahw', 1], ['/about', 2], ['/', 8], ['/speaking', 2]] as const) {
  test(`the pictures on ${path} load slowly in 1992, once you can see them`, async ({ page }) => {
    await open(page, path, '1992')
    const pictures = page.locator('main .r-slow')
    await expect(pictures).toHaveCount(count)
    await expect(page.locator('.r-file')).toHaveCount(0)
    for (const picture of await pictures.all()) {
      await picture.scrollIntoViewIfNeeded()
      await expect(picture).toHaveClass(/loading/)
      await expect(picture).toContainText('Loading image…')
      const img = picture.locator('img')
      await expect(img).toHaveAttribute('alt', /\w+ \w+/)
      // Tiny, and stretched.
      await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
      expect(await img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeLessThanOrEqual(96)
      expect((await img.boundingBox())!.width).toBeGreaterThan(150)
      await img.evaluate(el => el.getAnimations()[0]!.finish())
      await expect(picture).not.toContainText('Loading')
    }
  })
}

test('the Flash intro can be skipped', async ({ page }) => {
  await open(page, '/', '2000')
  await page.getByRole('button', { name: /Skip intro/ }).click()
  await expect(page.getByText('Loading Flash intro')).toHaveCount(0)
  await expect(page.locator('main')).toBeFocused()
})

for (const path of ['/', '/projects', '/projects/dddnd', '/talks', '/speaking', '/videos']) {
  test(`changing era on ${path} is instant: no blank page, no content database`, async ({ page }) => {
    const heavy: string[] = []
    page.on('request', (r) => { if (/sql_dump|sqlite|\.wasm/.test(r.url())) heavy.push(r.url()) })
    await open(page, path)
    // Watches every frame for a page without a heading.
    await page.evaluate(() => {
      (window as any).blank = 0
      const look = () => { if (!document.querySelector('main h1')) (window as any).blank++; requestAnimationFrame(look) }
      look()
    })
    await slider(page).focus()
    for (const [key, era] of [['Home', '1989'], ['End', 'future'], ['ArrowLeft', 'today'], ['ArrowLeft', '2018']] as const) {
      await page.keyboard.press(key)
      await expect(page.locator(`[data-era="${era}"]`)).toBeVisible()
    }
    expect(await page.evaluate(() => (window as any).blank)).toBe(0)
    await page.getByRole('link', { name: 'About', exact: true }).first().click()
    await expect(page.locator('main h1')).toHaveText('Hi, I\'m Moriel')
    expect(heavy).toEqual([])
  })
}

/** The page's own words, without the assistant's boxes. */
const ownWords = (page: Page) => page.locator('main').evaluate((main) => {
  const copy = main.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[class^="help-"]').forEach(el => el.remove())
  return copy.textContent
})

for (const path of [...PAGES, '/thanks']) {
  test(`the assistant of the future helps on ${path}, without touching what is there`, async ({ page }) => {
    await open(page, path, 'future')
    const bubbles = page.locator('main .help-bubble')
    await expect(bubbles.first()).toBeVisible()
    await expect(page.getByText('This is a parody:')).toBeInViewport()
    await expect(page.getByRole('button', { name: 'Go to the real site' })).toBeVisible()
    const helped = await ownWords(page)
    // The bubbles never lie on top of anything.
    const covered = await page.locator('main').evaluate((main) => {
      const boxes = [...main.querySelectorAll('.help-bubble')].map(b => b.getBoundingClientRect())
      return [...main.querySelectorAll('h1, h2, h3, p, li, img, td, input, textarea, .k-btn')].filter(el => !el.closest('[class^="help-"]')).filter((el) => {
        const r = el.getBoundingClientRect()
        // A tilted corner may stick out a little.
        return r.width > 0 && boxes.some(b => r.left < b.right - 9 && r.right > b.left + 9 && r.top < b.bottom - 9 && r.bottom > b.top + 9)
      }).map(el => el.textContent!.slice(0, 40))
    })
    expect(covered).toEqual([])
    await page.getByRole('button', { name: 'Stop helping me' }).click()
    await expect(bubbles).toHaveCount(0)
    expect(await ownWords(page)).toBe(helped)
    await page.reload()
    await expect(page.getByRole('button', { name: 'Help me again' })).toBeVisible()
    await expect(bubbles).toHaveCount(0)
  })
}

test('the assistant has something to say about content that is new', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0 }) // always the first joke that fits
  await open(page, '/thanks', 'future')
  await expect(page.locator('main .help-bubble')).toHaveCount(1)
  await page.locator('main').evaluate(main => main.insertAdjacentHTML('beforeend', '<section><h2>Brand new</h2><ul><li>One</li><li>Two</li><li>Three</li></ul></section>'))
  await expect(page.locator('main')).toContainText('“Brand new”: 3 things.')
  await page.getByRole('link', { name: 'Talks', exact: true }).click()
  const first = page.locator('main .help-bubble').first()
  await expect(first).toContainText('“Talks and podcasts')
  await first.getByRole('button').first().click()
  await expect(first.locator('p:focus')).toBeVisible()
  await expect(first.getByRole('button')).toHaveCount(0)
})

test('the assistant doesn\'t repeat itself from page to page', async ({ page }) => {
  await open(page, '/about', 'future')
  const labels = () => page.locator('main .help-host .help-label').allTextContents()
  await expect(page.locator('main .help-host .help-label').first()).toBeVisible()
  const before = await labels()
  await page.getByRole('link', { name: 'Now', exact: true }).click()
  await expect(page.locator('main h1')).not.toContainText('Hi')
  await expect(page.locator('main .help-host .help-label').first()).toBeVisible()
  const after = await labels()
  expect(after.filter(l => before.includes(l))).toEqual([])
  expect(new Set(after).size).toBe(after.length)
})

for (const width of [1280, 390, 320]) test(`the popups of the future open each other, and then stop, at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/', 'future')
  // Visitors' fonts differ, so the page has to make room for the tallest popup by itself.
  await page.addStyleTag({ content: 'body, body * { font-family: monospace !important }' })
  const popup = page.getByRole('group', { name: 'Joke popups' })
  const shown = popup.locator('.f-shown')
  // The introduction comes first, and nothing below the popups moves.
  expect((await popup.boundingBox())!.y).toBeGreaterThan((await page.locator('main .r-hero').boundingBox())!.y)
  const next = () => page.locator('.r-seen').evaluate(el => el.getBoundingClientRect().top + scrollY)
  const place = await next()
  for (const label of ['Are you a robot?', 'Your agent wants permission', 'Meet Assistant 9', 'You\'re out of free thoughts']) {
    await expect(shown).toContainText(label)
    expect(await next()).toBe(place)
    await popup.getByRole('button').last().click()
    await expect(shown.locator('div:focus')).toBeVisible()
  }
  await expect(shown).toContainText('That was the last popup')
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(v => v.id)).toEqual([])
  await popup.getByRole('button', { name: 'I miss the popups' }).click()
  await expect(shown).toContainText('Are you a robot?')
  await page.getByRole('button', { name: 'Stop helping me' }).click()
  await expect(popup).toHaveCount(0)
})

test('the price list of the future sells nothing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/', 'future')
  const prices = page.getByRole('region', { name: 'Pick a plan' })
  await prices.getByRole('button', { name: 'Choose Pro' }).click()
  await expect(prices.getByRole('status')).toContainText('I can\'t take your money')
  await expect(prices.locator('form, input, a')).toHaveCount(0)
  expect((await new AxeBuilder({ page }).analyze()).violations.map(v => v.id)).toEqual([])
  await page.getByRole('button', { name: 'Stop helping me' }).click()
  await expect(prices).toHaveCount(0)
})

test('the assistant can sound human, and never touches the page\'s own words', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0 })
  await open(page, '/talks', 'future')
  const title = page.locator('main .help-bubble').first()
  await expect(title).toContainText('“Talks and podcasts”')
  const label = (await title.locator('.help-label').textContent())!
  const own = await ownWords(page)
  await page.getByRole('button', { name: 'Humanize' }).click()
  await expect(title).toContainText('“Talks and podcasts”')
  await expect(title.locator('.help-label')).toHaveText(/^[^A-Z]+ (lol|tbh|haha|idk|sorry|lmao)$/)
  expect(await ownWords(page)).toBe(own)
  await page.getByRole('button', { name: 'Be AI again' }).click()
  await expect(title.locator('.help-label')).toHaveText(label)
})

test('the future floods the page more and more, and people can stop it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/projects/dddnd', 'future')
  const floods = page.locator('main .f-flood')
  await expect(floods.first()).toBeVisible()
  const sizes = await floods.evaluateAll(all => all.map(f => f.children.length))
  expect(sizes).toEqual(sizes.map((_, i) => i + 2))
  const all = await page.locator('.f-flood span').allTextContents()
  expect(new Set(all).size).toBe(all.length)
  // Nobody has to listen to all of it.
  for (const f of await page.locator('.f-flood').all()) await expect(f).toHaveAttribute('aria-hidden', 'true')
  const end = page.getByRole('region', { name: 'We can still change it' })
  await end.getByRole('button', { name: 'Stop the flood' }).click()
  await expect(page.locator('.f-flood')).toHaveCount(0)
  await expect(page.getByText('Somebody decided that it was enough')).toBeFocused()
  await expect(end).toBeInViewport()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Help me again' })).toBeVisible()
  await expect(page.locator('.f-flood')).toHaveCount(0)
  expect((await new AxeBuilder({ page }).analyze()).violations.map(v => v.id)).toEqual([])
})

test('screen readers hear what the joke is, before it starts', async ({ page }) => {
  await open(page, '/about', 'future')
  const explained = page.getByRole('region', { name: 'The joke, explained' })
  await expect(explained).toContainText('Humans are still involved, and we\'re here to stop it.')
  await expect(explained).toContainText('Your screen reader skips them')
  await expect(explained).not.toContainText('popups')
  // It comes before the assistant, and nobody sees it.
  expect(await explained.evaluate(el => Boolean(el.compareDocumentPosition(document.querySelector('.f-sign')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true)
  expect((await explained.boundingBox())!.width).toBeLessThanOrEqual(1)
  await page.getByRole('link', { name: 'Home', exact: true }).click()
  await expect(explained).toContainText('popups that open more popups')
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Invite me', exact: true }).click()
  await expect(page).toHaveURL(/speaking|contact/)
  await page.getByRole('button', { name: 'Stop helping me' }).click()
  await expect(explained).toContainText('The jokes on this page are off.')
  await expect(explained).not.toContainText('absurd sentences')
})

test('the flood stays away from the contact form', async ({ page }) => {
  await open(page, '/contact', 'future')
  await expect(page.locator('main .help-bubble').first()).toBeVisible()
  await expect(page.locator('.f-flood')).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'The joke, explained' })).not.toContainText('absurd sentences')
})

test('the form of the future sends only your own words', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }) // or the contrast is measured while the box fades in
  const sent = await catchForm(page)
  await open(page, '/contact', 'future')
  await page.getByLabel('Your name').fill('Test')
  await page.getByLabel('Your email').fill('test@example.com')
  await page.getByLabel('Your message').fill('Can you speak at our event?')
  await page.getByRole('button', { name: 'Improve my message' }).click()
  await expect(page.locator('.help-improve')).toContainText('“Can you speak at our event?”')
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(v => v.id)).toEqual([])
  await page.getByRole('button', { name: 'Send' }).click()
  await expect.poll(() => sent.length).toBe(1)
  expect(Object.fromEntries(sent[0]!)).toMatchObject({ era: 'future', message: 'Can you speak at our event?', fullname: 'Test' })
  expect([...sent[0]!.keys()].every(k => FIELDS.includes(k))).toBe(true)
})

for (const path of ['/contact', '/speaking']) {
  test(`the sensible form on ${path} is one click away, and keeps what was typed`, async ({ page }) => {
    await open(page, path, 'future')
    await page.getByLabel('Your name').fill('Test')
    await page.getByRole('radio', { name: 'Podcast or interview' }).check()
    await page.getByLabel('Show name').fill('A show')
    await page.getByRole('button', { name: 'Use the sensible form' }).click()
    await expect(page.locator('[data-era="today"]')).toBeVisible()
    await expect(page.getByLabel('Your name')).toHaveValue('Test')
    await expect(page.getByLabel('Show name')).toHaveValue('A show')
    await expect(page.getByRole('radio', { name: 'Podcast or interview' })).toBeFocused()
    await expect(page.getByRole('radio', { name: 'Podcast or interview' })).toBeInViewport()
    await expect(page.locator('[class^="help-"]')).toHaveCount(0)
  })
}

test('the future leads back to simpler times', async ({ page }) => {
  await open(page, '/about', 'future')
  await page.getByRole('button', { name: '1997', exact: true }).click()
  await expect(page.locator('[data-era="1997"]')).toBeVisible()
  await expect(page.getByText('This is Moriel\'s site, dressed up as 1997. The talks, projects and words are real.')).toBeInViewport()
})

/** Everything a page links to, and its words. Eras may put a paragraph's parts in another order, but not leave them out. */
const contentOf = (page: Page) => page.locator('main').evaluate((main) => {
  const words = (s: string): string[] => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  return {
    links: [...new Set([...main.querySelectorAll('a')].filter(a => a.checkVisibility()).map(a => a.getAttribute('href')!.replace(/[?#].*/, '')))],
    texts: [...main.querySelectorAll('p, li')].filter(p => p.checkVisibility() && !p.closest('form') && !p.querySelector('p, li, h2, h3')).map(p => words((p as HTMLElement).innerText)).filter(w => w.length > 5),
    all: words((main as HTMLElement).innerText),
  }
})
for (const era of ERAS.filter(e => e !== 'today')) {
  test(`${era} has everything that today has`, async ({ page, request }) => {
    test.slow()
    const sitemap = await (await request.get('/sitemap.xml')).text()
    const paths = [...sitemap.matchAll(/<loc>https:\/\/moriel\.tech(.*?)<\/loc>/g)].map(m => m[1] || '/')
    expect(paths.length).toBeGreaterThan(15)
    const then = await page.context().browser()!.newContext()
    const old = await then.newPage()
    for (const path of paths) {
      await page.goto(`${path}?era=today`)
      await expect(page.locator('[data-era="today"]')).toBeVisible()
      await old.goto(`${path}?era=${era}`)
      await expect(old.locator(`[data-era="${era}"]`)).toBeVisible()
      const [now, was] = [await contentOf(page), await contentOf(old)]
      expect(now.links.filter(l => !was.links.includes(l)), `links missing from ${path}`).toEqual([])
      const lost = now.texts.filter(t => t.filter(w => !was.all.includes(w)).length > 1).map(t => t.join(' '))
      expect(lost, `text missing from ${path}`).toEqual([])
    }
    await then.close()
  })
}

test('a page keeps its text when the rest of the files are gone, like after a new version', async ({ page }) => {
  await open(page, '/', '2018')
  await page.route(/\/_nuxt\//, route => route.fulfill({ status: 404, body: '' }))
  await page.getByRole('link', { name: 'Now', exact: true }).click()
  await expect(page.locator('main')).toContainText('At work')
  await expect(page.locator('main')).toContainText('The architecture behind Wikipedia')
  await page.getByRole('link', { name: 'About', exact: true }).click()
  await expect(page.locator('main')).toContainText('systems architect')
})

test('in 2018 the page comes before the jokes, except at home', async ({ page }) => {
  await open(page, '/now', '2018')
  await expect(page.locator('.r-asks')).toHaveCount(0)
  await page.setViewportSize({ width: 390, height: 780 })
  await expect(page.getByText('At work')).toBeInViewport()
})

test('the site sets no cookies and talks to no other site, in any era', async ({ page, context, request }) => {
  test.slow()
  const elsewhere = new Set<string>()
  const setting: string[] = []
  page.on('request', (r) => { if (!/^(http:\/\/(localhost|127\.0\.0\.1)|data:|blob:)/.test(r.url())) elsewhere.add(new URL(r.url()).host) })
  page.on('response', async (r) => { if ((await r.allHeaders().catch(() => ({} as Record<string, string>)))['set-cookie']) setting.push(r.url()) })
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const all = [...sitemap.matchAll(/<loc>https:\/\/moriel\.tech(.*?)<\/loc>/g)].map(m => m[1] || '/')
  expect(all.length).toBeGreaterThan(15)
  for (const path of [...all, '/thanks']) await open(page, path)
  for (const era of ERAS.filter(e => e !== 'today')) for (const path of ['/', '/contact', '/videos']) await open(page, path, era)
  expect(await context.cookies()).toEqual([])
  expect(await page.evaluate(() => document.cookie)).toBe('')
  expect(setting).toEqual([])
  expect([...elsewhere]).toEqual([])
})

test('2018 links to the real privacy page, and its newsletter keeps nothing', async ({ page, context }) => {
  await open(page, '/', '2018')
  await expect(page.getByText('Join our newsletter!')).toBeVisible()
  await expect(page.locator('.r-policy a')).toHaveAttribute('href', '/privacy')
  await page.getByRole('button', { name: 'Also block' }).click()
  await expect(page.getByText('wants to show you notifications')).toHaveCount(0)
  await page.getByRole('button', { name: 'Yes, I love email' }).click()
  await expect(page.getByText('Nothing is on its way')).toBeFocused()
  await page.getByRole('link', { name: 'About', exact: true }).click()
  await expect(page.locator('main h1')).toContainText('Hi')
  await expect(page.locator('.r-asks')).toHaveCount(0)
  expect(await context.cookies()).toEqual([])
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['era'])
  await open(page, '/', '2018')
  await expect(page.getByText('Join our newsletter!')).toBeVisible()
})

test('2018 counts the minutes of the page you are on', async ({ page }) => {
  await open(page, '/about', '2018')
  const words = (await page.locator('main').textContent())!.split(/\s+/).length
  await expect(page.locator('.r-read')).toHaveText(`${Math.max(1, Math.round(words / 230))} min read`)
  await page.getByRole('link', { name: 'Videos', exact: true }).click()
  await expect(page.locator('.r-read')).toHaveText('1 min read')
})

test('2012 brags, and its share buttons share nothing', async ({ page }) => {
  await open(page, '/', '2012')
  await expect(page.getByText('make your window smaller')).toBeVisible()
  await page.getByRole('button', { name: 'Close' }).click()
  await expect(page.getByText('This site is responsive!')).toHaveCount(0)
  const asked: string[] = []
  page.on('request', r => asked.push(r.url()))
  await page.getByRole('button', { name: 'Like', exact: true }).click()
  await expect(page.getByText('Nobody was told.')).toBeVisible()
  await expect(page.getByAltText('QR code for this site')).toBeVisible()
  expect(asked.filter(u => !/^(data:|http:\/\/localhost)/.test(u))).toEqual([])
})

test('1989 draws me with letters, once', async ({ page }) => {
  await open(page, '/about', '1989')
  await expect(page.getByRole('img', { name: /^Moriel Schottlender, drawn/ })).toHaveCount(1)
  await expect(page.locator('.r-file')).toHaveCount(0)
  // Every line of the computer is as wide as its frame.
  const lines = (await page.locator('.r-portrait').innerText()).split('\n')
  expect(lines).toHaveLength(17)
  expect(lines.slice(0, 14).map(l => l.length)).toEqual(Array(14).fill(27))
  await page.setViewportSize({ width: 320, height: 700 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('1989 explains that the web isn\'t there yet', async ({ page }) => {
  await open(page, '/', '1989')
  await expect(page.getByText('there\'s no web yet')).toBeInViewport()
  await expect(page.locator('.dial')).toContainText('No web yet: 1989')
  await page.getByRole('button', { name: 'Go to a later web' }).click()
  await expect(page.locator('.dial')).toContainText('The web of 1992')
})

// 1992 has a window instead of a title. 1989 puts every link in brackets.
const TITLES = { 1989: 'MORIEL\'S BOARD', 1992: '', 1997: 'Moriel\'s Home Page', 2000: 'Moriel does tech', 2012: 'Moriel Schottlender', 2018: 'moriel', today: 'Moriel Schottlender, home', future: 'Welcome to the future' }
for (const [era, title] of Object.entries(TITLES)) {
  test(`${era} has a way back to the main page`, async ({ page }) => {
    for (const name of [era === 'today' ? '' : 'Home', title].filter(Boolean)) {
      await open(page, '/talks/wait-tahw', era)
      await page.locator('[data-era]').getByRole('link', { name: era === '1989' ? `[${name}]` : name, exact: true }).click()
      await expect(page.locator('main h1')).toHaveText('Software is human.', { ignoreCase: true })
      await expect(page).toHaveURL(era === 'today' ? /:\d+\/$/ : new RegExp(`/\\?era=${era}$`))
    }
  })
}

for (const era of ['today', '1997', '2000', '2012', '2018', 'future']) {
  test(`my photos on the About page stay small in ${era}`, async ({ page }) => {
    await open(page, '/about', era)
    for (const width of [1920, 1280, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await expect(page.locator('main .photos img')).toHaveCount(2)
      for (const photo of await page.locator('main .photos img').all()) {
        const box = (await photo.boundingBox())!
        expect(box.width, `at ${width}px`).toBeLessThanOrEqual(220)
        expect(Math.abs(box.height - box.width), `square at ${width}px`).toBeLessThan(15)
      }
    }
  })
}

test('my photo has the quality of its year', async ({ page }) => {
  for (const [era, width] of [['1992', 50], ['1997', 150], ['2012', 0], ['future', 0]] as const) {
    await open(page, '/', era)
    const photo = page.getByAltText('Moriel Schottlender')
    await expect(photo).toBeVisible()
    await expect.poll(() => photo.evaluate(img => (img as HTMLImageElement).naturalWidth), era).toBeGreaterThan(0)
    if (width) expect(await photo.evaluate(img => (img as HTMLImageElement).naturalWidth), era).toBe(width)
  }
})

test('the picture of 1992 takes ten seconds, gets stuck, and finishes', async ({ page }) => {
  await open(page, '/', '1992')
  const picture = page.getByAltText('Moriel Schottlender')
  // Moves the animation to a moment, instead of waiting for it. Says how much of the picture is still missing.
  const missingAt = (ms: number) => picture.evaluate((img, time) => {
    img.getAnimations()[0]!.currentTime = time
    return Math.round(Number(/([\d.]+)%/.exec(getComputedStyle(img).clipPath)?.[1] ?? 0))
  }, ms)
  const top = (await page.locator('main h1').boundingBox())!.y
  await expect(page.locator('.r-hero .r-slow p')).toHaveText('Loading image…')
  expect(await missingAt(0)).toBe(100)
  expect(await missingAt(4500)).toBe(48)
  expect(await missingAt(6500)).toBe(48)
  expect(await missingAt(9000)).toBeLessThan(20)
  await missingAt(9950)
  await expect(page.locator('.r-hero .r-slow p')).toHaveCount(0)
  expect(await picture.evaluate(img => img.getAnimations().length)).toBe(0)
  expect((await page.locator('main h1').boundingBox())!.y).toBe(top)
})
