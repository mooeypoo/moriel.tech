import { expect, test, type Page } from '@playwright/test'
import { ERAS } from '../utils/eras'

/**
 * Words that may be in one version only, because the layouts differ. Everything around them is still compared.
 * Keep this short: add to it only when Moriel agrees that the eras should differ. Never add a fact.
 */
const ON_PURPOSE = {
  today: [
    'Games', 'Experiments', 'Human-centered tools', 'Products', 'Playground', 'In beta', 'Coming soon', // small print on cards
    'Talk', 'Podcast', 'Project', 'Series', // the kind, beside an example
    'The newest one', 'More videos', // today's first video is large
    'About this talk',
    'Watch', // the play bar
  ],
  others: [
    'Talks', 'Projects', 'See', 'See me on stage', 'Watch it', 'Series', 'Newest', 'Newest videos', 'Good ones to start with', // lists instead of cards
    'Products', 'In beta', 'Coming soon', 'Archived', // beside a name, where today has a card
    'I\'m Moriel Schottlender', // today has the name in its header
    'Domain-Driven Design n\' Dragons', // the long name of DDDnD. Today shows the short one, very large
    'Loading image', // 1992
    'This form works, and a human reads it. Prefer it without the jokes? You\'ll keep what you typed.', // the future
  ],
}

/** What a page says and links to. Forms have their own tests, and 1989 describes pictures instead of showing them. A block is a heading, a paragraph, a list item or a table row. */
const contentOf = (page: Page) => page.locator('main').evaluate((main) => {
  const BLOCKS = 'h1, h2, h3, h4, p, li, dt, dd, tr, blockquote, figcaption, .pic > span'
  const text = (e: Element) => (e as HTMLElement).innerText
  const shown = (e: Element) => e.checkVisibility() && !e.closest('form, thead, [aria-live], .r-file')
  return {
    links: [...new Set([...main.querySelectorAll('a')].filter(a => a.checkVisibility()).map(a => a.getAttribute('href')!.replace(/[?#].*/, '')))],
    blocks: [...main.querySelectorAll(BLOCKS)].filter(e => shown(e) && !e.querySelector(BLOCKS)).map(text),
    /** Short things that can stand alone inside a longer sentence, like a title. */
    names: [...main.querySelectorAll('a, strong, small, span')].filter(shown).map(text),
    /** What pictures show, and what links say to screen readers. */
    unseen: [...main.querySelectorAll('img[alt], a[aria-label]')].map(e => e.getAttribute('alt') || e.getAttribute('aria-label') || ''),
    all: text(main),
  }
})
type Content = Awaited<ReturnType<typeof contentOf>>

const words = (s: string): string[] => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
const joined = (s: string) => ` ${words(s).join(' ')} `

/**
 * Every block in `one` with words that `other` doesn't say. Eras may join or reorder the parts of a sentence, so a block
 * is matched in pieces: three words or more in a row, or something that stands alone in `other`, like a title.
 * A changed number or name breaks the piece it's in, so it's always found.
 */
function onlyIn(one: Content, other: Content, allowed: string[]) {
  const all = [other.all, ...other.unseen].map(joined).join('|')
  const whole = new Set([...other.blocks, ...other.names, ...other.unseen, ...allowed].map(joined))
  const free = new Set(allowed.map(joined))
  return one.blocks.flatMap((block) => {
    const list = words(block)
    if (all.includes(joined(block))) return []
    const lost: string[] = []
    for (let i = 0; i < list.length;) {
      let n = 0
      for (let end = i + 1; end <= list.length; end++) {
        const piece = ` ${list.slice(i, end).join(' ')} `
        if (free.has(piece) || (all.includes(piece) && (end - i >= 3 || whole.has(piece)))) n = end - i
      }
      if (!n) lost.push(list[i]!)
      i += n || 1
    }
    return lost.length ? [`"${lost.join(' ')}" in: ${block.replace(/\s+/g, ' ').trim()}`] : []
  })
}

for (const era of ERAS.filter(e => e !== 'today')) {
  test(`${era} says what today says`, async ({ page, browser, request }) => {
    test.slow()
    const sitemap = await (await request.get('/sitemap.xml')).text()
    const paths = [...sitemap.matchAll(/<loc>https:\/\/moriel\.tech(.*?)<\/loc>/g)].map(m => m[1] || '/')
    expect(paths.length).toBeGreaterThan(15)
    const context = await browser.newContext()
    // The assistant of the future talks inside the page. This turns it off.
    await context.addInitScript(() => sessionStorage.setItem('quiet', 'yes'))
    const old = await context.newPage()
    for (const path of paths) {
      await page.goto(`${path}?era=today`)
      await expect(page.locator('[data-era="today"]')).toBeVisible()
      await old.goto(`${path}?era=${era}`)
      await expect(old.locator(`[data-era="${era}"]`)).toBeVisible()
      const [now, then] = [await contentOf(page), await contentOf(old)]
      expect.soft(now.links.filter(l => !then.links.includes(l)), `links on ${path} that only today has`).toEqual([])
      expect.soft(onlyIn(now, then, ON_PURPOSE.today), `words on ${path} that only today has`).toEqual([])
      expect.soft(onlyIn(then, now, ON_PURPOSE.others), `words on ${path} that only ${era} has`).toEqual([])
    }
    await context.close()
  })
}
