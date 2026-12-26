<script setup lang="ts">
const { era, setEra } = useEra()
</script>

<template>
  <div class="r-lens">
    You are viewing this page through the lens of {{ era === 'future' ? 'the future' : era }}.
    <button type="button" @click="setEra('today')">Back to today</button>
  </div>
</template>
