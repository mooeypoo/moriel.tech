<script setup lang="ts">
import type { Site } from '~/utils/site'

const props = defineProps<{ site: Site, separator?: string }>()
const items = computed(() => [
  { label: 'Home', url: '/' },
  ...props.site.nav,
  { label: 'Invite me', url: '/speaking' },
  { label: props.site.promoted.promo.button, url: props.site.promoted.url },
])
</script>

<template>
  <template v-for="(item, i) in items" :key="item.url">
    <template v-if="i && separator">{{ separator }}</template><NuxtLink :to="item.url">{{ item.label }}</NuxtLink>
  </template>
</template>
