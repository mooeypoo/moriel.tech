import type { Era } from '~/utils/eras'

/** Buttons inside an era that lead to another one. The button disappears, so the page has to say where you are next. */
export function useWayOut() {
  const { setEra } = useEra()
  async function leaveTo(era: Era, target = '#main') {
    await setEra(era)
    await nextTick()
    const place = document.querySelector<HTMLElement>(target)
    // In a form: the first answer. Its very first field is hidden, to catch spam.
    const focusable = place?.matches('form') ? place.querySelector<HTMLElement>('input:checked') : place
    focusable?.focus({ preventScroll: true })
    if (target === '#main') scrollTo(0, 0)
    else place?.scrollIntoView()
  }
  return { leaveTo }
}
