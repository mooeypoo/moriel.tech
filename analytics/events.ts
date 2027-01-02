// Everything that may be counted, and how it's cleaned. Nothing else can leave the page. See docs/analytics.md.

/** Plausible's name for moriel.tech and the blog together. */
export const PROPERTY = 'moriel.tech'
export const HOST = 'moriel.tech'

const TALK_PLACES = ['home', 'talks', 'speaking', 'talk', 'other'] as const

/** Every event, and the only values that each detail may have. */
export const EVENTS = {
  'Portfolio Viewed': {},
  'Section Selected': { section: ['talks', 'projects', 'videos', 'about', 'now'] },
  'Talks Visible': { place: ['home', 'talks'] },
  'Talk Opened': { place: TALK_PLACES, way: ['page', 'play', 'recording'] },
  'Video Started': { place: ['home', 'talks', 'speaking', 'talk', 'videos'] },
  'YouTube Link Clicked': { kind: ['video', 'channel'], place: ['menu', 'footer', 'page'] },
  'Invite Visible': { place: ['hero', 'band'] },
  'Invite Clicked': { place: ['menu', 'hero', 'band', 'text'] },
  'Speaking Contact Started': { kind: ['speaking', 'workshop', 'comedy', 'podcast'] },
  'Contact Started': {},
  'Writing Link Clicked': { kind: ['article', 'index'], place: ['menu', 'footer', 'page'] },
  'Timeline Used': {},
} as const satisfies Record<string, Record<string, readonly string[]>>

export type EventName = keyof typeof EVENTS
export type Details = Record<string, string>

/** True only for an event in the list, with exactly its details and only their listed values. */
export function isAllowed(name: string, details: Details = {}) {
  if (!Object.hasOwn(EVENTS, name)) return false
  const allowed: Record<string, readonly string[]> = EVENTS[name as EventName]
  const keys = Object.keys(details)
  return keys.length === Object.keys(allowed).length && keys.every(k => Object.hasOwn(allowed, k) && allowed[k]!.includes(details[k]!))
}

/** The address to count, or nothing for a page that isn't a public one. Query and hash never survive. */
export function countedAddress(path: string, publicPaths: readonly string[]) {
  const clean = path.replace(/[?#].*/, '').replace(/(.)\/+$/, '$1')
  return publicPaths.includes(clean) ? `https://${HOST}${clean}` : undefined
}

// The same list as in the blog's repo, src/analytics/events.ts. Keep them in step.
const SOURCES = [
  'dddnd.app', 'rtl.wtf', 'ltr.wtf', 'github.com', 'youtube.com', 'linkedin.com', 'bsky.app', 'notacult.social',
  'mastodon.social', 'x.com', 't.co', 'facebook.com', 'instagram.com', 'reddit.com', 'news.ycombinator.com', 'lobste.rs', 'dev.to',
  'google.com', 'bing.com', 'duckduckgo.com', 'ecosia.org', 'kagi.com', 'chatgpt.com', 'claude.ai', 'perplexity.ai',
]
/** Where a visit came from: one of the well-known sites above, without the exact page. Anything else isn't reported. */
export function approvedSource(referrer: string) {
  let host: string
  try { host = new URL(referrer).hostname.replace(/^(www|m|l|lm|out|old)\./, '') }
  catch { return null }
  if (/^google\.(com?\.)?[a-z]{2}$/.test(host)) host = 'google.com'
  return SOURCES.includes(host) ? `https://${host}/` : null
}

/** Which part of the site a talk was opened from. */
export const talkPlace = (path: string) => path === '/' ? 'home' : path === '/talks' ? 'talks' : path === '/speaking' ? 'speaking' : path.startsWith('/talks/') ? 'talk' : 'other'

/** Whether a link leads to YouTube, and to what. A playlist counts as the channel. The blog has the same function. */
export function youtubeKind(link: URL) {
  if (!/^((www|m)\.)?(youtube\.com|youtu\.be)$/.test(link.hostname)) return
  return link.hostname === 'youtu.be' || /^\/(watch$|live\/|shorts\/)/.test(link.pathname) ? 'video' : 'channel'
}

/** What a click on a link means, or nothing. */
export function meaningOf(link: URL, from: string, place: 'menu' | 'footer' | 'hero' | 'band' | 'text'): [EventName, Details] | undefined {
  const path = link.pathname.replace(/(.)\/+$/, '$1')
  if (link.hostname === 'blog.moriel.tech') {
    if (path === '/rss.xml') return
    return ['Writing Link Clicked', { kind: /^\/posts\/./.test(path) ? 'article' : 'index', place: place === 'menu' || place === 'footer' ? place : 'page' }]
  }
  const opened = talkPlace(from)
  // Videos elsewhere on the site aren't talks.
  const youtube = youtubeKind(link)
  if (youtube) {
    return youtube === 'video' && ['talks', 'speaking', 'talk'].includes(opened) ? ['Talk Opened', { place: opened, way: 'recording' }] : undefined
  }
  if (link.hostname !== HOST || path === from) return
  if (path === '/speaking') return place === 'footer' ? undefined : ['Invite Clicked', { place }]
  if (/^\/talks\/./.test(path)) return ['Talk Opened', { place: opened, way: 'page' }]
  const section = path.slice(1)
  if (place === 'menu' && isAllowed('Section Selected', { section })) return ['Section Selected', { section }]
}
