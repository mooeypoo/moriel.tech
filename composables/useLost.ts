/** Where the build makes the page for addresses without one. */
const MADE_AT = '/lost'

/**
 * For addresses without a page. 404.html is made in advance and shown at any address, so the router believes it's at /lost.
 * `asked` is the address that somebody really opened. It's empty until the page is running.
 */
export function useLost() {
  const route = useRoute()
  const isLost = computed(() => route.name === 'lost')
  const mounted = ref(false)
  onMounted(() => { mounted.value = true })
  const asked = computed(() => {
    if (!mounted.value || !isLost.value) return ''
    const path = (route.path === MADE_AT && (window as { askedFor?: string }).askedFor) || route.path
    try { return decodeURI(path) }
    catch { return path }
  })
  return { isLost, asked }
}

/** Remembers the address before the router changes it, and puts it back, so a typo can be fixed. */
export function useAskedAddress() {
  const route = useRoute()
  useHead({ script: [{ innerHTML: 'window.askedFor=location.pathname', tagPosition: 'head' }] })
  onNuxtReady(() => {
    const { askedFor } = window as { askedFor?: string }
    if (askedFor && route.path === MADE_AT && location.pathname === MADE_AT) history.replaceState(history.state, '', askedFor + location.search + location.hash)
  })
}
