<script setup lang="ts">
import type { Site } from '~/utils/site'

defineProps<{ site: Site }>()
const { mixed, isVideo } = await useLatest()
const cards = mixed.map(i => latestCard(i, isVideo(i) ? 'Video' : 'Blog post'))
</script>

<template>
  <section class="latest" aria-labelledby="latest">
    <div class="bar">
      <h2 id="latest">{{ site.words.home.latest }}</h2>
      <p><NuxtLink class="btn line" to="/videos">All videos</NuxtLink> <a class="btn line" href="https://blog.moriel.tech">Read the blog</a></p>
    </div>
    <WorkWall v-if="cards.length" :cards="cards" heading="h3" lazy />
  </section>
</template>

<style scoped>
.latest { padding: clamp(64px, 8vw, 128px) var(--pad); background: var(--deep); }
.bar { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 20px 40px; }
.bar:not(:last-child) { margin-bottom: clamp(28px, 4vw, 64px); }
.bar h2 { font-size: clamp(2.8rem, 6.4vw, 6.8rem); line-height: .9; }
.bar p { display: flex; flex-wrap: wrap; gap: 12px; margin: 0; }
</style>
