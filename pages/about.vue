<script setup lang="ts">
const { data: about } = await useAsyncData('about', () => queryCollection('pages').path('/pages/about').first())
</script>

<template>
  <PlainPage v-if="about" :title="about.title" :description="about.description">
    <p>My story arrives in milestone M4.</p>
    <ContentRenderer :value="about" />
  </PlainPage>
</template>
