<script setup lang="ts">
/**
 * Popups that open other popups. They have their own place on the page, so they never cover it, and they do stop.
 * All of them lie on top of each other and only one shows. That makes room for the tallest, so the page never jumps.
 */
import { NO_MORE_POPUPS, POPUPS } from './remarks'
import { useVoice } from './voice'

const { speak } = useVoice()

// The first popup, then every popup once for each answer that can lead to it.
const all = [
  { ...POPUPS[0]!, step: 0, reply: '' },
  ...POPUPS.flatMap((p, i) => p.buttons.map(b => ({ ...(POPUPS[i + 1] ?? NO_MORE_POPUPS), step: i + 1, reply: b.reply }))),
]
/** The answer that led to the popup on screen. */
const last = ref('')
const step = computed(() => all.find(p => p.reply === last.value)!.step)
const box = useTemplateRef('box')

async function answer(reply: string) {
  last.value = reply
  await nextTick()
  box.value!.querySelector<HTMLElement>('.f-shown [tabindex]')!.focus({ preventScroll: true }) // the button that was pressed is gone
}
</script>

<template>
  <div ref="box" class="f-pop" role="group" aria-label="Joke popups by the pretend AI assistant" :style="{ '--left': POPUPS.length - step }">
    <div v-for="p in all" :key="p.reply" :class="{ 'f-shown': p.reply === last }">
      <p class="f-bar help-label">{{ speak(p.label) }}</p>
      <div class="f-words" tabindex="-1">
        <p v-if="p.reply"><strong>{{ speak(p.reply) }}</strong></p>
        <p>{{ speak(p.text) }}</p>
      </div>
      <p class="help-buttons"><button v-for="b in p.buttons" :key="b.label" type="button" @click="answer(b.reply)">{{ b.label }}</button></p>
    </div>
  </div>
</template>
