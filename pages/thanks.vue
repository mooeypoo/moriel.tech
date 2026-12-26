<script setup lang="ts">
// It has no address of its own to share, so search engines skip it.
useSeoMeta({ title: 'Thanks!', robots: 'noindex' })
</script>

<template>
  <PlainPage title="Thanks!">
    <p>Your message was sent my way, and I'll see it soon. Thank you.</p>
    <p><NuxtLink to="/">Back to the main page</NuxtLink></p>
  </PlainPage>
</template>
