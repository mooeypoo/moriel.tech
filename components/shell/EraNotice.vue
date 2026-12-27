<script setup lang="ts">
const { era, setEra } = useEra()
</script>

<template>
  <!-- People also arrive here from a shared link, so this has to say that it isn't the usual site. -->
  <div class="r-lens" role="region" aria-label="Era notice">
    <template v-if="era === 'future'"><strong>This is a parody:</strong> Moriel's site, in a future where AI helps with everything.</template>
    <template v-else-if="era === '1989'">It's 1989, and there's no web yet. Here, Moriel's site is a BBS: a computer that yours calls by phone.</template>
    <template v-else>This is Moriel's site through the lens of {{ era }}.</template>
    {{ ' ' }}<button type="button" @click="setEra('today')">Back to today{{ era === 'future' ? '\'s real site' : '' }}</button>
  </div>
</template>
