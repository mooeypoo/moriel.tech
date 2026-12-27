<script setup lang="ts">
/** Popups that open other popups. They have their own place on the page, so they never cover it, and they do stop. */
import { NO_MORE_POPUPS, POPUPS } from './remarks'

const at = ref(0)
const reply = ref('')
const popup = computed(() => POPUPS[at.value])
const words = useTemplateRef('words')

async function go(to: number, text = '') {
  at.value = to
  reply.value = text
  await nextTick()
  words.value?.focus({ preventScroll: true }) // the button that was pressed is gone
}
</script>

<template>
  <div class="f-pop" role="group" aria-label="Joke popups by the pretend AI assistant" :style="{ '--left': POPUPS.length - at }">
    <p class="f-bar help-label">{{ popup?.label ?? NO_MORE_POPUPS.label }}</p>
    <div ref="words" tabindex="-1">
      <p v-if="reply"><strong>{{ reply }}</strong></p>
      <p>{{ popup?.text ?? NO_MORE_POPUPS.text }}</p>
    </div>
    <p class="help-buttons">
      <template v-if="popup"><button v-for="b in popup.buttons" :key="b.label" type="button" @click="go(at + 1, b.reply)">{{ b.label }}</button></template>
      <button v-else type="button" @click="go(0)">{{ NO_MORE_POPUPS.again }}</button>
    </p>
  </div>
</template>
