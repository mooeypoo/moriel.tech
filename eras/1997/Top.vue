<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
const route = useRoute()
const stopped = ref(false)
const still = '/img/under-construction-still.gif'
</script>

<template>
  <header class="r-top" :class="{ stopped }">
    <p class="r-title"><NuxtLink to="/">Moriel's Home Page</NuxtLink></p>
    <template v-if="route.path === '/'">
      <!-- 150 pixels, stretched, as was the custom. -->
      <img class="r-me" src="/img/moriel-150px.jpg" width="200" height="200" alt="Moriel Schottlender">
      <picture>
        <source media="(prefers-reduced-motion: reduce)" :srcset="still">
        <img :src="stopped ? still : '/img/under-construction.gif'" width="574" height="51" alt="Under construction">
      </picture>
    </template>
    <div class="r-marquee"><span>Welcome to my home page!!! Best viewed in Netscape Navigator 3.0 at 800x600.</span></div>
    <!-- Anything that keeps moving needs an off switch. -->
    <p class="r-stop"><button type="button" :aria-pressed="stopped" @click="stopped = !stopped">Make it stop</button></p>
  </header>
  <nav aria-label="Main">[ <RetroNav :site="site" separator=" | " /> ]</nav>
</template>
