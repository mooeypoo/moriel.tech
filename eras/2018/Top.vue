<script setup lang="ts">
import type { Site } from '~/utils/site'
import RetroNav from '../RetroNav.vue'

defineProps<{ site: Site }>()
const route = useRoute()

// None of this is saved. The site sets no cookies, and the banner can't remember its own answer. That's the joke.
const cookies = ref<'ask' | 'answered' | 'gone'>('ask')
const bell = ref(true)
const reply = useTemplateRef('reply')
async function answer() {
  cookies.value = 'answered'
  await nextTick()
  reply.value?.focus() // the button that was pressed is gone
}
watch(() => route.path, () => { if (cookies.value === 'answered') cookies.value = 'gone' })
function closeBell() {
  bell.value = false
  document.getElementById('main')?.focus({ preventScroll: true })
}

const minutes = ref(1)
usePageReader((main) => { minutes.value = Math.max(1, Math.round(main.textContent!.split(/\s+/).length / 230)) })
</script>

<template>
  <p class="r-policy" role="region" aria-label="Announcement">We've updated our privacy policy. Again. We don't have one, but it's never been more up to date.</p>
  <header class="r-head">
    <NuxtLink class="r-brand" to="/">moriel</NuxtLink>
    <nav aria-label="Main"><RetroNav :site="site" /></nav>
    <p class="r-read">{{ minutes }} min read</p>
  </header>
  <div v-if="route.path === '/' && (bell || cookies !== 'gone')" class="r-asks" role="region" aria-label="Pretend requests from 2018">
    <div v-if="bell" class="r-bell">
      <p><strong>moriel.tech</strong> wants to show you notifications. You've been here for one second.</p>
      <p><button type="button" @click="closeBell">Block</button><button type="button" @click="closeBell">Also block</button></p>
    </div>
    <div v-if="cookies === 'ask'" class="r-cookie">
      <p><strong>We value your privacy.</strong> This site has no cookies, but it felt wrong not to ask.</p>
      <p><button type="button" class="r-yes" @click="answer">Accept all none of them</button><button type="button" @click="answer">Manage my zero cookies</button></p>
    </div>
    <div v-else-if="cookies === 'answered'" class="r-cookie">
      <p ref="reply" tabindex="-1"><strong>Thank you!</strong> We'll forget your choice when you reload this page. Remembering it takes a cookie.</p>
    </div>
  </div>
</template>
