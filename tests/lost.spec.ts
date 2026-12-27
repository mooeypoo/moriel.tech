import { expect, test } from '@playwright/test'
import { closestPage } from '../utils/closest'
import { ERAS } from '../utils/eras'

for (const era of ERAS) {
  test(`${era} has its own page for an address without one, and says where the real site is`, async ({ page }) => {
    const problems: string[] = []
    page.on('pageerror', e => problems.push(e.message))
    page.on('console', m => { if (/hydration|mismatch/i.test(m.text())) problems.push(m.text()) })
    const answer = await page.goto(`/talk/wait-tahw${era === 'today' ? '' : `?era=${era}`}`)
    expect(answer!.status()).toBe(404)
    await expect(page.locator(`[data-era="${era}"]`)).toBeVisible()
    const main = page.locator('main')
    await expect(main.locator('h1')).toHaveCount(1)
    await expect(main).toContainText(/there's no page (here|at this address)/i)
    await expect(main, 'the website makes an effort').toContainText('I do have something close: Wait, ?tahW')
    await expect(main, 'nobody is blamed').not.toContainText(/typo|mistake|fault/i)
    await expect(page, 'the address stays, so a typo can be fixed').toHaveURL(/\/talk\/wait-tahw/)
    if (era !== 'today') {
      await expect(page.getByRole('region', { name: 'Era notice' })).toBeVisible()
      await main.getByRole('link', { name: 'Go to the real site' }).click()
      await expect(page.locator('[data-era="today"] main h1')).toHaveText('Software is human.')
      await expect(page).toHaveURL(url => url.pathname === '/' && !url.search)
      await page.goBack()
      await expect(main).toContainText(/there's no page/i)
    }
    await main.getByRole('link', { name: /^Wait, \?tahW/ }).click()
    await expect(page).toHaveURL(/\/talks\/wait-tahw/)
    await expect(main.locator('h1')).toHaveText(/^Wait, \?tahW/)
    expect(problems).toEqual([])
  })
}

test('an address without a page can be read without scripts, and search engines skip it', async ({ request }) => {
  for (const path of ['/nothing/here', '/talks/nope', '/projects/nope']) {
    const answer = await request.get(path)
    expect(answer.status(), path).toBe(404)
    const html = await answer.text()
    expect(html).toContain('There&#39;s no page here')
    expect(html).toContain('href="/talks"')
    expect(html).toContain('content="noindex"')
  }
})

test('it only suggests a page when it is close', () => {
  const pages = ['/talks', '/projects', '/about', '/talks/wait-tahw', '/projects/dddnd', '/projects/rtl-wtf'].map(path => ({ path }))
  const guess = (asked: string) => closestPage(asked, pages)?.path
  expect(guess('/abuot')).toBe('/about')
  expect(guess('/Talks.html')).toBe('/talks')
  expect(guess('/dddnd')).toBe('/projects/dddnd')
  expect(guess('/projects/rtl-wft/')).toBe('/projects/rtl-wtf')
  expect(guess('/wp-login.php')).toBeUndefined()
  expect(guess('/nothing/here')).toBeUndefined()
})
