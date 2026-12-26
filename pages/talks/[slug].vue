<script setup lang="ts">
const path = `/talks/${useRoute().params.slug}`
const { data: talk } = await useAsyncData(path, () => queryCollection('talks').path(path).where('draft', '=', false).first())
if (!talk.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
const LINKS = { video: 'Watch', audio: 'Listen', slides: 'Slides', transcript: 'Transcript', eventUrl: 'Event page' } as const
</script>

<template>
  <PlainPage v-if="talk" :title="talk.title" :description="talk.description">
    <p><strong>{{ talk.description }}</strong></p>
    <ContentRenderer :value="talk" />
    <h2>Given at</h2>
    <ul>
      <li v-for="d in talk.deliveries" :key="d.event + d.date">
        <div>
          {{ d.event }}<template v-if="d.city">, {{ d.city }}</template>, {{ d.date.slice(0, 4) }} ({{ d.format }}<template v-if="d.titleThere">, as “{{ d.titleThere }}”</template>)
          <template v-for="(label, key) in LINKS" :key="key"><template v-if="d[key]">{{ ' ' }}<a :href="d[key]" :aria-label="`${label}: ${d.event}`">{{ label }}</a></template></template>
        </div>
      </li>
    </ul>
  </PlainPage>
</template>
