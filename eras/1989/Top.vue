<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
const route = useRoute()

const banner = String.raw`.___  ___.   ______   .______       __   _______  __
|   \/   |  /  __  \  |   _  \     |  | |   ____||  |
|  \  /  | |  |  |  | |  |_)  |    |  | |  |__   |  |
|  |\/|  | |  |  |  | |      /     |  | |   __|  |  |
|  |  |  | |  '--'  | |  |\  \----.|  | |  |____ |  '----.
|__|  |__|  \______/  | _| '._____||__| |_______||_______|`
const welcome = String.raw`              _
__      _____| | ___ ___  _ __ ___   ___
\ \ /\ / / _ \ |/ __/ _ \| '_ ' _ \ / _ \
 \ V  V /  __/ | (_| (_) | | | | | |  __/
  \_/\_/ \___|_|\___\___/|_| |_| |_|\___|`
const cats = String.raw`/^(o.o)^\ `.repeat(12)
</script>

<template>
  <header>
    <template v-if="route.path === '/'">
      <p class="r-dial">ATDT 555-0189<br>CONNECT 2400</p>
      <pre class="r-ansi" aria-hidden="true">{{ banner }}</pre>
      <pre class="r-cat" aria-hidden="true">{{ cats }}</pre>
      <pre class="r-ansi r-welcome" aria-hidden="true">{{ welcome }}</pre>
      <pre class="r-cat" aria-hidden="true">{{ cats }}</pre>
    </template>
    <p v-else class="r-board"><NuxtLink to="/">MORIEL'S BOARD</NuxtLink> <span aria-hidden="true">{{ cats }}</span></p>
  </header>
  <nav aria-label="Main"><p>Main menu</p><RetroNav :site="site" /></nav>
</template>
