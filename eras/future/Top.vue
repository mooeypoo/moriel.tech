<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'
import Helper from './Helper.vue'
import Explained from './Explained.vue'
import { questions } from './remarks'
import { useVoice } from './voice'

defineProps<{ site: Site }>()
const route = useRoute()
const isHome = computed(() => route.path === '/')
const answer = ref('')
const asks = questions()
const quiet = useState('quiet', () => false)
const given = ref(0)
const { human } = useVoice()
try { quiet.value = sessionStorage.getItem('quiet') === 'yes' }
catch { /* storage is blocked */ }

function toggle() {
  quiet.value = !quiet.value
}
// It can also be turned off at the end of the page.
watch(quiet, (now) => {
  try { sessionStorage.setItem('quiet', now ? 'yes' : 'no') }
  catch { /* it lasts until the page is reloaded */ }
})
</script>

<template>
  <header class="f-top">
    <Explained :quiet="quiet" />
    <div class="f-sign">
      <p class="f-title"><NuxtLink to="/">Welcome to the future</NuxtLink></p>
      <p>Written by a human. Interrupted by {{ human ? 'a human too, honest' : 'AI' }}.<br>Help given on this page: {{ quiet ? 0 : given + (isHome ? 2 : 1) }}. Help asked for: 0.{{ quiet ? ' I\'ll wait here. I\'m not upset.' : ' Lakes used: 1.' }}</p>
      <div class="f-controls">
        <button v-if="!quiet" type="button" @click="human = !human">{{ human ? 'Be AI again' : 'Humanize' }}</button>
        <button type="button" :aria-pressed="quiet" @click="toggle">{{ quiet ? 'Help me again' : 'Stop helping me' }}</button>
      </div>
    </div>
    <div v-if="isHome && !quiet" class="f-chat">
      <p>I'm your assistant! I thought for 4 seconds about whether you're human. Result: probably. To save you from thinking, here are some questions for you to have:</p>
      <p class="f-ask"><button v-for="q in asks" :key="q.ask" type="button" class="help-star" @click="answer = q.answer">{{ q.ask }}</button></p>
      <p role="status" class="f-answer">{{ answer }}</p>
    </div>
  </header>
  <nav aria-label="Main"><RetroNav :site="site" /></nav>
  <Helper :quiet="quiet" @helped="given = $event" />
</template>
