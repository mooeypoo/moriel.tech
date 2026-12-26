<script setup lang="ts">
const { data: rows } = await useAsyncData('talks', async () => {
  const talks = await queryCollection('talks').select('path', 'title', 'deliveries').where('draft', '=', false).all()
  return talks
    .flatMap(({ path, title, deliveries }) => deliveries.map(({ event, date, format, titleThere }) => ({ path, title: titleThere ?? title, event, date, format })))
    .sort((a, b) => b.date.localeCompare(a.date))
})
</script>

<template>
  <div class="r-talks">
    <table>
      <thead><tr><th>Year</th><th>Title</th><th>Event</th><th>Format</th></tr></thead>
      <tbody>
        <tr v-for="r in rows" :key="r.path + r.date"><td>{{ r.date.slice(0, 4) }}</td><td><NuxtLink :to="r.path">{{ r.title }}</NuxtLink></td><td>{{ r.event }}</td><td>{{ r.format }}</td></tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.today table { width: 100%; border-collapse: collapse; }
.today th, .today td { padding: .7rem 1.2rem .7rem 0; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
.today thead th { color: var(--mute); font-weight: 600; }

@media (max-width: 640px) {
  .today table, .today tbody, .today tr, .today td { display: block; }
  .today thead { position: absolute; clip-path: inset(50%); }
  .today tr { padding: .9rem 0; border-bottom: 1px solid var(--line); }
  .today td { padding: 0; border: 0; }
}
</style>
