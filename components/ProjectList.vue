<script setup lang="ts">
const GROUPS = { games: 'Games', experiments: 'Experiments', tools: 'Human-centered tools', products: 'Products', playground: 'Playground', archive: 'Archive' }

const { data: projects } = await useAsyncData('projects', () => queryCollection('projects')
  .select('path', 'title', 'tagline', 'group', 'status', 'url', 'detail', 'added').where('draft', '=', false).order('added', 'DESC').all())
const groups = computed(() => Object.entries(GROUPS).map(([key, label]) => ({ label, items: projects.value?.filter(p => p.group === key) ?? [] })).filter(g => g.items.length))
</script>

<template>
  <template v-for="g in groups" :key="g.label">
    <h2>{{ g.label }}</h2>
    <ul>
      <li v-for="p in g.items" :key="p.path"><div><NuxtLink :to="p.detail ? p.path : p.url">{{ p.title }}</NuxtLink> ({{ p.status }}): {{ p.tagline }}</div></li>
    </ul>
  </template>
</template>
