<script setup lang="ts">
/** The invitation at the end of a page, for the retro eras. Today has InviteBand. */
defineProps<{ title: string, text?: string }>()
</script>

<template>
  <section class="r-invite">
    <h2>{{ title }}</h2>
    <p v-if="text">{{ text }}</p>
    <p><NuxtLink class="k-btn" to="/speaking">Invite me</NuxtLink></p>
  </section>
</template>
