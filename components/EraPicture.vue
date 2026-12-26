<script setup lang="ts">
/** A picture. Before pictures sat inside pages, it was a file you opened: 1989 and 1992 show a link and its description. */
defineOptions({ inheritAttrs: false })
defineProps<{ src: string, alt?: string }>()
const { era } = useEra()
</script>

<template>
  <p v-if="era === '1989' || era === '1992'" class="r-file"><a :href="src">Picture</a>: {{ alt }}</p>
  <img v-else :src="src" :alt="alt" v-bind="$attrs">
</template>
