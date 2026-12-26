import { execFile } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { expect, test } from '@playwright/test'
import { parsePosts, parseVideos, type Latest } from '../scripts/feeds'

const post = (title: string, date: string, more = '') => `<item><title>${title}</title><link>https://blog.example/${date}</link><pubDate>${date}</pubDate>${more}</item>`
const video = (title: string, date: string, path = 'watch?v=short') => `<entry><title>${title}</title><link rel="alternate" href="https://www.youtube.com/${path}"/><published>${date}</published></entry>`

test('posts are read with their series and picture, newest first', () => {
  const posts = parsePosts(`<rss>${post('Old', '2026-01-01')}${post('Q&amp;A: Don&#39;t &#x2014; <![CDATA[', '2026-02-01').replace('<![CDATA[', '')}${post('<![CDATA[New & shiny]]>', '2026-03-01', '<category>Tech</category><category>Engineering at Speed</category><media:content url="https://blog.example/a.jpg" medium="image"/>')}${post('No date', 'soon')}</rss>`)
  expect(posts.map(p => p.title)).toEqual(['New & shiny', 'Q&A: Don\'t —', 'Old'])
  expect(posts[0]).toMatchObject({ series: ['Tech', 'Engineering at Speed'], image: 'https://blog.example/a.jpg' })
})

test('Shorts are left out', () => {
  const videos = parseVideos(`<feed><link rel="alternate" href="https://www.youtube.com/channel/x"/>${video('A Short', '2026-03-01', 'shorts/abc')}${video('A video', '2026-01-01')}</feed>`)
  expect(videos.map(v => v.title)).toEqual(['A video'])
})

/** Runs the script with these feeds, and a site that showed `before` last time. */
async function fetchLatest(feeds: { BLOG_FEED?: string, YOUTUBE_FEED?: string }, before?: Latest) {
  const dir = mkdtempSync(join(tmpdir(), 'latest-'))
  const site = createServer((ask, answer) => {
    if (before && ask.url === '/latest.json') answer.end(JSON.stringify(before))
    else answer.writeHead(404).end()
  })
  await new Promise<void>(done => site.listen(0, '127.0.0.1', done))
  const address = `http://127.0.0.1:${(site.address() as AddressInfo).port}`
  try {
    mkdirSync(join(dir, 'content'))
    cpSync('content/site.yml', join(dir, 'content/site.yml'))
    const down = `${address}/down`
    await promisify(execFile)('node', ['scripts/fetch-latest.ts', dir], { env: { ...process.env, CONTEXT: 'deploy-preview', DEPLOY_PRIME_URL: address, FEED_WAIT: '1', BLOG_FEED: down, YOUTUBE_FEED: down, ...feeds } })
    return JSON.parse(readFileSync(join(dir, 'content/latest.json'), 'utf8')) as Latest
  }
  finally {
    site.close()
    rmSync(dir, { recursive: true })
  }
}
const feed = (xml: string) => `data:text/xml,${encodeURIComponent(xml)}`
const before: Latest = { videos: [{ title: 'Earlier video', date: '2026-01-01', url: 'https://www.youtube.com/watch?v=short', series: [] }], posts: [{ title: 'Earlier post', date: '2026-01-01', url: 'https://blog.example/a', series: [] }] }

test('when one feed is down, the site keeps what it showed, and the other still updates', async () => {
  const latest = await fetchLatest({ BLOG_FEED: feed(post('New post', '2026-03-01')) }, before)
  expect(latest.posts.map(p => p.title)).toEqual(['New post'])
  expect(latest.videos.map(v => v.title)).toEqual(['Earlier video'])
})

test('an empty feed counts as down', async () => {
  expect((await fetchLatest({ YOUTUBE_FEED: feed('<feed></feed>') }, before)).videos).toHaveLength(1)
})

test('when everything is down, the build still goes on', async () => {
  expect(await fetchLatest({})).toEqual({ videos: [], posts: [] })
})
