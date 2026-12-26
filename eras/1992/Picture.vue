<script setup lang="ts">
/** A tiny picture, stretched, that takes ten seconds to arrive and gets stuck on the way. The space for it is there from the start. */
const state = ref<'loading' | 'stopped' | 'done'>('loading')
</script>

<template>
  <div class="r-slow" :class="state">
    <div class="r-frame"><img class="r-me" src="/img/moriel-50px.webp" width="200" height="200" alt="Moriel Schottlender" @animationend="state = 'done'"></div>
    <p v-if="state !== 'done'">
      {{ state === 'loading' ? 'Loading picture…' : 'Stopped.' }}
      <button type="button" @click="state = state === 'loading' ? 'stopped' : 'loading'">{{ state === 'loading' ? 'Stop' : 'Keep loading' }}</button>
    </p>
  </div>
</template>
