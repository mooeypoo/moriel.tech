import { defineCollection, defineContentConfig } from '@nuxt/content'
import { z } from 'zod'

const link = z.object({ label: z.string(), url: z.string() })

const promo = z.object({
  button: z.string().max(16),
  action: z.string(),
  color: z.string(),
  pitch: z.string(),
  art: z.array(z.string()),
  artAlt: z.string().optional(),
  popup: z.object({ title: z.string(), text: z.string(), icon: z.string() }),
  popupEras: z.record(z.string(), z.object({ title: z.string(), text: z.string() })).optional(),
})

export default defineContentConfig({
  collections: {
    site: defineCollection({
      type: 'data',
      source: 'site.yml',
      schema: z.object({
        promote: z.string(),
        hero: z.object({ headline: z.string(), lead: z.string(), method: z.string(), credibility: z.string() }),
        seenAt: z.array(z.string()),
        nav: z.array(link),
        socials: z.array(link.extend({ me: z.boolean().optional() })),
        signoff: z.string(),
      }),
    }),
    projects: defineCollection({
      type: 'page',
      source: 'projects/*.md',
      schema: z.object({
        title: z.string(),
        fullTitle: z.string().optional(),
        tagline: z.string().max(120),
        group: z.enum(['games', 'experiments', 'tools', 'products', 'playground', 'archive']),
        status: z.enum(['live', 'beta', 'soon', 'archived']),
        url: z.string(),
        cover: z.string().optional(),
        coverAlt: z.string().optional(),
        promo: promo.optional(),
      }),
    }),
  },
})
