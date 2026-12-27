<script setup lang="ts">
const { isToday } = useEra()
useWorkMeta('Videos by Moriel Schottlender', 'Videos about software, the physics behind it, and the people in it.')
</script>

<template>
  <div><VideosToday v-if="isToday" /><VideosRetro v-else /></div>
</template>
