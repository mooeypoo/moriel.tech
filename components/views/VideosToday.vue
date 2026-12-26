<script setup lang="ts">
const site = await useSite()
const { videos } = await useLatest()
const [newest, ...others] = videos.map(v => ({ ...v, card: { ...latestCard(v, 'Video'), meta: longDate(v.date) } }))
</script>

<template>
  <div class="top">
    <h1>Videos</h1>
    <p><a class="btn fill big" :href="SUBSCRIBE">Subscribe on YouTube</a></p>
  </div>
  <section v-if="newest" class="star" aria-labelledby="newest">
    <VideoCover :title="newest.title" :video="newest.url" :note="longDate(newest.date)"><WorkPicture v-bind="newest.card" eager /></VideoCover>
    <div>
      <p>The newest one</p>
      <h2 id="newest"><a :href="newest.url">{{ newest.title }}</a></h2>
    </div>
  </section>
  <HomeSeries v-if="site.series.length" :site="site" />
  <section v-if="others.length" class="more" aria-labelledby="more">
    <h2 id="more">More videos</h2>
    <WorkWall :cards="others.map(o => o.card)" heading="h3" lazy />
  </section>
  <section class="all"><p>Everything, including the short ones, is <a :href="CHANNEL_PAGE">on YouTube</a>.</p></section>
</template>

<style scoped>
.top { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 24px 40px; padding: clamp(40px, 5vw, 80px) var(--pad) clamp(28px, 3vw, 48px); }
.top p { margin: 0; }
h1 { font-size: clamp(3.6rem, 9vw, 9.6rem); line-height: .88; }
.star { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: clamp(24px, 3.4vw, 56px); align-items: end; padding: 0 var(--pad) clamp(56px, 7vw, 112px); }
.star h2 { font-size: clamp(2rem, 3.3vw, 3.4rem); }
.star h2 a { color: var(--ink); text-decoration: none; }
.star h2 a:hover { text-decoration: underline; text-decoration-thickness: 3px; }
.star div > p { margin: 0 0 .8rem; color: var(--secondary); font-size: 1.25rem; font-weight: 700; }
.more { padding: clamp(56px, 7vw, 112px) var(--pad); }
.more > h2 { margin-bottom: clamp(28px, 3.4vw, 56px); font-size: clamp(2.4rem, 5vw, 5rem); }
.all { padding: clamp(36px, 4vw, 64px) var(--pad); background: var(--deep); font-size: 1.35rem; }
.all p { margin: 0; }

@media (max-width: 800px) {
  .star { grid-template-columns: minmax(0, 1fr); }
}
</style>
