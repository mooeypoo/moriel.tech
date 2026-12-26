import { readdirSync, readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const ERAS = ['1989', '1992', '1997', '2000', '2012', 'today', 'future']
const PAGES = ['/', '/projects', '/projects/dddnd', '/talks', '/talks/wait-tahw', '/contact', '/about']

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

test('drafts are nowhere on the site', async ({ request }) => {
  expect((await request.get('/projects/rtl-works')).status()).toBe(404)
  for (const path of ['/', '/projects', '/projects/rtl-wtf']) expect(await (await request.get(path)).text(), path).not.toContain('/projects/rtl-works')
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

test('the popup comes once per visit, in the words of the era, and closes', async ({ page }) => {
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
  const { violations } = await new AxeBuilder({ page }).include('.popup').analyze()
  expect(violations.map(v => v.id)).toEqual([])
})

test('a video loads from YouTube only when asked, and it is the one in the picture', async ({ page }) => {
  const asked: string[] = []
  await page.route(/youtube|ytimg/, (route) => { asked.push(route.request().url()); return route.fulfill({ contentType: 'text/html', body: 'video' }) })
  await open(page, '/talks/wait-tahw')
  expect(asked).toEqual([])
  await page.getByRole('link', { name: /Watch Strange Loop, 2017$/ }).click()
  await expect(page.locator('iframe')).toBeFocused()
  expect(asked[0]).toContain('youtube-nocookie.com/embed/xpumLsaAWGw')
})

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
  const x = (i: number) => before.x + 10 + (before.width - 20) * i / 6
  const y = before.y + before.height / 2
  await page.mouse.move(x(5), y)
  await page.mouse.down()
  for (const i of [4, 2, 0, 6, 3, 0]) {
    await page.mouse.move(x(i), y, { steps: 4 })
    await expect.poll(() => onScreen(page)).toBe(ERAS[i])
    expect((await slider(page).boundingBox())!.x).toBeCloseTo(before.x, 0)
  }
  await page.mouse.up()
})

for (const width of [1440, 390, 320]) {
  for (const era of ERAS) {
    test(`${era} at ${width}px: accessible, and no sideways scrolling`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' })
      const page = await context.newPage()
      for (const path of ['/', '/contact', '/projects/plotdevice', '/projects', '/talks', '/talks/wait-tahw', '/projects/rtl-wtf', '/projects/techbro-skills', '/talks/when-knowledge-is-free', '/about']) {
        await open(page, path, era)
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} overflows`).toBeLessThanOrEqual(0)
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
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

test('the credits link lands on the credits', async ({ page }) => {
  await open(page, '/')
  await page.getByRole('link', { name: 'Credits and thanks' }).click()
  await expect(page.locator('#credits-and-thanks')).toBeInViewport()
})

test('the contact form reaches Netlify complete, without scripts', async ({ request }) => {
  const html = await (await request.get('/contact')).text()
  for (const part of ['data-netlify="true"', 'name="form-name"', 'name="era"', 'name="bot-field"', 'name="fullname"', 'name="email"', 'name="message"']) expect(html).toContain(part)
})
