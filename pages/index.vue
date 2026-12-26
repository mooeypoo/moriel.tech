<script setup lang="ts">
const site = await useSite()
const { isToday } = useEra()

useSeoMeta({
  title: site.hero.headline.replace(/\.$/, ''),
  ogTitle: 'Moriel Schottlender: software is human',
  description: site.hero.lead,
  ogDescription: site.hero.lead,
})
</script>

<template>
  <div><HomeToday v-if="isToday" :site="site" /><HomeRetro v-else :site="site" /></div>
</template>
