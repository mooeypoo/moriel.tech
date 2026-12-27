<script setup lang="ts">
/** A small picture in a list. 1989 has none: the picture's own page links to it. In 1992 it's tiny and slow. */
defineProps<{ src: string, alt?: string }>()
const { era } = useEra()
</script>

<template>
  <SlowPicture v-if="era === '1992'" :src="tinyCopy(src)" :alt="alt" width="220" height="124" />
  <img v-else-if="era !== '1989'" :src="src" :alt="alt" loading="lazy">
</template>
