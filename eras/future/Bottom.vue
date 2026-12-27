<script setup lang="ts">
import { ERAS } from '~/utils/eras'
import Flood from './Flood.vue'
import HelpBubble from './HelpBubble.vue'
import Prices from './Prices.vue'
import { atTheEnd, flood, isDry } from './remarks'

const { leaveTo } = useWayOut()
const past = ERAS.filter(e => e !== 'today' && e !== 'future')
const quiet = useState('quiet', () => false)
const route = useRoute()
const last = shallowRef(atTheEnd())
const sentences = shallowRef(flood('end', 26))
watch(() => route.path, () => {
  last.value = atTheEnd()
  sentences.value = flood('end', 26)
})
const dry = computed(() => quiet.value || isDry(route.path))
const after = useTemplateRef('after')

async function stop() {
  quiet.value = true
  await nextTick()
  after.value?.focus({ preventScroll: true }) // the button that was pressed is gone
  after.value?.scrollIntoView({ block: 'center' })
}
</script>

<template>
  <Prices v-if="!quiet && route.path === '/'" />
  <div v-else-if="!quiet" class="f-last" role="region" aria-label="One more joke"><HelpBubble :key="last.label" :remark="last" /></div>
  <div :class="{ 'f-wave': !dry }">
    <Flood v-if="!dry" :sentences="sentences.slice(0, 13)" />
    <div class="f-end" role="region" aria-labelledby="f-end">
      <h2 id="f-end">This could be the future. We can still change it.</h2>
      <p v-if="!dry">Nobody needs the sentences around this box<span class="f-explained"> (your screen reader skips them)</span>. The web could fill up with sentences like them. But people build AI, and people decide what it's for, so none of this has to happen.</p>
      <p v-else ref="after" tabindex="-1">{{ quiet ? 'See? Somebody decided that it was enough, and it stopped.' : 'None of this has happened yet.' }} People build AI, and people decide what it's for.</p>
      <p>This era is a parody. Moriel's real site has no assistant, no upgrades and no Consciousness Chip&trade;. The talks, projects and words on this page are real.</p>
      <p class="f-choices"><button v-if="!dry" type="button" class="f-main" @click="stop">Stop the flood</button> <button type="button" class="f-main" @click="leaveTo('today')">Go to the real site</button></p>
      <p id="f-past">Or go back to a simpler time:</p>
      <div class="f-years" role="group" aria-labelledby="f-past"><button v-for="e in past" :key="e" type="button" @click="leaveTo(e)">{{ e }}</button></div>
    </div>
    <Flood v-if="!dry" :sentences="sentences.slice(13)" />
  </div>
</template>
