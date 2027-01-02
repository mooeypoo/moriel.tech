import { init, track, type PlausibleRequestPayload } from '@plausible-analytics/tracker'
import { youtubePlayer } from '../utils/work'
import { approvedSource, countedAddress, EVENTS, isAllowed, meaningOf, PROPERTY, talkPlace, youtubeKind, type Details, type EventName } from './events'
import { whenSeen } from './seen'

declare const __PUBLIC_PATHS__: string[]

const TALKS = '[aria-labelledby="talks"] a[href^="/talks/"], .r-latest a[href^="/talks/"]'

/** What's worth seeing on a page. All of it is found by where links lead, so it works the same in every era. */
function worthSeeing(path: string): { name: EventName, details: Details, elements: Element[] }[] {
  const all = (selector: string) => [...document.querySelectorAll(selector)]
  const invites = all('main :is(.btn, .k-btn)[href="/speaking"]')
  const inBand = (el: Element) => Boolean(el.closest('.invite, .r-invite'))
  const talks = path === '/' ? all(`main :is(${TALKS})`) : path === '/talks' ? all('main a[href^="/talks/"]') : []
  return [
    { name: 'Talks Visible', details: { place: path === '/' ? 'home' : 'talks' }, elements: talks },
    { name: 'Invite Visible', details: { place: 'hero' }, elements: invites.filter(el => !inBand(el)) },
    { name: 'Invite Visible', details: { place: 'band' }, elements: invites.filter(inBand) },
  ]
}

export function startCounting() {
  let path = ''
  let address: string | undefined
  let arrived = false
  /** What was already counted since this page opened. */
  const done = new Set<string>()
  const watched = new Map<string, { elements: Element[], stop: () => void }>()

  init({
    domain: PROPERTY,
    autoCapturePageviews: false,
    bindToWindow: false,
    logging: false,
    // The last check: builds the message again from approved parts only. Engagement messages skip this step,
    // but they repeat the address of the last page view that passed it.
    transformRequest: ({ n, d, v, p }: PlausibleRequestPayload) => {
      const details = p as Details | undefined
      if (!address || (n === 'pageview' ? details : !isAllowed(n, details))) return null
      const clean = { n, u: address, d, v, r: approvedSource(document.referrer) } as PlausibleRequestPayload
      if (details) clean.p = details
      if (n.endsWith(' Visible') || n === 'Portfolio Viewed') clean.i = false
      return clean
    },
  })

  function count(name: EventName, details: Details = {}) {
    if (address && isAllowed(name, details)) track(name, Object.keys(EVENTS[name]).length ? { props: details } : {})
  }
  function countOnce(name: EventName, details: Details = {}) {
    const key = name + Object.values(details)
    if (done.has(key)) return
    done.add(key)
    count(name, details)
  }
  /** Looks for things to see. Ones that are still there keep their second. */
  function look() {
    const found = new Map((address ? worthSeeing(path) : []).map(w => [w.name + Object.values(w.details), w]))
    for (const [key, { elements, stop }] of watched) {
      const now = found.get(key)?.elements
      if (now?.length === elements.length && now.every((el, i) => el === elements[i])) continue
      stop()
      watched.delete(key)
    }
    for (const [key, { name, details, elements }] of found) {
      if (!elements.length || done.has(key) || watched.has(key)) continue
      watched.set(key, { elements, stop: whenSeen(elements, () => countOnce(name, details)) })
    }
  }
  // Changing the era replaces the page's elements, some time later.
  let soon: ReturnType<typeof setTimeout> | undefined
  new MutationObserver(() => {
    soon ??= setTimeout(() => {
      soon = undefined
      look()
    }, 100)
  }).observe(document.body, { childList: true, subtree: true })

  document.addEventListener('click', onClick, true)
  document.addEventListener('auxclick', onClick, true)
  function onClick(event: MouseEvent) {
    if (event.button > 1 || !(event.target instanceof Element)) return
    if (event.target.closest('.dial button')) return countOnce('Timeline Used')
    const link = event.target.closest('a')
    if (!link) return
    // The same rule as VideoCover: a plain click plays the video here, and any other click opens YouTube.
    const plain = event.type === 'click' && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey
    if (link.closest('.video') && plain && youtubePlayer(link.href)) {
      const place = talkPlace(path)
      count('Video Started', { place: path === '/videos' ? 'videos' : place })
      // The Videos page plays videos that aren't talks.
      if (place !== 'other') count('Talk Opened', { place, way: 'play' })
      return
    }
    const place = link.closest('footer') ? 'footer' : !link.closest('main') ? 'menu' : link.closest('.invite, .r-invite') ? 'band' : link.matches('.btn, .k-btn') ? 'hero' : 'text'
    const to = new URL(link.href)
    const meaning = meaningOf(to, path, place)
    if (meaning) count(...meaning)
    const kind = youtubeKind(to)
    if (kind) count('YouTube Link Clicked', { kind, place: place === 'menu' || place === 'footer' ? place : 'page' })
  }
  document.addEventListener('input', ({ target }) => {
    if (!(target instanceof HTMLElement)) return
    if (target.closest('.dial')) return countOnce('Timeline Used')
    // Only that somebody started, and which kind they chose. Never what they type.
    const form = target.closest('form.booking')
    if (!form || target.matches('[name="type"]')) return
    const kind = form.querySelector<HTMLInputElement>('[name="type"]:checked')?.value ?? ''
    if (kind === 'other') countOnce('Contact Started')
    else countOnce('Speaking Contact Started', { kind })
  })

  return {
    /** A page is on screen. Calling it again for the same page does nothing. */
    open(next: string) {
      const clean = next.replace(/(.)\/+$/, '$1')
      if (clean === path) return
      path = clean
      address = countedAddress(path, __PUBLIC_PATHS__)
      done.clear()
      watched.forEach(({ stop }) => stop())
      watched.clear()
      // For a page that isn't counted this sends nothing, and stops the clock of the page before it.
      track('pageview', {})
      if (address && !arrived) {
        arrived = true
        count('Portfolio Viewed')
      }
      look()
    },
  }
}
