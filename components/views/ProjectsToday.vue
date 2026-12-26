<script setup lang="ts">
const site = await useSite()
const projects = await useProjects(site)
const chosen = ref('all')
const options = Object.entries(GROUPS).filter(([key]) => projects.some(p => p.group === key)).map(([value, { label }]) => ({ value, label }))
const shown = computed(() => projects.filter(p => chosen.value === 'all' || p.group === chosen.value))
const lead = computed(() => shown.value.some(p => p.path === site.promoted.path))
const cards = computed(() => shown.value.filter(p => p.path !== site.promoted.path && p.group !== 'archive').map(projectCard))
const archive = computed(() => shown.value.filter(p => p.path !== site.promoted.path && p.group === 'archive'))
</script>

<template>
  <div class="work">
    <div class="top">
      <h1>Projects</h1>
      <p>Games, experiments, tools and playthings I've made.</p>
    </div>
    <FilterChips v-model="chosen" label="Show projects" :options="options" />
    <PromoBand v-if="lead" compact :project="site.promoted" />
    <WorkWall v-if="cards.length" :cards="cards" />
    <section v-if="archive.length">
      <h2>From the archive</h2>
      <ul class="rows">
        <li v-for="p in archive" :key="p.path"><NuxtLink :to="p.detail ? p.path : p.url">{{ p.title }}</NuxtLink><span>{{ p.tagline }}</span></li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.work { --ratio: 900 / 472; display: grid; grid-template-columns: minmax(0, 1fr); gap: clamp(36px, 4vw, 64px); padding: clamp(40px, 5vw, 80px) var(--pad) clamp(80px, 9vw, 140px); }
.top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 12px 48px; margin-bottom: -8px; }
h1 { font-size: clamp(4rem, 12vw, 12rem); line-height: .86; }
.top p { max-width: 17em; margin: 0; color: var(--soft); font-size: clamp(1.3rem, 1.9vw, 1.75rem); line-height: 1.35; }
section h2 { margin-bottom: 1.2rem; font-size: clamp(1.7rem, 2.5vw, 2.5rem); }
.rows { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px clamp(20px, 2.4vw, 40px); margin: 0; padding: 0; list-style: none; }
.rows a { display: block; font-weight: 700; font-size: 1.25rem; color: var(--ink); }
.rows span { color: var(--soft); }

@media (max-width: 640px) {
  .rows { grid-template-columns: minmax(0, 1fr); }
}
</style>
