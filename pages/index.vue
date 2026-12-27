<script setup lang="ts">
const site = await useSite()
const { isToday } = useEra()

useWorkMeta('Moriel Schottlender: software is human', site.description, { main: true })
useFacts(await usePerson(site, 'home'))
</script>

<template>
  <div><HomeToday v-if="isToday" :site="site" /><HomeRetro v-else :site="site" /></div>
</template>
