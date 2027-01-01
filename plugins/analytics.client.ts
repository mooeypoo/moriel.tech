import { HOST } from '~/analytics/events'

/** Counts visits, only on the live site and only when the build turned it on. Otherwise nothing is even downloaded. See docs/analytics.md. */
export default defineNuxtPlugin((nuxtApp) => {
  const isOn = document.querySelector('meta[name="count-visits"]')?.getAttribute('content') === 'on'
  if (!isOn || location.hostname !== HOST) return
  const counting = import('~/analytics').then(m => m.startCounting()).catch(() => undefined)
  const route = useRoute()
  const open = async () => {
    const c = await counting
    await nextTick()
    c?.open(nuxtApp.payload.error || nuxtApp._route.name === 'lost' ? '/lost' : route.path)
  }
  nuxtApp.hook('app:suspense:resolve', open)
  nuxtApp.hook('page:finish', open)
})
