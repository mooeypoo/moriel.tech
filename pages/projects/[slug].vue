<script setup lang="ts">
const path = `/projects/${useRoute().params.slug}`
const { data: project } = await useAsyncData(path, () => queryCollection('projects').path(path).where('draft', '=', false).first())
if (!project.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
</script>

<template>
  <PlainPage v-if="project" :title="project.title" :description="project.tagline">
    <p><strong>{{ project.tagline }}</strong></p>
    <p><a class="btn fill k-btn" :href="project.url">{{ project.promo?.action ?? `Visit ${project.title}` }}</a></p>
    <ContentRenderer :value="project" />
  </PlainPage>
</template>
