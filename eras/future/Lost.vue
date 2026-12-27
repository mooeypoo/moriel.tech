<script setup lang="ts">
const quiet = useState('quiet', () => false)
</script>

<template>
  <section v-if="quiet"><h1>Page not found</h1></section>
  <section v-else>
    <h1>Certainly! Here is your page</h1>
    <p>This page isn't just a page. It's a rich tapestry of insights, trusted by millions. Its author, a famous horse, wrote it in 1874.</p>
    <p><strong>A small correction:</strong> there is no page. I made it up. I'd still give it five stars.</p>
  </section>
</template>
