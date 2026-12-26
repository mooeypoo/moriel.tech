<script setup lang="ts">
const site = await useSite()
const { isToday } = useEra()

useWorkMeta('Moriel Schottlender: software is human', site.hero.lead)
await usePerson(site)
</script>

<template>
  <div><HomeToday v-if="isToday" :site="site" /><HomeRetro v-else :site="site" /></div>
</template>
