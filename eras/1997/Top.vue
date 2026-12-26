<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
</script>

<template>
  <div class="r-top">
    <p class="r-title">Moriel's Home Page</p>
    <img class="r-me" src="/img/moriel.webp" width="130" height="130" alt="Moriel Schottlender">
    <p><img src="/img/under-construction.gif" alt="Under construction"></p>
    <div class="r-marquee"><span>Welcome to my home page!!! Best viewed in Netscape Navigator 3.0 at 800x600.</span></div>
    <nav aria-label="Main">[ <RetroNav :site="site" separator=" | " /> ]</nav>
  </div>
</template>
