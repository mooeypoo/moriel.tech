<script setup lang="ts">
const { isToday } = useEra()
useWorkMeta('Talks and podcasts by Moriel Schottlender', 'Every talk, podcast and livestream by Moriel Schottlender.')
</script>

<template>
  <div>
    <TalksToday v-if="isToday" />
    <PlainPage v-else title="Talks and podcasts"><TalkList /></PlainPage>
  </div>
</template>
