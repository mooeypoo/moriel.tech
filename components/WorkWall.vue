<script setup lang="ts">
import type { Card } from '~/utils/work'

/** Cards that always fill whole rows: rows of two and three take turns. */
const props = withDefaults(defineProps<{ cards: Card[], heading?: 'h2' | 'h3', lazy?: boolean }>(), { heading: 'h2' })
const large = computed(() => largeCards(props.cards.length))
</script>

<template>
  <ul class="wall" :class="{ single: cards.length === 1, odd: cards.length % 2 }">
    <li v-for="(c, i) in cards" :key="c.to" :class="{ large: large[i] }">
      <WorkPicture v-bind="c" :eager="!lazy && i < 2" />
      <div>
        <component :is="heading"><NuxtLink :to="c.to">{{ c.title }}</NuxtLink></component>
        <p v-if="c.text">{{ c.text }}</p>
        <p class="meta">{{ c.meta }}</p>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.wall { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: clamp(36px, 4vw, 64px) clamp(20px, 2.4vw, 40px); margin: 0; padding: 0; list-style: none; }
.wall li { position: relative; grid-column: span 2; }
.wall li.large { grid-column: span 3; }
.wall :is(h2, h3) { margin: 1.1rem 0 .4rem; font-size: 1.55rem; line-height: 1.08; }
.wall .large :is(h2, h3) { font-size: clamp(1.7rem, 2.5vw, 2.5rem); }
.wall p { max-width: 34em; margin: 0; color: var(--soft); }
.wall .meta { margin-top: .35rem; color: var(--mute); }
.wall a { color: var(--ink); text-decoration: none; }
.wall a::after { content: ""; position: absolute; inset: 0; border-radius: 20px; }
.wall li:hover a { text-decoration: underline; text-decoration-thickness: 2px; }
.wall a:focus-visible { outline: 0; }
.wall a:focus-visible::after { outline: 3px solid var(--secondary); outline-offset: 6px; }
.single li { display: grid; grid-column: 1 / -1 !important; grid-template-columns: 3fr 2fr; gap: 40px; align-items: center; }

@media (max-width: 1000px) {
  .wall li, .wall li.large { grid-column: span 3; }
  .wall.odd li:first-child { grid-column: 1 / -1; }
}

@media (max-width: 640px) {
  .wall li, .wall li.large { grid-column: 1 / -1; }
  .single li { display: block; }
}
</style>
