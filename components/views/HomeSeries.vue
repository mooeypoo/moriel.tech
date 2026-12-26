<script setup lang="ts">
import type { Site } from '~/utils/site'

defineProps<{ site: Site }>()
const { newestIn } = await useLatest()
</script>

<template>
  <section class="series" aria-label="Series">
    <div v-for="s in site.series" :key="s.title">
      <h2>{{ s.title }}</h2>
      <p>{{ s.blurb }}</p>
      <p v-if="newestIn(s.title)" class="newest">Newest: <a :href="newestIn(s.title)!.url">{{ newestIn(s.title)!.title }}</a></p>
      <p class="actions"><a v-for="(l, i) in s.links" :key="l.url" class="btn" :class="i ? 'dark-line' : 'dark'" :href="l.url" :aria-label="`${l.label}: ${s.title}`">{{ l.label }}</a></p>
    </div>
  </section>
</template>

<style scoped>
/* One flat block per series, side by side, edge to edge. */
.series { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr)); color: var(--on-fill); }
.series > div { display: flex; flex-direction: column; padding: clamp(44px, 5.4vw, 88px) clamp(20px, 4.4vw, 72px); background: var(--accent); }
.series > div:nth-child(even) { background: var(--soft); }
.series > div:first-child { padding-left: var(--pad); }
.series > div:last-child { padding-right: var(--pad); }
.series :focus-visible { outline-color: var(--on-fill); }
h2 { max-width: 7em; font-size: clamp(2.8rem, 5.4vw, 5.8rem); line-height: .92; }
p { max-width: 26em; margin: 1.2rem 0 0; font-size: clamp(1.25rem, 1.6vw, 1.5rem); font-weight: 500; line-height: 1.35; }
.newest a { color: inherit; }
.series .actions { margin-top: auto; padding-top: 2rem; }

@media (max-width: 860px) {
  .series > div { padding-inline: var(--pad); }
}
</style>
