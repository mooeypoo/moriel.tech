<script setup lang="ts">
defineProps<{ title: string, text?: string }>()
</script>

<template>
  <section class="invite">
    <div><h2>{{ title }}</h2><p v-if="text">{{ text }}</p></div>
    <p><NuxtLink class="btn dark big" to="/speaking">Invite me</NuxtLink></p>
  </section>
</template>

<style scoped>
.invite { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 28px 48px; padding: clamp(48px, 6vw, 88px) var(--pad); background: var(--primary); color: var(--on-fill); }
.invite h2 { max-width: 14em; font-size: clamp(2.2rem, 4.6vw, 4.4rem); }
.invite p { margin: 0; }
.invite h2 + p { max-width: 34em; margin-top: 1rem; font-size: 1.3rem; font-weight: 500; }
.invite :focus-visible { outline-color: var(--on-fill); }
</style>
