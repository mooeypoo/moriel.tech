<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const title = computed(() => props.error.statusCode === 404 ? 'Page not found' : 'Something broke')
useHead({ title, meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <div class="today">
    <main class="page">
      <h1>{{ title }}</h1>
      <p><a href="/">Go to the main page</a></p>
    </main>
  </div>
</template>
