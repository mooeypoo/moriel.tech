<script setup lang="ts">
const { data } = await useContent('now', () => queryCollection('pages').path('/pages/now').first())
const now = data.value!
const { start, sections } = pageSections(now)
const updated = new Date(`${now.updated}T12:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
useWorkMeta('What Moriel Schottlender is doing now', now.description)
</script>

<template>
  <!-- One page for every era. The words are in content/pages/now.md. -->
  <section class="now">
    <div class="head">
      <h1>{{ now.heading ?? now.title }}</h1>
      <p>Updated <time :datetime="now.updated">{{ updated }}</time></p>
      <DraftNote :reviewed="now.reviewed" />
    </div>
    <div class="list">
      <ContentRenderer :value="start" />
      <ContentRenderer v-for="s in sections" :key="s.name" class="item" :value="s.heading" />
      <p class="what">This is a <a href="https://nownownow.com/about">now page</a>. Lots of people <a href="https://nownownow.com">have one</a>.</p>
    </div>
  </section>
</template>

<style scoped>
.today .now { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(28px, 5vw, 88px); padding: clamp(40px, 5vw, 80px) var(--pad) clamp(64px, 7vw, 112px); }
.today h1 { font-size: clamp(3.2rem, 7vw, 7.4rem); line-height: .9; }
.today .head p { margin: 1.4rem 0 0; color: var(--secondary); font-size: 1.3rem; font-weight: 700; }
.today .item { max-width: 38em; margin-bottom: clamp(36px, 4vw, 64px); font-size: 1.3rem; }
.today .item :deep(h2) { font-size: clamp(2rem, 3.3vw, 3.2rem); }
.today .item :deep(p) { margin: .9rem 0 0; }
.today .item :deep(ul) { display: grid; gap: .8rem; margin: .9rem 0 0; padding: 0; list-style: none; }
.today .what { margin: 0; color: var(--mute); }

@media (max-width: 800px) {
  .today .now { grid-template-columns: minmax(0, 1fr); }
}
</style>
