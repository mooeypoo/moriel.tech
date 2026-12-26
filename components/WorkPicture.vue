<script setup lang="ts">
/** A cover, a phone screenshot on a colored tile, or words on a colored tile. */
defineProps<{ cover?: string, coverAlt?: string, coverTall?: boolean, tile: string, color: string, eager?: boolean }>()
</script>

<template>
  <span class="pic" :class="{ tall: cover && coverTall, words: !cover, long: tile.length > 78 }" :style="{ '--tone': color }">
    <img v-if="cover" :src="cover" v-bind="coverTall ? {} : choices(cover)" :alt="coverAlt" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="eager ? 'high' : undefined">
    <span v-else>{{ tile }}</span>
  </span>
</template>

<style scoped>
.pic { container-type: inline-size; display: block; width: 100%; aspect-ratio: var(--ratio, 16 / 9); overflow: hidden; border-radius: var(--radius, 20px); background: var(--card); }
.pic img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
.tall, .words { background: var(--tone); color: var(--on-fill); }
.tall img { width: min(44%, 345px); height: auto; margin: 7% auto 0; border-radius: 14px 14px 0 0; outline: 2px solid var(--on-fill); }
.words { display: flex; align-items: flex-end; }
.words span { padding: 6cqi; font: 800 clamp(1.3rem, 8.2cqi, 4.4rem)/1 var(--font-display); font-stretch: 88%; letter-spacing: -.01em; }
.long span { font-size: clamp(1rem, 6.2cqi, 3.4rem); }
</style>
