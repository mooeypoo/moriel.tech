<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
const route = useRoute()
const page = computed(() => route.path.replace(/(.)\/$/, '$1'))
const STEPS = ['Uploading information', 'Extracting to gray matter', 'Applying synthetic reasoning', 'Moving to long-term storage']
const run = ref(0)
</script>

<template>
  <header class="r-chip">
    <p v-if="page === '/thanks'">Please note that message receipt does not indicate message processing. Your message may still need further processing on the target side.</p>
    <template v-else>
      <p>Loading into your <b>Consciousness Chip&trade;</b></p>
      <!-- The bars are only for show: they finish in under five seconds, and the page below never waits for them. -->
      <ol v-if="page === '/'" :key="run"><li v-for="(step, i) in STEPS" :key="step" :style="{ '--i': i }">{{ step }} <span class="r-bar"><i /></span></li></ol>
      <p :key="`done-${run}`" class="r-done">Upload successful. If your chip has overloaded, use the obsolete <b>Analog Mode</b>: read the page below with your eyes. Your eyes must be open and directed at the screen.</p>
      <p v-if="page === '/'" class="r-again"><button class="k-btn" type="button" @click="run++">Restart upload</button></p>
    </template>
  </header>
  <nav aria-label="Main"><RetroNav :site="site" /></nav>
</template>
