<script setup lang="ts">
/** Every time a talk was given, for the retro eras. */
const rows = listDeliveries(await useTalks(await useSite()))
</script>

<template>
  <div class="r-talks">
    <table>
      <thead><tr><th>Year</th><th>Title</th><th>Where</th><th>Link</th></tr></thead>
      <tbody>
        <tr v-for="r in rows" :key="r.path + r.date">
          <td>{{ r.year }}</td><td><NuxtLink :to="r.path">{{ r.title }}</NuxtLink></td><td>{{ r.event }} ({{ r.format }})</td>
          <td><a v-if="r.link" :href="r.link.url" :aria-label="`${r.link.label}: ${r.title}, ${r.event}`">{{ r.link.label }}</a></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
