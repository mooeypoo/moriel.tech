<script setup lang="ts">
const { era, setEra } = useEra()
</script>

<template>
  <!-- People also arrive here from a shared link, so this has to say that it isn't the usual site. -->
  <div class="r-lens" role="region" aria-label="Era notice">
    <template v-if="era === 'future'"><strong>This is a parody:</strong> Moriel's site, in a future where AI helps with everything.</template>
    <template v-else-if="era === '1989'">It's 1989, and there's no web yet. Here, Moriel's site is a BBS: a computer that yours calls by phone. The talks, projects and words are real. The modem is a joke.</template>
    <template v-else>This is Moriel's site, dressed up as {{ era }}. The talks, projects and words are real. The jokes are {{ era }}'s fault.</template>
    {{ ' ' }}<button type="button" @click="setEra('today')">Back to today{{ era === 'future' ? '\'s real site' : '' }}</button>
  </div>
</template>
