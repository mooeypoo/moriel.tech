// Once a day: is there a post or video this site doesn't show yet? Only then, build the site again.
// Building every day would use up Netlify's free credits. BUILD_HOOK is set in Netlify, see
// docs/automatic-updates.md. Netlify runs this for the live site only, not for previews.
import { BLOG, CHANNEL, get, parsePosts, parseVideos, readFeed, VIDEOS, type Latest } from '../../scripts/feeds.ts'

const { BUILD_HOOK, URL: site } = process.env

export default async () => {
  if (!BUILD_HOOK) return console.log('BUILD_HOOK is not set, so there is nothing to do.')
  const shown = await get(`${site}/latest.json`).then(r => r.json() as Promise<Latest>).catch((): Latest => ({ videos: [], posts: [] }))
  const known = new Set([...shown.videos, ...shown.posts].map(i => i.url + i.title))
  // One feed being down shouldn't hide news from the other.
  const found = await Promise.allSettled([readFeed(CHANNEL, parseVideos).then(v => v.slice(0, VIDEOS)), readFeed(BLOG, parsePosts)])
  const news = found.flatMap(f => f.status === 'fulfilled' ? f.value : []).filter(i => !known.has(i.url + i.title))
  if (!news.length) return console.log('Nothing new.')
  const answer = await fetch(`${BUILD_HOOK}?trigger_title=New+post+or+video`, { method: 'POST', body: '{}' })
  if (!answer.ok) throw new Error(`The build hook answered ${answer.status}. Is BUILD_HOOK still right?`)
  console.log(`Building the site again for: ${news.map(i => i.title).join(', ')}`)
}

export const config = { schedule: '20 14 * * *' }
