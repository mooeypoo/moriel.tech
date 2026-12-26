<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
</script>

<template>
  <header class="r-navbar">
    <div><NuxtLink class="r-brand" to="/">Moriel Schottlender</NuxtLink><nav aria-label="Main"><RetroNav :site="site" /></nav></div>
    <a class="r-fork" href="https://github.com/mooeypoo/moriel.tech">Fork me on GitHub</a>
  </header>
</template>
