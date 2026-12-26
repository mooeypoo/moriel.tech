<script setup lang="ts">
import type { Site } from '~/utils/site'

defineProps<{ site: Site }>()
const { era } = useEra()
</script>

<template>
  <div class="r-hero">
    <img v-if="era === '2012' || era === 'future'" class="r-me" src="/img/moriel.webp" width="200" height="200" alt="Moriel Schottlender">
    <h1>{{ site.hero.headline }}</h1>
    <p class="r-lead">{{ site.hero.lead }} {{ site.hero.method }}</p>
    <p class="r-cred">I'm Moriel Schottlender. {{ site.hero.credibility }}</p>
    <p class="r-act"><NuxtLink class="k-btn" to="/speaking">Invite me to speak</NuxtLink> <a href="https://www.youtube.com/@MorielTech">Watch on YouTube</a></p>
  </div>
  <section class="r-seen">
    <h2>As seen at</h2>
    <p>{{ site.seenAt.join(', ') }}</p>
  </section>
  <section class="r-spot">
    <h2>{{ site.promoted.fullTitle ?? site.promoted.title }}</h2>
    <img v-if="site.promoted.cover" :src="site.promoted.cover" :alt="site.promoted.coverAlt" width="360" height="189">
    <div>
      <p>{{ site.promoted.tagline }} {{ site.promoted.promo.pitch }}</p>
      <p class="r-act"><a class="k-btn" :href="site.promoted.url">{{ site.promoted.promo.button }}</a> <NuxtLink :to="site.promoted.path">Read the story</NuxtLink></p>
    </div>
  </section>
</template>
