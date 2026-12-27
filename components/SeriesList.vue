<script setup lang="ts">
import type { Site } from '~/utils/site'

/** Every series with all its links, for the retro eras. */
defineProps<{ site: Site }>()
const { newestIn } = await useLatest()
</script>

<template>
  <section class="r-series">
    <h2>Series</h2>
    <ul>
      <li v-for="s in site.series" :key="s.title">
        <div>{{ s.title }}: {{ s.blurb }} <template v-for="(l, i) in s.links" :key="l.url"><template v-if="i">, </template><a :href="l.url" :aria-label="`${l.label}: ${s.title}`">{{ l.label }}</a></template>. <template v-if="newestIn(s.title)">Newest: <a :href="newestIn(s.title)!.url">{{ newestIn(s.title)!.title }}</a></template></div>
      </li>
    </ul>
  </section>
</template>
