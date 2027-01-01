<script setup lang="ts">
import type { Site } from '~/utils/site'

defineProps<{ site: Site }>()
const { isToday } = useEra()
</script>

<template>
  <footer :class="{ site: isToday }">
    <p class="sign">{{ site.signoff }}</p>
    <ul>
      <li v-for="s in site.socials" :key="s.url"><a :href="s.url" :rel="s.me ? 'me' : undefined">{{ s.label }}</a></li>
      <li><NuxtLink to="/about#credits-and-thanks">Credits and thanks</NuxtLink></li>
      <li><NuxtLink to="/privacy">Privacy</NuxtLink></li>
    </ul>
  </footer>
</template>

<style scoped>
.site { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px 48px; padding: 52px var(--pad) 120px; background: var(--deep); }
.site .sign { margin: 0; font-weight: 700; font-size: 1.3rem; }
.site ul { display: flex; flex-wrap: wrap; gap: 4px 22px; margin: 0; padding: 0; list-style: none; }
.site a { display: inline-block; padding: .25rem 0; color: var(--soft); }
</style>
