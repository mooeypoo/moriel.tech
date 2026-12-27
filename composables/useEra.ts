import type { Component } from 'vue'
import type { Era, RetroEra } from '~/utils/eras'

/** `picture` is an era's own way to show my photo on the homepage. `portrait` replaces the photos on the About page. `lost` is for addresses without a page. */
interface Skin { top?: Component, bottom?: Component, picture?: Component, portrait?: Component, lost?: Component }

// One download per era, only when somebody visits it.
const loaders: Record<RetroEra, () => Promise<{ default: Skin }>> = {
  1989: () => import('~/eras/1989'),
  1992: () => import('~/eras/1992'),
  1997: () => import('~/eras/1997'),
  2000: () => import('~/eras/2000'),
  2012: () => import('~/eras/2012'),
  2018: () => import('~/eras/2018'),
  future: () => import('~/eras/future'),
}

const skin = shallowRef<Skin | null>(null)

export function useEra() {
  /** The era on screen. */
  const era = useState<Era>('era', () => 'today')
  /** The era the visitor asked for. It runs ahead of `era` while a skin downloads. */
  const wanted = useState<Era>('era-wanted', () => 'today')

  async function setEra(next: Era) {
    wanted.value = next
    try {
      const loaded = next === 'today' ? null : (await loaders[next]()).default
      if (wanted.value !== next) return // the slider has moved on
      skin.value = loaded
      era.value = next
    }
    catch {
      if (wanted.value === next) wanted.value = era.value
      return
    }
    try { localStorage.setItem('era', next) }
    catch { /* private browsing: the URL still carries it */ }
    writeEraToUrl(next)
  }

  return { era, wanted, skin, setEra, isToday: computed(() => era.value === 'today') }
}

export function writeEraToUrl(era: Era) {
  const url = new URL(location.href)
  if (era === 'today') url.searchParams.delete('era')
  else url.searchParams.set('era', era)
  if (url.href !== location.href) history.replaceState(history.state, '', url)
}
