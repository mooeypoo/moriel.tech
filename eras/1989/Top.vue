<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()

const banner = String.raw`.___  ___.   ______   .______       __   _______  __
|   \/   |  /  __  \  |   _  \     |  | |   ____||  |
|  \  /  | |  |  |  | |  |_)  |    |  | |  |__   |  |
|  |\/|  | |  |  |  | |      /     |  | |   __|  |  |
|  |  |  | |  '--'  | |  |\  \----.|  | |  |____ |  '----.
|__|  |__|  \______/  | _| '._____||__| |_______||_______|`
const cats = String.raw`/^(o.o)^\ /^(o.o)^\ /^(o.o)^\ /^(o.o)^\ `
</script>

<template>
  <pre class="r-ansi" aria-hidden="true">{{ banner }}</pre>
  <pre class="r-cat" aria-hidden="true">{{ cats }}</pre>
  <p>CONNECT 2400. Welcome to MORIEL'S BOARD. Choose a door:</p>
  <nav aria-label="Main"><RetroNav :site="site" /></nav>
</template>
