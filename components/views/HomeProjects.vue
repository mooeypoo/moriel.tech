<script setup lang="ts">
import type { Site } from '~/utils/site'

/** One large poster at a time. It scrolls like any page, so touch, keys and no scripts all work. */
const { site } = defineProps<{ site: Site }>()
const projects = shallowRef(pickProjects(await useProjects(site), site))
const track = useTemplateRef('track')
const at = ref(0)

const offsets = () => [...track.value!.children].map(li => (li as HTMLElement).offsetLeft - (track.value!.firstElementChild as HTMLElement).offsetLeft)
function follow() {
  const { scrollLeft, scrollWidth, clientWidth } = track.value!
  if (scrollLeft + clientWidth >= scrollWidth - 2) at.value = projects.value.length - 1
  else at.value = offsets().reduce((best, x, i, all) => Math.abs(x - scrollLeft) < Math.abs(all[best]! - scrollLeft) ? i : best, 0)
}
function go(to: number) {
  if (to >= 0 && to < projects.value.length) track.value!.scrollTo({ left: offsets()[to] })
}

onMounted(() => {
  if (site.home.projects.mode !== 'random') return
  const pool = [...projects.value]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!]
  }
  projects.value = pool.slice(0, site.home.projects.count)
})
</script>

<template>
  <section class="posters" aria-labelledby="posters">
    <div class="bar">
      <h2 id="posters">{{ site.words.home.projects }}</h2>
      <div class="steps">
        <p aria-live="polite">{{ at + 1 }} of {{ projects.length }}</p>
        <button type="button" aria-label="Previous project" :aria-disabled="at === 0" @click="go(at - 1)">‹</button>
        <button type="button" aria-label="Next project" :aria-disabled="at === projects.length - 1" @click="go(at + 1)">›</button>
      </div>
    </div>
    <ul ref="track" @scroll.passive="follow">
      <li v-for="p in projects" :key="p.path">
        <WorkPicture v-bind="projectCard(p)" />
        <div>
          <h3><NuxtLink :to="p.detail ? p.path : p.url">{{ p.title }}</NuxtLink></h3>
          <p v-if="p.cover">{{ p.tagline }}</p>
        </div>
      </li>
    </ul>
    <p class="every"><NuxtLink class="btn line" to="/projects">See all projects</NuxtLink></p>
  </section>
</template>

<style scoped>
.posters { --ratio: 900 / 472; padding: clamp(64px, 8vw, 128px) 0; background: var(--deep); }
.bar { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px 40px; margin-bottom: clamp(28px, 3.4vw, 52px); padding: 0 var(--pad); }
.bar h2 { font-size: clamp(3rem, 7.6vw, 8rem); line-height: .9; }
.steps { display: flex; align-items: center; gap: 10px; }
.steps p { min-width: 4.5em; margin: 0; color: var(--mute); font-variant-numeric: tabular-nums; }
.steps button { width: 56px; height: 56px; padding: 0 0 .15em; border: 0; border-radius: 50%; background: var(--secondary); color: var(--on-fill); font: 700 2rem/1 var(--font-text); cursor: pointer; }
.steps button[aria-disabled="true"] { background: var(--tint-3); color: var(--mute); cursor: default; }
ul { position: relative; display: flex; gap: clamp(16px, 2.4vw, 40px); margin: 0; padding: 6px var(--pad); overflow-x: auto; scroll-behavior: smooth; scroll-padding-inline: var(--pad); scroll-snap-type: x mandatory; scrollbar-width: none; list-style: none; }
li { position: relative; flex: 0 0 min(80vw, 980px); scroll-snap-align: start; }
li > div { display: grid; gap: .5rem; margin-top: 1.2rem; }
h3 { font-size: clamp(1.8rem, 3vw, 3rem); }
h3 a { color: var(--ink); text-decoration: none; }
h3 a::after { content: ""; position: absolute; inset: 0; border-radius: 20px; }
li:hover h3 a { text-decoration: underline; text-decoration-thickness: 3px; }
h3 a:focus-visible { outline: 0; }
h3 a:focus-visible::after { outline: 3px solid var(--secondary); outline-offset: 2px; }
li p { margin: 0; color: var(--soft); font-size: 1.2rem; line-height: 1.4; }
.every { margin: clamp(28px, 3.4vw, 52px) 0 0; padding: 0 var(--pad); }

@media (prefers-reduced-motion: reduce) {
  ul { scroll-behavior: auto; }
}
</style>
