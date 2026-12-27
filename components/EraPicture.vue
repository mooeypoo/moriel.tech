<script setup lang="ts">
/**
 * A picture. In 1989 it was a file you opened, so there's a link and its description.
 * In 1992 it's tiny and slow.
 */
defineOptions({ inheritAttrs: false })
defineProps<{ src: string, alt?: string }>()
const { era } = useEra()
</script>

<template>
  <p v-if="era === '1989'" class="r-file"><a :href="src">Picture</a>: {{ alt }}</p>
  <SlowPicture v-else-if="era === '1992'" :src="tinyCopy(src)" :alt="alt" :width="$attrs.width" :height="$attrs.height" />
  <img v-else :src="src" :alt="alt" v-bind="$attrs">
</template>
