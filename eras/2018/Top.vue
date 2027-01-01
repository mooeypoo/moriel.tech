<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
const route = useRoute()

// All pretend, and none of it is saved. There's no newsletter, so the buttons send nothing and ask for nothing.
const letter = ref<'ask' | 'answered' | 'gone'>('ask')
const bell = ref(true)
const reply = useTemplateRef('reply')
async function answer() {
  letter.value = 'answered'
  await nextTick()
  reply.value?.focus() // the button that was pressed is gone
}
watch(() => route.path, () => { if (letter.value === 'answered') letter.value = 'gone' })
function closeBell() {
  bell.value = false
  document.getElementById('main')?.focus({ preventScroll: true })
}

const minutes = ref(1)
usePageReader((main) => { minutes.value = Math.max(1, Math.round(main.textContent!.split(/\s+/).length / 230)) })
</script>

<template>
  <p class="r-policy" role="region" aria-label="Announcement">It's 2018, so everybody has a new privacy policy, full of senseless text so that nobody understands it, even if they stumble on it by accident. <NuxtLink to="/privacy">Ours is one page</NuxtLink>. Try to catch what we updated! (Nothing.)</p>
  <header class="r-head">
    <NuxtLink class="r-brand" to="/">moriel</NuxtLink>
    <nav aria-label="Main"><RetroNav :site="site" /></nav>
    <p class="r-read">{{ minutes }} min read</p>
  </header>
  <div v-if="route.path === '/' && (bell || letter !== 'gone')" class="r-asks" role="region" aria-label="Pretend requests from 2018">
    <div v-if="bell" class="r-bell">
      <p><strong>moriel.tech</strong> wants to show you notifications. You've been here for one second.</p>
      <p><button type="button" @click="closeBell">Block</button><button type="button" @click="closeBell">Also block</button></p>
    </div>
    <div v-if="letter === 'ask'" class="r-letter">
      <p><strong>Wait! Join our newsletter!</strong> There isn't one.</p>
      <p><button type="button" class="r-yes" @click="answer">Yes, I love email</button><button type="button" @click="answer">No, I hate knowing things</button></p>
    </div>
    <div v-else-if="letter === 'answered'" class="r-letter">
      <p ref="reply" tabindex="-1"><strong>Thank you!</strong> Nothing is on its way.</p>
    </div>
  </div>
</template>
