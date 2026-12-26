<script setup lang="ts">
/** A tiny picture, stretched, that takes ten seconds to arrive and gets stuck on the way. The space for it is there from the start. */
const loading = ref(true)
</script>

<template>
  <div class="r-slow">
    <div class="r-frame"><img class="r-me" src="/img/moriel-50px.webp" width="200" height="200" alt="Moriel Schottlender" @animationend="loading = false"></div>
    <p v-if="loading">Loading image…</p>
  </div>
</template>
