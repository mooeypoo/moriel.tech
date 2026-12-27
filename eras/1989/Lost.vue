<script setup lang="ts">
defineProps<{ asked: string }>()
</script>

<template>
  <section>
    <h1>File not found</h1>
    <p class="r-asked">&gt; OPEN {{ asked || 'THAT PAGE' }}<br>?FILE NOT FOUND</p>
    <p class="r-asked">&gt; LOOK BEHIND THE MODEM<br>Dust. A pencil. No file.</p>
  </section>
</template>
