<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
</script>

<template>
  <hr>
  <nav aria-label="Main"><b>See also:</b> <RetroNav :site="site" separator=", " /></nav>
  <hr>
</template>
