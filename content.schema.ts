// The shape of every content file. The site and `scripts/validate-content.ts` both use it.
import { z } from 'zod'

const era = z.enum(['1989', '1992', '1997', '2000', '2012', '2018', 'today', 'future'])
const url = z.string().regex(/^https?:\/\/\S+$/, 'must be a full address, starting with https://')
const image = z.string().regex(/^\/img\/\S+$/, 'must be a file in public/, written like /img/projects/name.webp')
const date = z.string({ error: 'must be a date in quotes, like "2026-12-26", "2026-12" or "2026"' })
  .regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'must look like "2026-12-26", "2026-12" or "2026"')
const slugs = z.array(z.string()).default([])

const related = z.array(z.object({
  type: z.enum(['project', 'talk', 'post', 'video']),
  /** A file name for a project or talk, a full address for a post or video. */
  ref: z.string(),
  label: z.string().optional(),
})).default([])

const promo = z.object({
  button: z.string().max(16, 'must be 16 characters or less, to fit a phone'),
  action: z.string(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i, 'must look like "#ffc83d"'),
  pitch: z.string(),
  art: z.array(image).min(1),
  artAlt: z.string().optional(),
  popup: z.object({ title: z.string(), text: z.string(), icon: image }),
  /** Different words for some eras. A list, because Nuxt Content breaks keys that are numbers, like 1989. */
  popupEras: z.array(z.object({
    era,
    title: z.string(),
    text: z.string(),
  })).default([]),
})

const shared = {
  title: z.string(),
  themes: slugs,
  cover: image.optional(),
  coverAlt: z.string().optional(),
  /** true for a phone screenshot: it stands on a colored tile instead of being cropped wide. */
  coverTall: z.boolean().default(false),
  related,
  /** true hides it from the site. */
  draft: z.boolean().default(false),
  /** true once Moriel has edited the write-up. */
  reviewed: z.boolean().default(false),
}

export const projectSchema = z.object({
  ...shared,
  fullTitle: z.string().optional(),
  tagline: z.string().max(120, 'must be 120 characters or less'),
  group: z.enum(['games', 'experiments', 'tools', 'products', 'playground', 'archive']),
  status: z.enum(['live', 'beta', 'soon', 'archived']),
  url,
  added: date,
  license: z.string().optional(),
  links: z.array(z.object({
    label: z.string(),
    url,
    kind: z.enum(['play', 'visit', 'source', 'docs', 'download', 'video', 'post', 'other']),
  })).default([]),
  /** false makes the card link straight to `url`. */
  detail: z.boolean().default(true),
  promo: promo.optional(),
})

export const talkSchema = z.object({
  ...shared,
  description: z.string(),
  deliveries: z.array(z.object({
    event: z.string(),
    date,
    format: z.enum(['keynote', 'talk', 'workshop', 'lightning', 'livestream', 'podcast', 'panel', 'comedy']),
    /** true for the time to show first: its video plays on the talk's page. Otherwise it's the newest with a video. */
    main: z.boolean().optional(),
    /** What it was called there, when that differs from the title. */
    titleThere: z.string().optional(),
    city: z.string().optional(),
    eventUrl: url.optional(),
    video: url.optional(),
    audio: url.optional(),
    slides: url.optional(),
    transcript: url.optional(),
  })).min(1),
})

export const themeSchema = z.object({ title: z.string(), shortTitle: z.string(), blurb: z.string(), order: z.number() })

export const pageSchema = z.object({
  title: z.string(),
  /** The big words on the page, when they differ from the title. */
  heading: z.string().optional(),
  description: z.string(),
  photos: z.array(z.object({ file: image, alt: z.string() })).default([]),
  updated: date.optional(),
  /** true once Moriel has edited the text. */
  reviewed: z.boolean().default(false),
})

const latestItem = z.object({ title: z.string(), date: z.string(), url, series: z.array(z.string()), image: z.string().optional() })
/** Written by scripts/fetch-latest.ts before every build. */
export const latestSchema = z.object({ videos: z.array(latestItem), posts: z.array(latestItem) })

const menuLink = z.object({ label: z.string(), url: z.string() })

export const siteSchema = z.object({
  promote: z.string(),
  /** Shows the popup for the promoted project. */
  promotePopup: z.boolean().default(false),
  home: z.object({
    projects: z.object({
      mode: z.enum(['chosen', 'latest', 'random']),
      count: z.number().int().positive(),
      featured: z.array(z.string()),
    }),
    talks: z.object({ featured: z.array(z.string()) }),
  }),
  /** Lines that today's layout and the retro one both show. */
  words: z.object({
    home: z.object({ seenAt: z.string(), themes: z.string(), talks: z.string(), latest: z.string(), projects: z.string() }),
    projects: z.object({ intro: z.string(), archive: z.string(), more: z.string() }),
    talks: z.object({ all: z.string() }),
    videos: z.object({ notice: z.string() }),
    invite: z.object({ home: z.string(), about: z.string(), talks: z.string(), talk: z.string(), podcast: z.string() }),
  }),
  description: z.string().max(160),
  hero: z.object({ headline: z.string(), lead: z.string(), method: z.string(), credibility: z.string() }),
  seenAt: z.array(z.string()),
  series: z.array(z.object({
    title: z.string(),
    blurb: z.string(),
    themes: slugs,
    links: z.array(z.object({ label: z.string(), url })).min(1),
  })),
  /** `eras` renames a link in some eras. Optional, because Nuxt Content ignores defaults inside a list. */
  nav: z.array(menuLink.extend({ eras: z.array(z.object({ era, label: z.string() })).optional() })),
  socials: z.array(menuLink.extend({ me: z.boolean().optional() })),
  signoff: z.string(),
})

export const speakerSchema = z.object({
  name: z.string(),
  title: z.string(),
  employer: z.string(),
  pronouns: z.string(),
  pronunciation: z.string(),
  location: z.string(),
  bios: z.object({ short: z.string(), medium: z.string(), long: z.string() }),
  disclaimer: z.object({ text: z.string(), optional: z.boolean(), note: z.string() }),
  oneLiner: z.string(),
  avNeeds: z.string(),
  headshots: z.array(z.object({ file: image, alt: z.string() })),
  testimonials: z.array(z.object({ quote: z.string(), name: z.string(), role: z.string().optional() })),
  availability: z.string(),
  topics: z.array(z.object({ title: z.string(), blurb: z.string().optional(), audience: z.string().optional(), link: menuLink.optional() })),
  formats: z.array(z.object({
    title: z.string(),
    /** What the form chooses when somebody clicks it. */
    type: z.enum(['speaking', 'workshop', 'comedy', 'podcast', 'other']),
  })),
})
