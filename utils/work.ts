export const GROUPS = {
  games: { label: 'Games', color: 'var(--secondary)' },
  experiments: { label: 'Experiments', color: 'var(--accent)' },
  tools: { label: 'Human-centered tools', color: 'var(--primary)' },
  products: { label: 'Products', color: 'var(--soft)' },
  playground: { label: 'Playground', color: 'var(--mute)' },
  archive: { label: 'Archive', color: 'var(--mute)' },
} as const

export const STATUS = { live: '', beta: 'in beta', soon: 'coming soon', archived: 'archived' } as const

/** One card on a wall. Without a picture, it shows `tile` in large words. */
export interface Card {
  to: string
  title: string
  meta: string
  text?: string
  cover?: string
  coverAlt?: string
  coverTall?: boolean
  tile: string
  color: string
}

/** The first `featured` names in their order, then the rest as they were. */
export function featuredFirst<T extends { path: string }>(items: T[], featured: string[]) {
  const rank = (item: T) => {
    const i = featured.indexOf(item.path.split('/').pop()!)
    return i < 0 ? featured.length : i
  }
  return [...items].sort((a, b) => rank(a) - rank(b))
}

/** The time to show first: the one marked `main`, or the first with a video, or the first. */
export const mainDelivery = <T extends { main?: boolean, video?: string }>(all: T[]) => all.find(d => d.main) ?? all.find(d => youtubePlayer(d.video)) ?? all[0]!

/**
 * Splits cards into rows of two and three that are always full, as evenly mixed as possible.
 * Returns true for each card that sits in a row of two.
 */
export function largeCards(count: number) {
  const choices = Array.from({ length: Math.floor(count / 2) + 1 }, (_, twos) => ({ twos, threes: (count - twos * 2) / 3 })).filter(c => Number.isInteger(c.threes))
  let { twos, threes } = choices.sort((a, b) => Math.abs(a.twos - a.threes) - Math.abs(b.twos - b.threes))[0] ?? { twos: 0, threes: 0 }
  const large: boolean[] = []
  // Start with a large row. Then whichever kind has more rows left goes next. On a tie, the other kind from the last row.
  while (twos + threes > 0) {
    if (twos && (!large.length || twos > threes || (twos === threes && !large.at(-1)))) { large.push(true, true); twos-- }
    else { large.push(false, false, false); threes-- }
  }
  return large
}

/** What to call the best link of a talk's delivery, or nothing when it has none. */
export function mainLink(d: { format: string, video?: string, audio?: string, eventUrl?: string }) {
  if (d.video) return { label: 'Watch', url: d.video }
  if (d.audio) return { label: 'Listen', url: d.audio }
  if (d.eventUrl) return { label: d.format === 'podcast' ? 'Episode' : 'Event page', url: d.eventUrl }
}

/** The address of a YouTube player, or nothing when it isn't a YouTube video. */
export function youtubePlayer(url?: string) {
  const id = url && /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{11})/.exec(url)?.[1]
  if (!id) return
  const start = /[?&]t=(\d+)/.exec(url)?.[1]
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${start ? `&start=${start}` : ''}`
}
