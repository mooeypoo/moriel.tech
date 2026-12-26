<script setup lang="ts">
import type { Site } from '~/utils/site'

const { site } = defineProps<{ site: Site }>()
const { era, skin } = useEra()
const [talks, projects] = await Promise.all([useTalks(site), useProjects(site)])
const { mixed, isVideo, newestIn } = await useLatest()
const themes = await useThemes(talks, projects, site)
const { star, others } = pickTalks(talks, site)
const made = pickProjects(projects, site).slice(0, site.home.projects.count)
</script>

<template>
  <div class="r-hero">
    <component :is="skin.picture" v-if="skin?.picture" />
    <img v-else-if="era === '2012' || era === 'future'" class="r-me" src="/img/moriel.webp" width="200" height="200" alt="Moriel Schottlender">
    <h1>{{ site.hero.headline }}</h1>
    <p class="r-lead">{{ site.hero.lead }} {{ site.hero.method }}</p>
    <p class="r-cred">I'm Moriel Schottlender. {{ site.hero.credibility }}</p>
    <p class="r-act"><NuxtLink class="k-btn" to="/speaking">Invite me to speak</NuxtLink> <a href="https://www.youtube.com/@MorielTech">Watch on YouTube</a></p>
  </div>
  <section class="r-seen">
    <h2>As seen at</h2>
    <p>{{ site.seenAt.join(', ') }}</p>
  </section>
  <section class="r-spot">
    <h2>{{ site.promoted.fullTitle ?? site.promoted.title }}</h2>
    <EraPicture v-if="site.promoted.cover" :src="site.promoted.cover" :alt="site.promoted.coverAlt" width="360" height="189" />
    <div>
      <p>{{ site.promoted.tagline }} {{ site.promoted.promo.pitch }}</p>
      <p class="r-act"><a class="k-btn" :href="site.promoted.url">{{ site.promoted.promo.button }}</a> <NuxtLink :to="site.promoted.path">Read the story</NuxtLink></p>
    </div>
  </section>
  <section class="r-themes">
    <h2>What I work on</h2>
    <dl><div v-for="t in themes" :key="t.title"><dt>{{ t.title }}</dt><dd>{{ t.blurb }}</dd></div></dl>
  </section>
  <section class="r-latest">
    <h2>Watch and listen</h2>
    <ul>
      <li v-for="t in [star, ...others]" :key="t.path"><div><NuxtLink :to="t.path">{{ t.title }}</NuxtLink> ({{ mainDelivery(t.deliveries).event }}, {{ mainDelivery(t.deliveries).date.slice(0, 4) }})</div></li>
    </ul>
    <p><NuxtLink to="/talks">See all {{ talks.length }} talks and podcasts</NuxtLink></p>
  </section>
  <section class="r-latest">
    <h2>New posts and videos</h2>
    <ul v-if="mixed.length">
      <li v-for="i in mixed" :key="i.url"><div><a :href="i.url">{{ i.title }}</a> ({{ isVideo(i) ? 'video' : 'blog post' }}, {{ longDate(i.date) }})</div></li>
    </ul>
    <p><NuxtLink to="/videos">All videos</NuxtLink>, <a href="https://blog.moriel.tech">read the blog</a></p>
  </section>
  <section v-if="site.series.length" class="r-series">
    <h2>Series</h2>
    <ul>
      <li v-for="s in site.series" :key="s.title"><div><a :href="s.links[0]!.url">{{ s.title }}</a>: {{ s.blurb }} <template v-if="newestIn(s.title)">Newest: <a :href="newestIn(s.title)!.url">{{ newestIn(s.title)!.title }}</a></template></div></li>
    </ul>
  </section>
  <section class="r-projects">
    <h2>Things I've made</h2>
    <ul>
      <li v-for="p in made" :key="p.path">
        <img v-if="p.cover" :src="p.cover" :alt="p.coverAlt" loading="lazy">
        <div><NuxtLink :to="p.detail ? p.path : p.url">{{ p.title }}</NuxtLink>: {{ p.tagline }}</div>
      </li>
    </ul>
    <p><NuxtLink to="/projects">See all projects</NuxtLink></p>
  </section>
</template>
