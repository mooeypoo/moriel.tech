<script setup lang="ts">
/** A title that fills the width, whatever its length. Used for the promoted project. */
const props = withDefaults(defineProps<{ text: string, tag?: string }>(), { tag: 'h2' })
const el = useTemplateRef<HTMLElement>('el')
const size = ref<string>()
let observer: ResizeObserver | undefined

function fit() {
  const node = el.value
  const span = node?.firstElementChild
  if (!node || !span || !node.clientWidth) return
  const natural = span.getBoundingClientRect().width / Number.parseFloat(getComputedStyle(node).fontSize)
  size.value = `${Math.min(window.innerWidth * 0.25, node.clientWidth / natural)}px`
}

onMounted(() => {
  observer = new ResizeObserver(fit)
  observer.observe(el.value!)
  document.fonts.ready.then(fit)
})
onBeforeUnmount(() => observer?.disconnect())
// Before scripts run: a close guess from the number of letters.
const guess = computed(() => `min(25vw, ${Math.round(138 / props.text.length)}vw)`)
</script>

<template>
  <component :is="tag" ref="el" class="fit" :style="{ fontSize: size ?? guess }"><span>{{ text }}</span></component>
</template>

<style scoped>
.today .fit { grid-column: 1 / -1; font-stretch: 100%; font-weight: 900; line-height: .84; letter-spacing: -.03em; margin-left: -.03em; white-space: nowrap; }
</style>
