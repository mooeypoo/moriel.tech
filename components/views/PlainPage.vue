<script setup lang="ts">
/** A page with a heading and one column. The era's skin styles it. */
defineProps<{ title: string }>()
const { isToday } = useEra()
</script>

<template>
  <div v-if="isToday" class="page"><h1>{{ title }}</h1><slot /></div>
  <section v-else><h1>{{ title }}</h1><slot /></section>
</template>
