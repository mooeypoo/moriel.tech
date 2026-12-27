<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
const route = useRoute()
const { isLost, asked } = useLost()
</script>

<template>
  <nav aria-label="Main"><p>WorldWideWeb</p><RetroNav :site="site" /></nav>
  <!-- The browser window's title bar. Its two buttons are drawings. -->
  <header class="r-window"><i aria-hidden="true" /><p>http://moriel.tech{{ isLost ? asked : route.path }}</p><i class="x" aria-hidden="true" /></header>
</template>
