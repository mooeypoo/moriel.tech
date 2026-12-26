<script setup lang="ts">
import type { TalksCollectionItem } from '@nuxt/content'

/** Where and when a talk was given, with its links. */
defineProps<{ deliveries: TalksCollectionItem['deliveries'] }>()
const LINKS = { video: 'Watch', audio: 'Listen', slides: 'Slides', transcript: 'Transcript' } as const
const when = (date: string) => date.length < 7 ? date : new Date(`${date.padEnd(10, '-01')}T12:00Z`)
  .toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: date.length > 7 ? 'numeric' : undefined, timeZone: 'UTC' })
</script>

<template>
  <ul>
    <li v-for="d in deliveries" :key="d.event + d.date">
      <div>
        <strong>{{ d.event }}</strong><template v-if="d.city">, {{ d.city }}</template><br>
        {{ when(d.date) }}, {{ d.format }}<template v-if="d.titleThere">, as “{{ d.titleThere }}”</template><br>
        <template v-for="(label, key) in LINKS" :key="key"><template v-if="d[key]"><a :href="d[key]" :aria-label="`${label}: ${d.event}`">{{ label }}</a>{{ ' ' }}</template></template>
        <a v-if="d.eventUrl" :href="d.eventUrl" :aria-label="`${d.format === 'podcast' ? 'Episode' : 'Event page'}: ${d.event}`">{{ d.format === 'podcast' ? 'Episode' : 'Event page' }}</a>
      </div>
    </li>
  </ul>
</template>
