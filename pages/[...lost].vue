<script setup lang="ts">
/**
 * Any address without a page. The build turns this into 404.html, see scripts/write-search-files.ts.
 * Each era fails in its own way (eras/<year>/Lost.vue). What helps people is the same everywhere, and below the joke.
 */
const { era, isToday, skin, setEra } = useEra()
const site = await useSite()
const projects = await useProjects(site)
const talks = await useTalks(site)
useSeoMeta({ title: 'Page not found', robots: 'noindex' })

const places = [{ path: '/', title: 'Home' }, ...site.nav.map(n => ({ path: n.url, title: n.label })), { path: '/speaking', title: 'Invite me to speak' }, { path: '/contact', title: 'Contact me' }]
const pages = [...places.slice(1), ...[...projects.filter(p => p.detail), ...talks].map(({ path, title }) => ({ path, title }))]
const { asked } = useLost()
useAskedAddress()
const meant = computed(() => closestPage(asked.value, pages))

async function goToRealSite() {
  await setEra('today')
  await navigateTo('/')
}
</script>

<template>
  <div class="lost" :class="{ page: isToday }">
    <template v-if="isToday">
      <h1>You and this website expected different things</h1>
      <p class="intro">There's no page here. Software calls that “Error 404,” which is no way to talk to a person. Here's what happened:</p>
      <dl class="human">
        <div><dt>You expected</dt><dd>A page.</dd></div>
        <div><dt>The website expected</dt><dd>That you'd know the exact address of every page, down to the last letter, and never want anything else.</dd></div>
      </dl>
      <p class="intro">One of these is reasonable. We're having a word with the website.</p>
      <h2>The website would like to try again</h2>
      <p class="intro">“<template v-if="meant">I do have something close: <NuxtLink :to="meant.path">{{ meant.title }}</NuxtLink>. I also have these:</template><template v-else>I don't have that page, but I'd love to show you one of these:</template>”</p>
    </template>
    <component :is="skin.lost" v-else-if="skin?.lost" :asked="asked" />
    <section class="r-help">
      <template v-if="!isToday">
        <h2>There's no page at this address</h2>
        <p v-if="meant">But I do have something close: <NuxtLink :to="meant.path">{{ meant.title }}</NuxtLink>.</p>
        <div class="r-real">
          <p><strong>New here?</strong> This is a playful version of Moriel's site, dressed up as {{ era === 'future' ? 'the future' : era }}. Today's version is the real one.</p>
          <p><a class="k-btn" href="/" @click.prevent="goToRealSite">Go to the real site</a></p>
        </div>
        <p>Or stay in {{ era === 'future' ? 'the future' : era }}, and try one of these:</p>
      </template>
      <ul class="places"><li v-for="p in places" :key="p.path"><NuxtLink :to="p.path">{{ p.title }}</NuxtLink></li></ul>
    </section>
  </div>
</template>

<style scoped>
.lost.page > h1 { font-size: clamp(2.6rem, 5.6vw, 4.2rem); }
.intro { color: var(--soft); font-size: 1.3rem; }
.human { max-width: 50rem; margin: 2.4rem 0; border-top: 2px solid var(--line-strong); }
.human > div { display: grid; grid-template-columns: 14rem minmax(0, 1fr); gap: .2rem 1.5rem; padding: 1rem 0; border-bottom: 2px solid var(--line-strong); }
.human dt { color: var(--secondary); font-weight: 700; }
.human dd { margin: 0; font-size: 1.2rem; }
.page .places { display: flex; flex-wrap: wrap; gap: .4rem 1.8rem; padding: 0; list-style: none; font-size: 1.2rem; }
.page .places a { display: inline-block; padding: .5rem 0; }

@media (max-width: 640px) {
  .human > div { grid-template-columns: minmax(0, 1fr); }
}
</style>
