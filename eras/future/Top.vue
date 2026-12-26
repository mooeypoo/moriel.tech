<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
</script>

<template>
  <div class="r-chip">
    <p>Loading into your <b>Consciousness Chip&trade;</b></p>
    <div class="r-bar"><i /></div>
    <p>Upload successful. If your chip has overloaded, use the obsolete <b>Analog Mode</b>: read the page below with your eyes. Your eyes must be open and directed at the screen.</p>
  </div>
  <nav aria-label="Main"><RetroNav :site="site" /></nav>
</template>
