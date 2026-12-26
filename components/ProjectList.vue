<script setup lang="ts">
/** Projects by group, for the retro eras. */
const projects = await useProjects(await useSite())
const groups = Object.entries(GROUPS).map(([key, { label }]) => ({ label, items: projects.filter(p => p.group === key) })).filter(g => g.items.length)
</script>

<template>
  <section v-for="g in groups" :key="g.label" class="r-projects">
    <h2>{{ g.label }}</h2>
    <ul>
      <li v-for="p in g.items" :key="p.path">
        <img v-if="p.cover" :src="p.cover" :alt="p.coverAlt" loading="lazy">
        <div><NuxtLink :to="p.detail ? p.path : p.url">{{ p.title }}</NuxtLink><template v-if="STATUS[p.status]"> ({{ STATUS[p.status] }})</template>: {{ p.tagline }}</div>
      </li>
    </ul>
  </section>
</template>
