<script setup lang="ts">
/**
 * For screen readers, before the jokes start: what's on the screen, why, and how to stop it.
 * Most of the joke is something you see. If you add a new kind of joke to the future, describe it here.
 */
import { isDry } from './remarks'

const { quiet } = defineProps<{ quiet: boolean }>()
const route = useRoute()
</script>

<template>
  <div class="f-explained" role="region" aria-label="The joke, explained">
    <template v-if="quiet">
      <p>The jokes on this page are off. They're a parody of a future where AI interrupts everything. It isn't quite the future, and humans are still involved, so we can stop it.</p>
    </template>
    <template v-else>
      <p>Here's what's happening on this page. It's a joke about a future where AI interrupts everything. A pretend assistant puts speech bubbles between the real parts of the page. Your screen reader reads them, and calls each one a joke.</p>
      <p v-if="route.path === '/'">This page also has popups that open more popups, and a price list that sells nothing.</p>
      <p v-if="!isDry(route.path)">On the screen, absurd sentences also pile up. There are more and more on the way down, until they surround the last message on the page. They sound like this: “I've summarized the ocean: wet.” Your screen reader skips them, so they don't get in your way.</p>
      <p>This isn't quite the future. Humans are still involved, and we're here to stop it. You can start now: the button “Stop helping me” turns all of this off.</p>
    </template>
  </div>
</template>
