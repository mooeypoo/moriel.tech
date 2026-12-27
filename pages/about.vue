<script setup lang="ts">
const { isToday, skin } = useEra()
const { data } = await useContent('about', () => queryCollection('pages').path('/pages/about').first())
const about = data.value!
const { start, sections } = pageSections(about)
useWorkMeta('About Moriel Schottlender', about.description, { main: true })
useFacts(await usePerson(await useSite(), 'about'))
</script>

<template>
  <!-- One page for every era. All the words are in content/pages/about.md: each "##" heading becomes a section here. -->
  <div class="about">
    <section class="opening">
      <component :is="skin.portrait" v-if="skin?.portrait" />
      <div v-else-if="about.photos.length" class="photos">
        <EraPicture v-for="p in about.photos" :key="p.file" :src="p.file" v-bind="choices(p.file, '240px')" :alt="p.alt" width="320" height="320" />
      </div>
      <div>
        <h1>{{ about.heading ?? about.title }}</h1>
        <DraftNote :reviewed="about.reviewed" />
        <ContentRenderer class="story" :value="start" />
      </div>
    </section>
    <section v-for="s in sections" :key="s.name" :class="['part', s.name, { telling: !s.groups.length }]">
      <ContentRenderer class="intro" :value="s.heading" />
      <div v-if="s.groups.length" class="groups"><ContentRenderer v-for="(g, i) in s.groups" :key="i" class="group" :value="g" /></div>
    </section>
    <InviteBand v-if="isToday" title="Want me at your event?" />
    <p v-else><NuxtLink class="k-btn" to="/speaking">Invite me to speak</NuxtLink></p>
  </div>
</template>

<style scoped>
.retro .photos { margin: 1rem 0; }
.retro .photos img { width: min(200px, calc(50% - .5rem)); height: auto; aspect-ratio: 1; object-fit: cover; }
.today .opening { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: clamp(28px, 4vw, 64px); padding: clamp(40px, 5vw, 80px) var(--pad) clamp(56px, 7vw, 112px); }
.today .photos { display: grid; gap: 20px; align-content: start; }
.today .photos img { width: 100%; height: auto; aspect-ratio: 1; object-fit: cover; border-radius: 24px; }
.today h1 { font-size: clamp(3.4rem, 8vw, 8.4rem); line-height: .88; }
.today .story { max-width: 38em; margin-top: 2rem; color: var(--soft); font-size: clamp(1.2rem, 1.5vw, 1.4rem); }
.today .story :deep(p:first-child) { color: var(--ink); font-size: 1.3em; font-weight: 700; line-height: 1.35; }
.today .part { padding: clamp(56px, 6vw, 96px) var(--pad); }
.today .part:nth-of-type(even) { background: var(--deep); }
.today .part :deep(h2) { font-size: clamp(2.2rem, 4vw, 4rem); }
.today .part :deep(h3) { font-size: 1.7rem; }
.today .part :deep(ul) { display: grid; gap: .8rem; margin: 1.1rem 0 0; padding: 0; list-style: none; }
.today .groups { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr)); gap: 40px clamp(28px, 4vw, 64px); margin-top: clamp(28px, 3vw, 48px); }
.today .intro :deep(p) { max-width: 40em; }

/* A section that is only text: the heading, and the words beside it. */
.today .telling .intro { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 0 clamp(28px, 5vw, 88px); }
.today .telling .intro :deep(h2) { grid-row: 1 / span 20; }
.today .telling .intro :deep(p) { grid-column: 2; max-width: 34em; margin: 0 0 1.2rem; font-size: 1.3rem; }
.today .telling .intro :deep(p:last-child) { margin-bottom: 0; }

/* Other hats: a big name, and what it is beside it. */
.today .other-hats .groups { grid-template-columns: minmax(0, 1fr); gap: clamp(28px, 3vw, 48px); }
.today .other-hats .group { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: .8rem clamp(28px, 5vw, 88px); align-items: baseline; }
.today .other-hats .group :deep(h3) { color: var(--secondary); font-size: clamp(2.4rem, 5vw, 5rem); }
.today .other-hats .group :deep(p) { max-width: 32em; margin: 0; font-size: 1.3rem; }
.today .credits-and-thanks { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 40px clamp(28px, 5vw, 88px); }
.today .credits-and-thanks .groups { margin-top: 0; }

@media (max-width: 800px) {
  .today .opening, .today .credits-and-thanks, .today .other-hats .group { grid-template-columns: minmax(0, 1fr); }
  .today .telling .intro { display: block; }
  .today .telling .intro :deep(h2) { margin-bottom: 1.2rem; }
  .today .photos { grid-template-columns: repeat(2, minmax(0, 140px)); gap: 14px; }
}
</style>
