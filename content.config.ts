import { defineCollection, defineContentConfig } from '@nuxt/content'
import { latestSchema, pageSchema, projectSchema, siteSchema, speakerSchema, talkSchema, themeSchema } from './content.schema'

// Files that start with "_" are templates, not content.
const files = (folder: string) => ({ include: `${folder}/*.md`, exclude: [`${folder}/_*.md`] })

export default defineContentConfig({
  collections: {
    site: defineCollection({ type: 'data', source: 'site.yml', schema: siteSchema }),
    latest: defineCollection({ type: 'data', source: 'latest.json', schema: latestSchema }),
    speaker: defineCollection({ type: 'data', source: 'speaker.yml', schema: speakerSchema }),
    projects: defineCollection({ type: 'page', source: files('projects'), schema: projectSchema }),
    talks: defineCollection({ type: 'page', source: files('talks'), schema: talkSchema }),
    themes: defineCollection({ type: 'page', source: files('themes'), schema: themeSchema }),
    pages: defineCollection({ type: 'page', source: files('pages'), schema: pageSchema }),
  },
})
