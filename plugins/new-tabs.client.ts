/**
 * Every link to another site opens in a new tab, wherever it comes from: a component, a Markdown file or a feed.
 * The description is for screen readers. Its words are in app.vue.
 */
export default defineNuxtPlugin(() => {
  function mark(link: HTMLAnchorElement) {
    const leaves = /^https?:$/.test(link.protocol) && link.host !== location.host
    if (leaves === (link.target === '_blank')) return
    if (leaves) {
      link.target = '_blank'
      link.setAttribute('aria-describedby', 'new-tab')
    }
    else {
      link.removeAttribute('target')
      link.removeAttribute('aria-describedby')
    }
  }
  document.querySelectorAll('a').forEach(mark)
  // Links that come later: other pages, other eras, filters.
  new MutationObserver(changes => changes.forEach(({ type, target, addedNodes }) => {
    if (type === 'attributes') return target instanceof HTMLAnchorElement && mark(target)
    addedNodes.forEach((node) => {
      if (!(node instanceof Element)) return
      if (node instanceof HTMLAnchorElement) mark(node)
      node.querySelectorAll('a').forEach(mark)
    })
  })).observe(document.body, { childList: true, subtree: true, attributeFilter: ['href'] })
})
