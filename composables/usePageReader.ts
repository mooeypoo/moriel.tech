/** For eras that comment on the page: runs `read` when the page is there, and again when what's on it changes. */
export function usePageReader(read: (_main: HTMLElement) => void) {
  let observer: MutationObserver | undefined
  let waiting = 0
  onMounted(() => {
    const main = document.getElementById('main')!
    read(main)
    observer = new MutationObserver(() => {
      cancelAnimationFrame(waiting)
      waiting = requestAnimationFrame(() => read(main))
    })
    observer.observe(main, { childList: true, subtree: true })
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    cancelAnimationFrame(waiting)
  })
}
