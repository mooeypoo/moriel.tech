// Reads the blog's and YouTube's feeds. The build uses it (fetch-latest.ts), and so does the daily check
// in netlify/functions/daily-check.mts.
export const BLOG = 'https://blog.moriel.tech/rss.xml'
export const CHANNEL = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCaTpPi_jLvEHqlgNY55qzMw'
export const playlistFeed = (id: string) => `https://www.youtube.com/feeds/videos.xml?playlist_id=${id}`

/** How many the site shows. */
export const VIDEOS = 12
export const POSTS = 12

export interface Item { title: string, date: string, url: string, series: string[], image?: string }
export interface Latest { videos: Item[], posts: Item[] }

const NAMES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'' }
const decode = (text: string) => text.replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1')
  .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => hex ? String.fromCodePoint(Number.parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : NAMES[name] ?? all)
const tags = (xml: string, name: string) => [...xml.matchAll(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'g'))].map(m => decode(m[1]!.trim()))
const newestFirst = (items: Item[]) => items.sort((a, b) => b.date.localeCompare(a.date))
const complete = (i: Item) => Boolean(i.title && i.date) && /^https:\/\//.test(i.url)
const day = (text = '') => Number.isNaN(Date.parse(text)) ? '' : new Date(text).toISOString()

export function parsePosts(xml: string): Item[] {
  return newestFirst(tags(xml, 'item').map(item => ({
    title: tags(item, 'title')[0] ?? '',
    date: day(tags(item, 'pubDate')[0]),
    url: tags(item, 'link')[0] ?? '',
    // A post in a series has the series' name as a category.
    series: tags(item, 'category'),
    image: /<media:content[^>]*\burl="(https:[^"]+)"/.exec(item)?.[1],
  })).filter(complete)).slice(0, POSTS)
}

/** YouTube lists Shorts with a /shorts/ address. They're upright, so they stay on YouTube. */
export function parseVideos(xml: string): Item[] {
  return newestFirst(tags(xml, 'entry').map(entry => ({
    title: tags(entry, 'title')[0] ?? '',
    date: day(tags(entry, 'published')[0]),
    url: decode(/<link rel="alternate" href="([^"]+)"/.exec(entry)?.[1] ?? ''),
    series: [],
  })).filter(i => complete(i) && !i.url.includes('/shorts/')))
}

/** Gets a file. Tries three times, because YouTube's feed sometimes fails for a moment. */
export async function get(url: string, wait = 1500, tries = 3): Promise<Response> {
  for (; ; tries--) {
    try {
      const answer = await fetch(url, { signal: AbortSignal.timeout(8000) })
      if (answer.ok) return answer
      throw new Error(`${answer.status} from ${url}`)
    }
    catch (error) {
      if (tries === 1) throw error
      await new Promise(done => setTimeout(done, wait))
    }
  }
}

/** Reads a feed. An empty one counts as broken, because neither has ever been empty. */
export async function readFeed(url: string, parse: typeof parsePosts, wait?: number) {
  const items = parse(await (await get(url, wait)).text())
  if (!items.length) throw new Error(`nothing found in ${url}`)
  return items
}
