<script setup lang="ts">
const { data } = await useContent('privacy', () => queryCollection('pages').path('/pages/privacy').first())
const { data: counting } = await useContent('privacy-counting', () => queryCollection('pages').path('/pages/privacy-counting').first())
const privacy = data.value!
const { start, sections } = pageSections(privacy)
// The page has to say what this build really does.
const { countVisits } = useRuntimeConfig().public
const parts = sections.map(s => s.name === 'visitor-statistics' && countVisits ? pageSections(counting.value!).sections[0]! : s)
const updated = longDate(privacy.updated!)
useWorkMeta('Privacy', privacy.description)
</script>

<template>
  <!-- One page for every era. The words are in content/pages/privacy.md and privacy-counting.md. -->
  <section class="privacy">
    <div class="head">
      <h1>{{ privacy.heading ?? privacy.title }}</h1>
      <p>Updated <time :datetime="privacy.updated">{{ updated }}</time></p>
      <DraftNote :reviewed="privacy.reviewed" />
    </div>
    <div class="list">
      <ContentRenderer class="item" :value="start" />
      <ContentRenderer v-for="s in parts" :key="s.name" class="item" :value="s.heading" />
    </div>
  </section>
</template>

<style scoped>
.today .privacy { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(28px, 5vw, 88px); padding: clamp(40px, 5vw, 80px) var(--pad) clamp(64px, 7vw, 112px); }
.today h1 { font-size: clamp(2.8rem, 5.4vw, 5.6rem); line-height: .94; }
.today .head p { margin: 1.4rem 0 0; color: var(--secondary); font-size: 1.3rem; font-weight: 700; }
.today .item { max-width: 38em; margin-bottom: clamp(36px, 4vw, 56px); font-size: 1.25rem; }
.today .item :deep(h2) { font-size: clamp(1.8rem, 2.8vw, 2.6rem); }
.today .item :deep(p) { margin: .9rem 0 0; }
.today .item :deep(ul) { display: grid; gap: .6rem; margin: .9rem 0 0; padding-left: 1.2em; }

@media (max-width: 800px) {
  .today .privacy { grid-template-columns: minmax(0, 1fr); }
}
</style>
