<script setup lang="ts">
const { data: projects } = await useAsyncData('projects', () => queryCollection('projects').select('path', 'title', 'tagline').order('title', 'ASC').all())
</script>

<template>
  <ul><li v-for="p in projects" :key="p.path"><div><NuxtLink :to="p.path">{{ p.title }}</NuxtLink>: {{ p.tagline }}</div></li></ul>
</template>
