import { featuredFirst, GROUPS, mainDelivery, STATUS, type Card } from '~/utils/work'
import type { Site } from '~/utils/site'

/** Every project: featured ones first, then newest first. */
export async function useProjects(site: Site) {
  const { data } = await useAsyncData('projects', () => queryCollection('projects')
    .select('path', 'title', 'tagline', 'group', 'status', 'url', 'detail', 'added', 'cover', 'coverAlt', 'coverTall')
    .where('draft', '=', false).order('added', 'DESC').all())
  return featuredFirst(data.value ?? [], site.home.projects.featured)
}

/** Every talk: featured ones first, then the most recently given. */
export async function useTalks(site: Site) {
  const { data } = await useAsyncData('talks', () => queryCollection('talks')
    .select('path', 'title', 'description', 'deliveries', 'cover', 'coverAlt', 'coverTall').where('draft', '=', false).all())
  const latest = (t: { deliveries: { date: string }[] }) => t.deliveries.map(d => d.date).sort().at(-1)!
  return featuredFirst([...data.value ?? []].sort((a, b) => latest(b).localeCompare(latest(a))), site.home.talks.featured)
}

type Project = Awaited<ReturnType<typeof useProjects>>[number]
type Talk = Awaited<ReturnType<typeof useTalks>>[number]

export const projectCard = (p: Project): Card => ({
  to: p.detail ? p.path : p.url,
  title: p.title,
  meta: [GROUPS[p.group].label, STATUS[p.status]].filter(Boolean).join(', '),
  // Without a picture the tagline is the tile, so it isn't repeated below.
  text: p.cover ? p.tagline : undefined,
  tile: p.tagline,
  color: GROUPS[p.group].color,
  cover: p.cover,
  coverAlt: p.coverAlt,
  coverTall: p.coverTall,
})

export const talkCard = (t: Talk): Card => {
  const d = mainDelivery(t.deliveries)
  return {
    to: t.path,
    title: t.title,
    meta: t.cover ? `${d.event}, ${d.date.slice(0, 4)}` : `${d.format[0]!.toUpperCase()}${d.format.slice(1)}, ${d.date.slice(0, 4)}`,
    text: t.description,
    tile: d.event,
    color: d.format === 'podcast' ? 'var(--accent)' : 'var(--secondary)',
    cover: t.cover,
    coverAlt: t.coverAlt,
    coverTall: t.coverTall,
  }
}

/** Finds the title and address of everything a talk or project is related to. */
export function useRelated(key: string, related: { type: 'project' | 'talk' | 'post' | 'video', ref: string, label?: string }[]) {
  return useAsyncData(`related-${key}`, async () => {
    const found = await Promise.all(related.map(async ({ type, ref, label }) => {
      if (type === 'post' || type === 'video') return { type, to: ref, title: label ?? ref }
      const item = type === 'project'
        ? await queryCollection('projects').path(`/projects/${ref}`).where('draft', '=', false).select('path', 'title').first()
        : await queryCollection('talks').path(`/talks/${ref}`).where('draft', '=', false).select('path', 'title').first()
      return item && { type, to: item.path, title: label ?? item.title }
    }))
    return found.filter(item => !!item)
  })
}

/** One row for every time a talk was given, newest first. */
export const listDeliveries = (talks: Talk[]) => talks
  .flatMap(t => t.deliveries.map(d => ({ path: t.path, title: d.titleThere ?? t.title, event: d.event, date: d.date, year: d.date.slice(0, 4), format: d.format, link: mainLink(d) })))
  .sort((a, b) => b.date.localeCompare(a.date))

/** What search engines and shared links show. */
export function useWorkMeta(title: string, description: string, cover?: string) {
  useSeoMeta({
    title, ogTitle: title, description, ogDescription: description,
    ...(cover && { ogImage: `https://moriel.tech${cover}`, ogImageAlt: title, twitterCard: 'summary_large_image' as const }),
  })
}
