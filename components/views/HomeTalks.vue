<script setup lang="ts">
import type { Site } from '~/utils/site'

const { site } = defineProps<{ site: Site }>()
const talks = await useTalks(site)
const { star, given, others } = pickTalks(talks, site)
</script>

<template>
  <section class="talks" aria-labelledby="talks">
    <h2 id="talks">{{ site.words.home.talks }}</h2>
    <VideoCover v-if="given.video" :title="star.title" :video="given.video" :note="talkCard(star).meta"><WorkPicture v-bind="talkCard(star)" /></VideoCover>
    <NuxtLink v-else :to="star.path"><WorkPicture v-bind="talkCard(star)" /></NuxtLink>
    <div class="others">
      <article v-for="t in others.slice(0, 3)" :key="t.path">
        <h3><NuxtLink :to="t.path">{{ t.title }}</NuxtLink></h3>
        <p>{{ mainDelivery(t.deliveries).event }}, {{ mainDelivery(t.deliveries).date.slice(0, 4) }}</p>
      </article>
      <p class="every"><NuxtLink class="btn line" to="/talks">See all {{ talks.length }} talks and podcasts</NuxtLink></p>
    </div>
  </section>
</template>

<style scoped>
.talks { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: clamp(28px, 3.4vw, 56px); padding: clamp(64px, 8vw, 128px) var(--pad); }
.talks > h2 { grid-column: 1 / -1; font-size: clamp(3rem, 7.6vw, 8rem); line-height: .9; }
.others { display: flex; flex-direction: column; gap: clamp(24px, 2.4vw, 40px); }
h3 { font-size: clamp(1.5rem, 1.9vw, 1.9rem); line-height: 1.08; }
h3 a { color: var(--ink); text-decoration: none; }
h3 a:hover { text-decoration: underline; }
article p { margin: .5rem 0 0; color: var(--mute); }
.every { margin: auto 0 0; }

@media (max-width: 1000px) {
  .talks { grid-template-columns: minmax(0, 1fr); }
}
</style>
