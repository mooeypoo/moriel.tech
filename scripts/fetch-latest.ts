// Gets the newest posts and videos, with their pictures, before every build. If a feed is down, it uses
// what this site showed last time. If that isn't there either, the pages show links instead. It never
// stops a build.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import type { z } from 'zod'
import type { siteSchema } from '../content.schema.ts'
import { BLOG, CHANNEL, get, parsePosts, parseVideos, playlistFeed, readFeed, VIDEOS, type Item, type Latest } from './feeds.ts'

const root = process.argv[2] ?? '.'
// For the tests.
const { BLOG_FEED = BLOG, YOUTUBE_FEED = CHANNEL, FEED_WAIT } = process.env
const wait = FEED_WAIT ? Number(FEED_WAIT) : undefined
/** This site as it was last published. Netlify sets these. */
const site = (process.env.CONTEXT === 'production' ? process.env.URL : process.env.DEPLOY_PRIME_URL) ?? 'https://moriel.tech'
let last: Promise<Latest> | undefined
const lastTime = () => last ??= get(`${site}/latest.json`, wait).then(r => r.json() as Promise<Latest>)

async function read(kind: keyof Latest, feed: () => Promise<Item[]>) {
  try { return await feed() }
  catch (error) {
    console.warn(`Couldn't read the latest ${kind}: ${(error as Error).message}`)
    try {
      const items = (await lastTime())[kind]
      console.warn(`Using the ${items.length} ${kind} from the last build.`)
      return items
    }
    catch {
      console.warn(`There are none from an earlier build, so the site shows a link instead.`)
      return []
    }
  }
}

const { series } = parse(readFileSync(join(root, 'content/site.yml'), 'utf8')) as z.infer<typeof siteSchema>
const playlists = series.flatMap(({ title, links }) => links.flatMap(({ url }) => {
  const id = /[?&]list=([\w-]+)/.exec(url)?.[1]
  return id ? [{ title, id }] : []
}))

const [videos, posts] = await Promise.all([
  read('videos', async () => {
    const [all, ...lists] = await Promise.all([
      readFeed(YOUTUBE_FEED, parseVideos, wait),
      // Which videos belong to a series. Without this, only the "latest episode" links are missing.
      ...(YOUTUBE_FEED === CHANNEL ? playlists : []).map(async p => ({ title: p.title, urls: (await readFeed(playlistFeed(p.id), parseVideos, wait).catch(() => [])).map(v => v.url) })),
    ])
    return all.slice(0, VIDEOS).map(v => ({ ...v, series: lists.filter(l => l.urls.includes(v.url)).map(l => l.title) }))
  }),
  read('posts', () => readFeed(BLOG_FEED, parsePosts, wait)),
])

// Pictures become files of this site, so nothing loads from YouTube until somebody presses play.
const folder = 'img/latest'
rmSync(join(root, 'public', folder), { recursive: true, force: true })
mkdirSync(join(root, 'public', folder), { recursive: true })
async function save(name: string, sources: string[]) {
  for (const source of sources) {
    try {
      const file = `${folder}/${name}.${/\.(\w+)$/.exec(source)?.[1] ?? 'jpg'}`
      writeFileSync(join(root, 'public', file), Buffer.from(await (await get(source, wait, 1)).arrayBuffer()))
      return `/${file}`
    }
    catch { /* try the next one. Without a picture, the card shows words */ }
  }
}
const latest: Latest = {
  videos: await Promise.all(videos.map(async (v) => {
    const id = /[?&]v=([\w-]{11})/.exec(v.url)?.[1]
    return { ...v, image: id && await save(id, [`https://i.ytimg.com/vi_webp/${id}/maxresdefault.webp`, `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, ...v.image ? [new URL(v.image, site).href] : []]) }
  })),
  posts: await Promise.all(posts.map(async (p, i) => {
    // The site shows pictures for the newest three. One from the last build has an address on this site.
    const name = p.url.split('/').filter(Boolean).pop()!.replace(/[^\w-]/g, '')
    return { ...p, image: i < 3 && p.image ? await save(name, [new URL(p.image, site).href]) : undefined }
  })),
}
const text = JSON.stringify(latest, undefined, 2)
writeFileSync(join(root, 'content/latest.json'), text)
writeFileSync(join(root, 'public/latest.json'), text) // for the next build and the daily check
console.log(`Latest: ${latest.videos.length} videos, ${latest.posts.length} posts.`)
