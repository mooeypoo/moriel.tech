<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
const route = useRoute()
const bragging = ref(true)
</script>

<template>
  <header class="r-navbar">
    <div><NuxtLink class="r-brand" to="/">Moriel Schottlender</NuxtLink><nav aria-label="Main"><RetroNav :site="site" /></nav></div>
    <a class="r-fork" href="https://github.com/mooeypoo/moriel.tech">Fork me on GitHub</a>
  </header>
  <div v-if="bragging && route.path === '/'" class="r-alert" role="region" aria-label="Good news">
    <p><strong>This site is responsive!</strong> <span class="r-big">Go ahead, make your window smaller. Now bigger. Everybody does it.</span><span class="r-small">Go ahead, turn your phone sideways. Now back. Everybody does it.</span></p>
    <button type="button" aria-label="Close" @click="bragging = false">×</button>
  </div>
</template>
