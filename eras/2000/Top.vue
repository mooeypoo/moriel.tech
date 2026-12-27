<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
const route = useRoute()
const skipped = ref(false)
function skip() {
  skipped.value = true
  document.getElementById('main')?.focus({ preventScroll: true })
}
</script>

<template>
  <header class="r-banner"><img src="/img/clipart-notebookpencil.png" alt="" width="84" height="84"><b><NuxtLink to="/">Moriel does tech</NuxtLink></b></header>
  <div v-if="route.path === '/' && !skipped" class="r-intro" role="region" aria-label="Flash intro">
    <p>Loading Flash intro... 99%</p><span class="r-load" aria-hidden="true"><i /></span>
    <button type="button" @click="skip">Skip intro &gt;&gt;</button>
  </div>
  <nav aria-label="Main">
    <h2>Menu</h2>
    <RetroNav :site="site" />
    <h2>About me</h2>
    <img src="/img/moriel.webp" width="120" height="120" alt="Moriel Schottlender">
    <p class="r-88"><span>Made with<br><b>Notepad</b></span><span class="b">Get<br><b>Flash 5</b></span><span class="c">Valid<br><b>HTML 4.01</b></span></p>
  </nav>
</template>
