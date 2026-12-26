<script setup lang="ts">
/** Reminds Moriel, on previews only, that a text still needs an edit. */
defineProps<{ reviewed: boolean }>()
const { showDrafts } = useRuntimeConfig().public
</script>

<template>
  <p v-if="showDrafts && !reviewed"><em>Draft text. Only previews show this note. Add “reviewed: true” to the file to remove it.</em></p>
</template>
