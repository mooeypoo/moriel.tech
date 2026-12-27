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
      <h1>There's no page here</h1>
      <p class="intro">I like to test things properly, so here's the lab report.</p>
      <dl class="report">
        <div><dt>Hypothesis</dt><dd>There's a page at this address.</dd></div>
        <div><dt>Method</dt><dd>We both looked.</dd></div>
        <div><dt>Result</dt><dd>No page.</dd></div>
        <div><dt>Possible errors</dt><dd>A typo in the address, or a page that moved. Software is human.</dd></div>
        <div><dt>Conclusion</dt><dd>More research is needed. <template v-if="meant">Did you mean <NuxtLink :to="meant.path">{{ meant.title }}</NuxtLink>?</template><template v-else>You could start here:</template></dd></div>
      </dl>
    </template>
    <component :is="skin.lost" v-else-if="skin?.lost" :asked="asked" />
    <section class="r-help">
      <template v-if="!isToday">
        <h2>There's no page at this address</h2>
        <p>It may have a typo, or the page may have moved. <template v-if="meant">Did you mean <NuxtLink :to="meant.path">{{ meant.title }}</NuxtLink>?</template></p>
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
.intro { color: var(--soft); font-size: 1.3rem; }
.report { max-width: 46rem; margin: 2.4rem 0; border-top: 2px solid var(--line-strong); }
.report > div { display: grid; grid-template-columns: 11rem minmax(0, 1fr); gap: .2rem 1.5rem; padding: 1rem 0; border-bottom: 2px solid var(--line-strong); }
.report dt { color: var(--secondary); font-weight: 700; }
.report dd { margin: 0; font-size: 1.2rem; }
.page .places { display: flex; flex-wrap: wrap; gap: .4rem 1.8rem; padding: 0; list-style: none; font-size: 1.2rem; }
.page .places a { display: inline-block; padding: .5rem 0; }

@media (max-width: 640px) {
  .report > div { grid-template-columns: minmax(0, 1fr); }
}
</style>
