<script setup lang="ts">
/** 1992: a tiny picture, stretched, that takes ten seconds to arrive and gets stuck on the way. It starts when you can see it. */
defineOptions({ inheritAttrs: false })
defineProps<{ src: string, alt?: string }>()
const state = ref<'waiting' | 'loading' | 'done'>('waiting')
const frame = useTemplateRef('frame')
let observer: IntersectionObserver | undefined
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (!entry!.isIntersecting) return
    observer!.disconnect()
    state.value = 'loading'
  })
  observer.observe(frame.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="r-slow" :class="state">
    <div ref="frame" class="r-frame"><img :src="src" :alt="alt" v-bind="$attrs" @animationend="state = 'done'"></div>
    <p v-if="state !== 'done'">Loading image…</p>
  </div>
</template>
