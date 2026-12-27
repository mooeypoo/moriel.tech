import type { Item } from '~/scripts/feeds'
import type { Card } from '~/utils/work'

export const longDate = (date: string) => new Date(date).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })

/** The newest videos and posts, as they were when the site was built. Either list can be empty. */
export async function useLatest() {
  const { data } = await useContent('latest', () => queryCollection('latest').first())
  const videos = data.value?.videos ?? []
  const posts = data.value?.posts ?? []
  const byDate = (items: Item[]) => items.sort((a, b) => b.date.localeCompare(a.date))
  return {
    videos,
    posts,
    /** Three of each, newest first. */
    mixed: byDate([...videos.slice(0, 3), ...posts.slice(0, 3)]),
    /** The newest thing in a series. */
    newestIn: (series: string) => byDate([...videos, ...posts].filter(i => i.series.includes(series)))[0],
    isVideo: (item: Item) => videos.includes(item),
  }
}

export const latestCard = (item: Item, kind: string): Card => ({
  to: item.url,
  title: item.title,
  meta: `${kind}, ${longDate(item.date)}`,
  cover: item.image,
  coverAlt: '', // the title is right below it
  tile: kind,
  color: kind === 'Video' ? 'var(--accent)' : 'var(--secondary)',
})
