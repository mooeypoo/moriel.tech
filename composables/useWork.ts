import { featuredFirst, GROUPS, mainDelivery, STATUS, type Card } from '~/utils/work'
import type { Site } from '~/utils/site'

/** Every project: featured ones first, then newest first. */
export async function useProjects(site: Site) {
  const { data } = await useContent('projects', () => queryCollection('projects')
    .select('path', 'title', 'tagline', 'group', 'status', 'url', 'detail', 'added', 'cover', 'coverAlt', 'coverTall', 'themes')
    .where('draft', '=', false).order('added', 'DESC').all())
  return featuredFirst(data.value ?? [], site.home.projects.featured)
}

/** Every talk: featured ones first, then the most recently given. */
export async function useTalks(site: Site) {
  const { data } = await useContent('talks', () => queryCollection('talks')
    .select('path', 'title', 'description', 'deliveries', 'cover', 'coverAlt', 'coverTall', 'themes').where('draft', '=', false).all())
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
  return useContent(`related-${key}`, async () => {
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

interface Meta { cover?: string, coverAlt?: string, coverTall?: boolean, /** Shows the site's main picture. */ main?: boolean }

/** What search engines and shared links show. A page without a wide picture gets a drawn one, with its heading on it. */
export function useWorkMeta(title: string, description: string, { cover, coverAlt = title, coverTall, main }: Meta = {}) {
  const path = useRoute().path.replace(/\/+$/, '')
  const url = pageAddress(path)
  const [image, alt] = main
    ? ['/share.jpg', 'Moriel Schottlender on stage, beside the words "Software is human"']
    : cover && !coverTall
      ? [shareCopy(cover), coverAlt]
      : [shareCard(path), cover ? `${title}, beside a phone: ${coverAlt}` : `${title}, beside a photo of Moriel Schottlender on stage`]
  useSeoMeta({
    title, ogTitle: title, description, ogDescription: description, ogUrl: url,
    ogImage: HOME + image, ogImageAlt: alt, ogImageWidth: 1200, ogImageHeight: 630,
  })
  // One address for each page, whatever era it's shown in.
  useHead({ link: [{ rel: 'canonical', href: url }] })
}

/** Facts about a page, for search engines. */
export const useFacts = (facts: object) => useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...facts }) }] })

/** Lets search engines show "Talks > Wait, ?tahW" instead of the address. */
export const useBreadcrumb = (section: string, title: string) => {
  const { path } = useRoute()
  useFacts({ '@type': 'BreadcrumbList', 'itemListElement': [
    { '@type': 'ListItem', 'position': 1, 'name': section, 'item': pageAddress(path.slice(0, path.indexOf('/', 1))) },
    { '@type': 'ListItem', 'position': 2, 'name': title, 'item': pageAddress(path) },
  ] })
}

/** Who this site is about, for useFacts: on the homepage with the site's name, and on About as a profile. */
export async function usePerson(site: Site, page: 'home' | 'about') {
  const { data } = await useContent('person', () => queryCollection('speaker').select('name', 'title', 'employer', 'headshots').first())
  const { name, title, employer, headshots } = data.value!
  const person = {
    '@type': 'Person', '@id': `${HOME}/#moriel`, name, 'url': `${HOME}/`, 'jobTitle': title,
    'worksFor': { '@type': 'Organization', 'name': employer },
    ...(headshots[0] && { image: HOME + headshots[0].file }),
    'sameAs': site.socials.filter(s => s.label !== 'RSS').map(s => s.url),
  }
  return page === 'home'
    ? { '@graph': [{ '@type': 'WebSite', name, 'alternateName': 'moriel.tech', 'url': `${HOME}/`, 'publisher': { '@id': person['@id'] } }, person] }
    : { '@type': 'ProfilePage', 'url': pageAddress('/about'), 'mainEntity': person }
}

/** The featured talk to watch first, and the other featured ones. */
export function pickTalks(talks: Talk[], site: Site) {
  const featured = talks.slice(0, site.home.talks.featured.length || 4)
  const star = featured.find(t => youtubePlayer(mainDelivery(t.deliveries).video)) ?? featured[0]!
  return { star, given: mainDelivery(star.deliveries), others: featured.filter(t => t !== star) }
}

/** The homepage's projects, as `home.projects` in site.yml asks. The promoted one has its own band. */
export function pickProjects(projects: Project[], site: Site) {
  const { mode, featured, count } = site.home.projects
  const pool = projects.filter(p => p.path !== site.promoted.path && p.group !== 'archive')
  const chosen = pool.filter(p => featured.includes(p.path.split('/').pop()!))
  if (mode === 'chosen' && chosen.length) return chosen.slice(0, count)
  const newest = [...pool].sort((a, b) => b.added.localeCompare(a.added))
  // "random" is shuffled in the browser, so the built page stays the same for everybody.
  return mode === 'random' ? newest : newest.slice(0, count)
}

/** What I work on, each theme with a few examples. */
export async function useThemes(talks: Talk[], projects: Project[], site: Site) {
  const { data } = await useContent('themes', () => queryCollection('themes').select('path', 'title', 'blurb', 'order').order('order', 'ASC').all())
  const used = new Set<string>() // an example appears under one theme only
  return (data.value ?? []).map(({ path, title, blurb }) => {
    const slug = path.split('/').pop()!
    const has = (item: { themes: string[], path?: string }) => item.themes.includes(slug) && !used.has(item.path ?? '')
    const examples = [
      ...site.series.filter(has).map(s => ({ kind: 'Series', title: s.title, to: s.links[0]!.url })),
      ...projects.filter(has).slice(0, 2).map(p => ({ kind: 'Project', title: p.title, to: p.detail ? p.path : p.url })),
      ...talks.filter(has).slice(0, 2).map(t => ({ kind: t.deliveries[0]!.format === 'podcast' ? 'Podcast' : 'Talk', title: t.title, to: t.path })),
    ]
    const shown = examples.slice(0, 3)
    shown.forEach(e => used.add(e.to))
    return { title, blurb, examples: shown }
  })
}
