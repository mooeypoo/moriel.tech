import { fileURLToPath } from 'node:url'
import { publicPaths } from './analytics/public-paths'
import { ERA_BOOT_SCRIPT } from './utils/eras'

// Netlify sets CONTEXT. Anything that isn't the live site must stay out of search engines.
const isPreview = Boolean(process.env.CONTEXT) && process.env.CONTEXT !== 'production'
// Off unless Netlify's settings say COUNT_VISITS=on, for the live site. See docs/analytics.md.
const countVisits = process.env.CONTEXT === 'production' && process.env.COUNT_VISITS === 'on'

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  srcDir: '.',
  telemetry: false,
  modules: ['@nuxt/content'],
  css: ['~/assets/css/base.css'],
  components: [{ path: '~/components', pathPrefix: false }],

  // Every page, and the parts of a written page (headings, paragraphs, lists), come with the first download.
  // As separate files, any that failed to arrive, like after a new version went live, took the text with them.
  hooks: {
    'pages:extend': (pages) => {
      for (const page of pages) page._sync = true // not in Nuxt's docs. The test "a page keeps its text" says if it stops working
    },
    'components:extend': (components) => {
      // Nuxt 4.7 fails if there's nothing left to load later, so ProseScript stays as it was. Nothing here uses it.
      for (const c of components) if (c.pascalName.startsWith('Prose') && c.pascalName !== 'ProseScript') c.global = 'sync'
    },
  },

  // Shows "draft" labels while you work and on previews, never on the live site.
  runtimeConfig: { public: { showDrafts: isPreview || process.env.NODE_ENV === 'development', countVisits } },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Moriel Schottlender',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Moriel Schottlender' },
        { property: 'og:locale', content: 'en_US' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:creator', content: '@mooeypoo' },
        ...(isPreview ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
        ...(countVisits ? [{ name: 'count-visits', content: 'on' }] : []),
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', type: 'image/png', href: '/icon-192.png', sizes: '192x192' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'alternate', type: 'application/rss+xml', title: 'Moriel Writes Tech', href: 'https://blog.moriel.tech/rss.xml' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/Anybody.woff2', crossorigin: '' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/FamiljenGrotesk.woff2', crossorigin: '' },
      ],
      script: [{ innerHTML: ERA_BOOT_SCRIPT, tagPosition: 'head' }],
    },
  },

  // Every page is made in advance. Without this, Nuxt looks that up in a file that's gone once a newer version is live,
  // and a tab that was already open showed pages without their content.
  routeRules: { '/**': { prerender: true } },

  vite: { define: { __PUBLIC_PATHS__: JSON.stringify(publicPaths(fileURLToPath(new URL('content', import.meta.url)))) } },

  // Keep loaded content when the era changes. See composables/useContent.ts
  experimental: { purgeCachedData: false },

  content: {
    experimental: { sqliteConnector: 'native' },
    renderer: { anchorLinks: false },
  },

  nitro: {
    preset: 'static',
    // /talks.html instead of /talks/index.html, so opening /talks doesn't need a redirect.
    prerender: { autoSubfolderIndex: false, crawlLinks: true, failOnError: true, routes: ['/', '/thanks', '/lost'] },
  },
})
