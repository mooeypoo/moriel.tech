<script setup lang="ts">
const site = await useSite()
const talks = await useTalks(site)

const count = site.home.talks.featured.length
const featured = talks.slice(0, count)
/** The first featured talk with a video is the one to watch at the top. */
const star = featured.find(t => youtubePlayer(mainDelivery(t.deliveries).video)) ?? featured[0]!
const starGiven = mainDelivery(star.deliveries)
const cards = featured.filter(t => t !== star).map(talkCard)

const KINDS = {
  talks: { label: 'Talks', formats: ['talk', 'keynote', 'lightning', 'panel', 'comedy'] },
  podcasts: { label: 'Podcasts', formats: ['podcast'] },
  livestreams: { label: 'Livestreams', formats: ['livestream'] },
  workshops: { label: 'Workshops', formats: ['workshop'] },
}
const all = listDeliveries(talks)
const options = Object.entries(KINDS).filter(([, k]) => all.some(d => k.formats.includes(d.format))).map(([value, { label }]) => ({ value, label }))
const chosen = ref('all')
const rows = computed(() => all
  .filter(d => chosen.value === 'all' || KINDS[chosen.value as keyof typeof KINDS].formats.includes(d.format))
  .map((d, i, list) => ({ ...d, sameYear: list[i - 1]?.year === d.year })))
</script>

<template>
  <div class="top"><h1>Talks and podcasts</h1></div>
  <section class="star" aria-labelledby="star">
    <VideoCover v-if="starGiven.video" :title="star.title" :video="starGiven.video" :note="talkCard(star).meta"><WorkPicture v-bind="talkCard(star)" eager /></VideoCover>
    <WorkPicture v-else v-bind="talkCard(star)" eager />
    <div>
      <h2 id="star"><NuxtLink :to="star.path">{{ star.title }}</NuxtLink></h2>
      <p>{{ star.description }}</p>
      <p class="meta"><NuxtLink :to="star.path">About this talk</NuxtLink></p>
    </div>
  </section>
  <section v-if="cards.length" class="more" aria-label="More featured talks"><WorkWall :cards="cards" /></section>
  <section class="all" aria-labelledby="all">
    <div class="bar">
      <h2 id="all">Everything so far</h2>
      <FilterChips v-model="chosen" label="Show talks" :options="options" />
    </div>
    <table>
      <thead><tr><th>Year</th><th>Title</th><th>Where</th><th>Link</th></tr></thead>
      <tbody>
        <tr v-for="r in rows" :key="r.path + r.date" :class="{ same: r.sameYear }">
          <td class="year"><span>{{ r.year }}</span></td>
          <td class="title"><NuxtLink :to="r.path">{{ r.title }}</NuxtLink></td>
          <td>{{ r.event }}<small>{{ r.format }}</small></td>
          <td class="link"><a v-if="r.link" :href="r.link.url" :aria-label="`${r.link.label}: ${r.title}, ${r.event}`">{{ r.link.label }}</a></td>
        </tr>
      </tbody>
    </table>
  </section>
  <InviteBand title="Want one of these at your event?" />
</template>

<style scoped>
.top { padding: clamp(40px, 5vw, 80px) var(--pad) clamp(28px, 3vw, 48px); }
h1 { font-size: clamp(3.6rem, 9vw, 9.6rem); line-height: .88; }
.star { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: clamp(24px, 3.4vw, 56px); align-items: end; padding: 0 var(--pad); }
.star h2 { font-size: clamp(2rem, 3.3vw, 3.4rem); }
.star h2 a { color: var(--ink); text-decoration: none; }
.star h2 a:hover { text-decoration: underline; text-decoration-thickness: 3px; }
.star p { margin: 1.1rem 0 0; color: var(--soft); font-size: 1.25rem; }
.more { padding: clamp(48px, 5vw, 80px) var(--pad) clamp(64px, 7vw, 112px); }
.all { padding: clamp(48px, 6vw, 96px) var(--pad); background: var(--deep); }
.bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px 40px; margin-bottom: 28px; }
.bar h2 { font-size: clamp(2rem, 3.3vw, 3.4rem); }
table { width: 100%; border-collapse: collapse; }
thead { position: absolute; clip-path: inset(50%); }
td { padding: 1.15rem 2rem 1.15rem 0; border-top: 1px solid var(--line); text-align: left; vertical-align: baseline; }
.same .year { border-color: transparent; }
.same .year span { position: absolute; clip-path: inset(50%); }
.year { width: 14%; font: 800 clamp(1.8rem, 2.8vw, 2.8rem)/1 var(--font-display); font-stretch: 88%; color: var(--secondary); }
.title { width: 48%; font-weight: 700; font-size: 1.35rem; line-height: 1.25; }
.title a { color: var(--ink); text-decoration: none; }
.title a:hover { text-decoration: underline; }
small { display: block; color: var(--mute); font-size: 1rem; }
small::first-letter { text-transform: uppercase; }
.link { width: 9em; padding-right: 0; text-align: right; }

@media (max-width: 800px) {
  .star { grid-template-columns: minmax(0, 1fr); }
  table, tbody, tr, td, .year, .title, .link { display: block; width: auto; }
  tr { padding: 1.1rem 0; border-top: 1px solid var(--line); }
  tr.same { margin-left: 0; }
  td { padding: 0; border: 0; }
  .year { margin-bottom: .5rem; }
  .title { margin-bottom: .35rem; }
  .link { margin-top: .35rem; text-align: left; }
  small { display: inline; }
  small::before { content: ", "; }
}
</style>
