<script setup lang="ts">
import type { Site } from '~/utils/site'

/** The promoted project. `compact` is the card on /projects. */
const props = defineProps<{ project: Site['promoted'], compact?: boolean }>()
const isScreenshot = computed(() => props.project.promo.art.length === 1)
</script>

<template>
  <section class="promo" :class="{ compact }" aria-labelledby="promo-title">
    <FitTitle v-if="!compact" id="promo-title" :text="project.title" />
    <div class="words">
      <h2 v-if="compact" id="promo-title">{{ project.title }}</h2>
      <p class="tagline">{{ project.tagline }}</p>
      <p>{{ project.promo.pitch }}</p>
      <p class="actions">
        <a class="btn dark big" :href="project.url">{{ project.promo.action }}</a>
        <NuxtLink class="btn dark-line big" :to="project.path">Read the story</NuxtLink>
      </p>
    </div>
    <div v-if="isScreenshot" class="shot"><img :src="project.promo.art[0]" :alt="project.promo.artAlt" loading="lazy"></div>
    <div v-else class="party" aria-hidden="true"><img v-for="src in project.promo.art" :key="src" :src="src" alt="" loading="lazy"></div>
  </section>
</template>

<style scoped>
.promo { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 48px; padding: clamp(56px, 7vw, 112px) var(--pad) 0; background: var(--promo); color: var(--on-fill); overflow: hidden; }
.promo :focus-visible { outline-color: var(--on-fill); }
.words { padding: 32px 0 88px; }
.words p { max-width: 36em; margin: 0; }
.words .tagline { margin-bottom: .8rem; font-size: clamp(1.3rem, 2.1vw, 1.9rem); font-weight: 700; line-height: 1.3; }
.words .actions { margin-top: 1.8rem; }
.compact { padding: clamp(28px, 4vw, 64px) clamp(22px, 4vw, 64px) 0; border-radius: 28px; }
.compact .words { padding: 0 0 clamp(28px, 4vw, 64px); }
.compact h2 { margin-bottom: .18em; font-size: clamp(3.2rem, 7.4vw, 7.6rem); font-stretch: 100%; font-weight: 900; line-height: .88; }
.party { display: flex; align-items: flex-end; justify-content: flex-end; gap: 12px; min-width: 0; }

/* One height for all. If they do not fit, they shrink together. */
.party img { flex: 0 1 auto; min-width: 0; width: auto; height: clamp(120px, 17vw, 300px); object-fit: contain; object-position: bottom; image-rendering: pixelated; }
.shot { align-self: end; min-width: 0; overflow: hidden; border: 2px solid var(--on-fill); border-bottom: 0; border-radius: 20px 20px 0 0; }
.shot img { width: 100%; aspect-ratio: 16 / 7.4; object-fit: cover; object-position: top left; }

@media (max-width: 800px) {
  .promo { grid-template-columns: minmax(0, 1fr); }
  .words { padding-bottom: 40px; }
  .party { justify-content: center; }
  .party img { height: 34vw; }
}
</style>
