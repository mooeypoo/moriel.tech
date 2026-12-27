<script setup lang="ts">
import { ERAS } from '~/utils/eras'
import HelpBubble from './HelpBubble.vue'
import Prices from './Prices.vue'
import { atTheEnd } from './remarks'

const { leaveTo } = useWayOut()
const past = ERAS.filter(e => e !== 'today' && e !== 'future')
const quiet = useState('quiet', () => false)
const route = useRoute()
const last = shallowRef(atTheEnd())
watch(() => route.path, () => { last.value = atTheEnd() })
</script>

<template>
  <Prices v-if="!quiet && route.path === '/'" />
  <div v-else-if="!quiet" class="f-last" role="region" aria-label="One more joke"><HelpBubble :key="last.label" :remark="last" /></div>
  <div class="f-end" role="region" aria-labelledby="f-end">
    <h2 id="f-end">None of this has happened yet</h2>
    <p>This era is a parody. Moriel's real site has no assistant, no upgrades and no Consciousness Chip&trade;. The talks, projects and words on this page are real.</p>
    <p>And the real future isn't finished. People build AI, so people can still change where it goes.</p>
    <p><button type="button" class="f-main" @click="leaveTo('today')">Go to the real site</button></p>
    <p id="f-past">Or go back to a simpler time:</p>
    <div class="f-years" role="group" aria-labelledby="f-past"><button v-for="e in past" :key="e" type="button" @click="leaveTo(e)">{{ e }}</button></div>
  </div>
</template>
