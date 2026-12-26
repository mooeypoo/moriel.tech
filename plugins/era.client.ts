import { isEra } from '~/utils/eras'
import { writeEraToUrl } from '~/composables/useEra'

/** Picks the first era: the URL, then the last visit, then today. The order here matters, see ADR 0002. */
export default defineNuxtPlugin((nuxtApp) => {
  const { era, setEra } = useEra()

  // Read the URL now. Once the router starts, the address may already have been rewritten.
  let first: string | null = null
  try { first = new URLSearchParams(location.search).get('era') || localStorage.getItem('era') }
  catch { /* storage is blocked */ }

  // Switch only after hydration has finished, or the two eras end up mixed on one page.
  let ready = false
  nuxtApp.hook('app:suspense:resolve', async () => {
    if (ready) return
    ready = true
    if (isEra(first)) await setEra(first)
    await nextTick()
    delete document.documentElement.dataset.booting
  })
  // Every move, including jumps within a page, writes a fresh address without the era.
  useRouter().afterEach(() => { if (ready) writeEraToUrl(era.value) })
})
