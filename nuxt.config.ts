import { ERA_BOOT_SCRIPT } from './utils/eras'

// Netlify sets CONTEXT. Anything that isn't the live site must stay out of search engines.
const isPreview = Boolean(process.env.CONTEXT) && process.env.CONTEXT !== 'production'

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  srcDir: '.',
  telemetry: false,
  modules: ['@nuxt/content'],
  css: ['~/assets/css/base.css'],
  components: [{ path: '~/components', pathPrefix: false }],

  // Shows "draft" labels while you work and on previews, never on the live site.
  runtimeConfig: { public: { showDrafts: isPreview || process.env.NODE_ENV === 'development' } },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Moriel Schottlender',
      titleTemplate: '%s · moriel.tech',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Moriel Schottlender' },
        { name: 'twitter:card', content: 'summary_large_image' },
        ...(isPreview ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'alternate', type: 'application/rss+xml', title: 'Moriel Writes Tech', href: 'https://blog.moriel.tech/rss.xml' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/Anybody.woff2', crossorigin: '' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/FamiljenGrotesk.woff2', crossorigin: '' },
      ],
      script: [{ innerHTML: ERA_BOOT_SCRIPT, tagPosition: 'head' }],
    },
  },

  // Keep loaded content when the era changes. See composables/useContent.ts
  experimental: { purgeCachedData: false },

  content: {
    experimental: { sqliteConnector: 'native' },
    renderer: { anchorLinks: false },
  },

  nitro: {
    preset: 'static',
    // /talks.html instead of /talks/index.html, so opening /talks doesn't need a redirect.
    prerender: { autoSubfolderIndex: false, crawlLinks: true, failOnError: true, routes: ['/', '/thanks', '/404.html'] },
  },
})
