<script setup lang="ts">
/** Sentences that nobody needs. Screen readers skip them: hearing them all would be a real problem, not a joke. */
import { useVoice } from './voice'

defineProps<{ sentences: string[] }>()
const { speak } = useVoice()
</script>

<template>
  <div class="f-flood" aria-hidden="true"><span v-for="s in sentences" :key="s">{{ speak(s) }}</span></div>
</template>
