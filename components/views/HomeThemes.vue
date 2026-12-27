<script setup lang="ts">
import type { Site } from '~/utils/site'

const { site } = defineProps<{ site: Site }>()
const [talks, projects] = await Promise.all([useTalks(site), useProjects(site)])
const themes = await useThemes(talks, projects, site)
</script>

<template>
  <section class="themes" aria-labelledby="themes">
    <h2 id="themes">{{ site.words.home.themes }}</h2>
    <div v-for="t in themes" :key="t.title" class="theme">
      <h3>{{ t.title }}</h3>
      <div>
        <p>{{ t.blurb }}</p>
        <ul v-if="t.examples.length">
          <li v-for="e in t.examples" :key="e.to"><span>{{ e.kind }}</span><NuxtLink :to="e.to">{{ e.title }}</NuxtLink></li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.themes { padding: clamp(64px, 8vw, 128px) var(--pad); }
.themes > h2 { margin-bottom: clamp(28px, 4vw, 64px); font-size: clamp(1.5rem, 2.2vw, 2.1rem); color: var(--secondary); }
.theme { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 20px clamp(28px, 5vw, 88px); padding: clamp(28px, 3.4vw, 52px) 0; border-top: 1px solid var(--line); }
h3 { max-width: 12em; font-size: clamp(2.3rem, 4.9vw, 5.2rem); line-height: .94; }
p { max-width: 32em; margin: 0; color: var(--soft); font-size: clamp(1.2rem, 1.5vw, 1.4rem); line-height: 1.45; }
ul { display: grid; gap: .55rem; margin: 1.4rem 0 0; padding: 0; list-style: none; }
li { display: grid; grid-template-columns: 5rem minmax(0, 1fr); }
li span { color: var(--mute); }

@media (max-width: 800px) {
  .theme { grid-template-columns: minmax(0, 1fr); }
}
</style>
