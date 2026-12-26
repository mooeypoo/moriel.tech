<script setup lang="ts">
/** A page with a heading and one column. The era's skin styles it. */
const props = defineProps<{ title: string, description?: string }>()
const { isToday } = useEra()
useSeoMeta({ title: props.title, ogTitle: props.title, description: props.description, ogDescription: props.description })
</script>

<template>
  <div v-if="isToday" class="page"><h1>{{ title }}</h1><slot /></div>
  <section v-else><h1>{{ title }}</h1><slot /></section>
</template>
