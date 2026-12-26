<script setup lang="ts">
const { isToday } = useEra()
useWorkMeta('Projects', 'Games, experiments, tools and playthings by Moriel Schottlender.')
</script>

<template>
  <div>
    <ProjectsToday v-if="isToday" />
    <PlainPage v-else title="Projects"><ProjectList /></PlainPage>
  </div>
</template>
