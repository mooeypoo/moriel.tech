<script setup lang="ts">
const { isToday } = useEra()
const path = `/projects/${useRoute().params.slug}`
const site = await useSite()
const { data } = await useContent(path, () => queryCollection('projects').path(path).where('draft', '=', false).first())
if (!data.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
const project = data.value
const { data: related } = await useRelated(path, project.related)
const projects = await useProjects(site)

const color = project.promo?.color ?? GROUPS[project.group].color
const visit = project.promo?.action ?? (project.url.startsWith('https://github.com') ? 'See it on GitHub' : 'Visit the site')
const facts = { Kind: GROUPS[project.group].label, Status: { live: 'Live', beta: 'In beta', soon: 'Coming soon', archived: 'Archived' }[project.status], License: project.license }
/** Three more: the same group first. */
const more = projects.filter(p => p.path !== path && p.group !== 'archive')
  .sort((a, b) => Number(b.group === project.group) - Number(a.group === project.group)).slice(0, 3)
useWorkMeta(project.title, project.tagline, project)
useBreadcrumb('Projects', project.title)
</script>

<template>
  <div v-if="isToday">
    <div class="band" :class="{ plain: !project.cover }" :style="{ '--tone': color }">
      <div>
        <h1>{{ project.title }}</h1>
        <p class="tagline">{{ project.tagline }}</p>
        <p class="actions"><a class="btn dark big" :href="project.url">{{ visit }}</a></p>
      </div>
      <img v-if="project.cover" :class="{ phone: project.coverTall }" :src="project.cover" v-bind="project.coverTall ? {} : choices(project.cover)" :alt="project.coverAlt" fetchpriority="high">
    </div>
    <div class="body">
      <div class="prose"><DraftNote :reviewed="project.reviewed" /><ContentRenderer :value="project" /></div>
      <aside aria-label="About this project">
        <template v-if="project.links.length">
          <h2>Links</h2>
          <ul><li v-for="l in project.links" :key="l.url"><a :href="l.url">{{ l.label }}</a></li></ul>
        </template>
        <template v-if="related?.length">
          <h2>Related</h2>
          <ul><li v-for="r in related" :key="r.to"><NuxtLink :to="r.to">{{ r.title }}</NuxtLink></li></ul>
        </template>
        <h2>Details</h2>
        <dl><template v-for="(value, name) in facts" :key="name"><template v-if="value"><dt>{{ name }}</dt><dd>{{ value }}</dd></template></template></dl>
      </aside>
    </div>
    <section class="more">
      <div><h2>{{ site.words.projects.more }}</h2><NuxtLink to="/projects">See all projects</NuxtLink></div>
      <WorkWall :cards="more.map(projectCard)" heading="h3" />
    </section>
  </div>
  <div v-else>
    <p class="r-crumb"><NuxtLink to="/projects">Projects</NuxtLink> &gt; {{ project.title }}</p>
    <div class="r-detail">
      <article>
        <h1>{{ project.title }}</h1>
        <p><strong>{{ project.tagline }}</strong></p>
        <EraPicture v-if="project.cover" :src="project.cover" :alt="project.coverAlt" :width="project.coverTall ? 240 : 480" />
        <p><a class="k-btn" :href="project.url">{{ visit }}</a></p>
        <ContentRenderer :value="project" />
      </article>
      <aside>
        <template v-if="project.links.length"><h2>Links</h2><ul><li v-for="l in project.links" :key="l.url"><a :href="l.url">{{ l.label }}</a></li></ul></template>
        <template v-if="related?.length"><h2>Related</h2><ul><li v-for="r in related" :key="r.to"><NuxtLink :to="r.to">{{ r.title }}</NuxtLink></li></ul></template>
        <h2>Details</h2>
        <dl><template v-for="(value, name) in facts" :key="name"><template v-if="value"><dt>{{ name }}</dt><dd>{{ value }}</dd></template></template></dl>
      </aside>
    </div>
    <section class="r-more">
      <h2>{{ site.words.projects.more }}</h2>
      <ul><li v-for="p in more" :key="p.path"><div><NuxtLink :to="p.detail ? p.path : p.url">{{ p.title }}</NuxtLink>: {{ p.tagline }}</div></li></ul>
      <p><NuxtLink to="/projects">See all projects</NuxtLink></p>
    </section>
  </div>
</template>

<style scoped>
.band { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px clamp(28px, 4vw, 72px); align-items: center; padding: clamp(40px, 5vw, 80px) var(--pad); background: var(--tone); color: var(--on-fill); overflow: hidden; }
.band :focus-visible { outline-color: var(--on-fill); }
.band.plain { grid-template-columns: minmax(0, 1fr); }
.band h1 { font-size: clamp(2.9rem, 5.6vw, 6rem); line-height: .92; overflow-wrap: break-word; }
.plain h1 { font-size: clamp(2.9rem, 9vw, 9.6rem); }
.tagline { max-width: 26em; margin: 1.2rem 0 0; font-size: clamp(1.3rem, 1.9vw, 1.75rem); font-weight: 600; line-height: 1.32; }
.band img { width: 100%; aspect-ratio: 1200 / 630; object-fit: cover; border-radius: 20px; }

/* A phone screenshot runs off the bottom of the band. */
.band .phone { align-self: start; justify-self: center; width: min(70%, 340px); aspect-ratio: 9 / 16; object-position: top; margin-bottom: -9999px; border-radius: 20px; outline: 2px solid var(--on-fill); }
.body { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: clamp(28px, 5vw, 88px); padding: clamp(48px, 5vw, 80px) var(--pad); }
.more { --ratio: 900 / 472; padding: clamp(48px, 5vw, 80px) var(--pad) clamp(80px, 9vw, 140px); background: var(--deep); }
.body dl { display: grid; grid-template-columns: auto 1fr; gap: .5rem 1.6rem; margin: 0; }
.body dt { color: var(--mute); }
.body dd { margin: 0; }
.more > div { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 32px; margin-bottom: 32px; }
.more h2 { font-size: clamp(2rem, 3.3vw, 3.4rem); }

@media (max-width: 800px) {
  .band, .body { grid-template-columns: minmax(0, 1fr); }
  .band .phone { height: 300px; aspect-ratio: auto; margin-bottom: calc(-1 * clamp(40px, 5vw, 80px)); object-fit: cover; object-position: top; border-radius: 20px 20px 0 0; }
}
</style>
