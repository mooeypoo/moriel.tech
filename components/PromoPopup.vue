<script setup lang="ts">
import type { Site } from '~/utils/site'

/** A short invitation to the promoted project, when `promotePopup` in site.yml is true. Once per visit, and never on top of a button or the promotion itself. */
const { site } = defineProps<{ site: Site }>()
const { era } = useEra()
const route = useRoute()
const popup = computed(() => ({ ...site.promoted.promo.popup, ...site.promoted.promo.popupEras?.find(p => p.era === era.value) }))

const WAIT = 9000
const QUIET = ['/contact', '/speaking', '/thanks']
const shown = ref(false)
const box = useTemplateRef('box')
let timer: ReturnType<typeof setTimeout> | undefined

const seen = () => {
  try { return sessionStorage.getItem('popup') === 'seen' }
  catch { return false }
}

/** Is this a bad moment? Then try again a second later. */
function inTheWay() {
  const path = route.path.replace(/\/$/, '')
  if (QUIET.includes(path) || path === site.promoted.path || document.hidden) return true
  const phone = innerWidth <= 640
  const area = { left: phone ? 0 : innerWidth - 420, top: innerHeight - (phone ? 280 : 240) }
  return [...document.querySelectorAll('.promo, .r-spot, main .btn, main .k-btn, main iframe, main button')].some((el) => {
    const r = el.getBoundingClientRect()
    const onScreen = r.width > 0 && r.bottom > 0 && r.top < innerHeight
    return onScreen && (el.matches('.promo, .r-spot, iframe') || (r.right > area.left && r.bottom > area.top))
  })
}
function tryToShow() {
  if (inTheWay()) timer = setTimeout(tryToShow, 1000)
  else {
    shown.value = true
    try { sessionStorage.setItem('popup', 'seen') }
    catch { /* it may show again on the next page load */ }
  }
}
function close() {
  // Don't leave keyboard users nowhere.
  if (box.value?.contains(document.activeElement)) document.getElementById('main')?.focus({ preventScroll: true })
  shown.value = false
}
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && shown.value) close() }
watch(() => route.path, () => { shown.value = false })
onMounted(() => {
  addEventListener('keydown', onKey)
  if (site.promotePopup && !seen()) timer = setTimeout(tryToShow, WAIT)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  removeEventListener('keydown', onKey)
})
</script>

<template>
  <!-- Not an <aside>: the retro skins draw a frame around those. -->
  <div ref="box" role="complementary" aria-label="Invitation" aria-live="polite">
    <div v-if="shown" class="popup">
      <img :src="popup.icon" alt="" width="72" height="72">
      <div>
        <p class="popup-title">{{ popup.title }}</p>
        <p>{{ popup.text }}</p>
        <p><a :href="site.promoted.url">{{ site.promoted.promo.button }}</a></p>
      </div>
      <button type="button" aria-label="Close" @click="close">×</button>
    </div>
  </div>
</template>

<style>
/* Place and size are the same in every era. The look is today's, and each era's skin replaces it. */
.popup { position: fixed; z-index: 25; right: 20px; bottom: 20px; display: flex; gap: 16px; align-items: center; width: 380px; padding: 18px 52px 18px 18px; }
.popup p { margin: 0; }
.popup img { flex: none; width: 72px; height: 72px; object-fit: contain; }
.popup button { position: absolute; top: 4px; right: 4px; width: 44px; height: 44px; padding: 0; border: 0; background: none; color: inherit; font-size: 1.7rem; line-height: 1; cursor: pointer; }
.today .popup { border-radius: 20px; background: var(--promo); color: var(--on-fill); line-height: 1.35; animation: popup .25s ease-out; }
.today .popup-title { font: 800 1.35rem/1.1 var(--font-display); font-stretch: 88%; }
.today .popup a { display: inline-block; padding: .3rem 0; color: inherit; font-weight: 700; }
.today .popup :focus-visible { outline-color: var(--on-fill); outline-offset: 0; }

@keyframes popup {
  from { transform: translateY(16px); opacity: 0; }
}

/* Clear of the era slider. */
@media (max-width: 1240px) {
  .popup { bottom: 92px; }
}

@media (max-width: 640px) {
  .popup { left: 12px; right: 12px; width: auto; }
}
</style>
