<script setup lang="ts">
/** Projects by group, for the retro eras. */
const site = await useSite()
const projects = await useProjects(site)
const groups = Object.entries(GROUPS).map(([key, { label }]) => ({ label: key === 'archive' ? site.words.projects.archive : label, items: projects.filter(p => p.group === key) })).filter(g => g.items.length)
</script>

<template>
  <p>{{ site.words.projects.intro }}</p>
  <section class="r-first">
    <h2>{{ site.promoted.title }}</h2>
    <p>{{ site.promoted.tagline }} {{ site.promoted.promo.pitch }}</p>
    <p class="r-act"><a class="k-btn" :href="site.promoted.url">{{ site.promoted.promo.action }}</a> <NuxtLink :to="site.promoted.path">Read the story</NuxtLink></p>
  </section>
  <section v-for="g in groups" :key="g.label" class="r-projects">
    <h2>{{ g.label }}</h2>
    <ul>
      <li v-for="p in g.items" :key="p.path">
        <ListPicture v-if="p.cover" :src="p.cover" :alt="p.coverAlt" />
        <div><NuxtLink :to="p.detail ? p.path : p.url">{{ p.title }}</NuxtLink><template v-if="STATUS[p.status]"> ({{ STATUS[p.status] }})</template>: {{ p.tagline }}</div>
      </li>
    </ul>
  </section>
</template>
