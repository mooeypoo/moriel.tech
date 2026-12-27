<script setup lang="ts">
import type { Remark } from './remarks'
import { useVoice } from './voice'

defineProps<{ remark: Remark }>()
const { speak } = useVoice()
const reply = ref('')
const words = useTemplateRef('words')

async function answer(text: string) {
  reply.value = text
  await nextTick()
  words.value?.focus({ preventScroll: true }) // the button that was pressed is gone
}
</script>

<template>
  <div class="help-bubble" role="note" aria-label="A joke by the pretend AI assistant">
    <div>
      <p class="help-label">{{ speak(remark.label) }}</p>
      <p ref="words" tabindex="-1">{{ speak(reply || remark.text) }}</p>
      <p v-if="!reply && remark.buttons.length" class="help-buttons"><button v-for="b in remark.buttons" :key="b.label" type="button" @click="answer(b.reply)">{{ b.label }}</button></p>
    </div>
  </div>
</template>
