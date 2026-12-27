<script setup lang="ts">
import type { Site } from '~/utils/site'

const { site } = defineProps<{ site: Site }>()
const { era, skin } = useEra()
const [talks, projects] = await Promise.all([useTalks(site), useProjects(site)])
const { mixed, isVideo } = await useLatest()
const themes = await useThemes(talks, projects, site)
const { star, given, others } = pickTalks(talks, site)
const made = pickProjects(projects, site).slice(0, site.home.projects.count)
const offer = await useOffer()
</script>

<template>
  <div class="r-hero">
    <component :is="skin.picture" v-if="skin?.picture" />
    <img v-else-if="era === '2012' || era === '2018' || era === 'future'" class="r-me" src="/img/moriel.webp" width="200" height="200" alt="Moriel Schottlender">
    <h1>{{ site.hero.headline }}</h1>
    <p class="r-lead">{{ site.hero.lead }} {{ site.hero.method }}</p>
    <p class="r-cred">I'm Moriel Schottlender. {{ site.hero.credibility }}</p>
    <p class="r-act"><NuxtLink class="k-btn" to="/speaking">Invite me to speak</NuxtLink> <a href="https://www.youtube.com/@MorielTech">Watch on YouTube</a></p>
  </div>
  <section class="r-seen">
    <h2>{{ site.words.home.seenAt }}</h2>
    <p>{{ site.seenAt.join(', ') }}</p>
  </section>
  <section class="r-spot">
    <h2>{{ site.promoted.fullTitle ?? site.promoted.title }}</h2>
    <EraPicture v-if="site.promoted.cover" :src="site.promoted.cover" :alt="site.promoted.coverAlt" width="360" height="189" />
    <div>
      <p>{{ site.promoted.tagline }} {{ site.promoted.promo.pitch }}</p>
      <p class="r-act"><a class="k-btn" :href="site.promoted.url">{{ site.promoted.promo.action }}</a> <NuxtLink :to="site.promoted.path">Read the story</NuxtLink></p>
    </div>
  </section>
  <section class="r-themes">
    <h2>{{ site.words.home.themes }}</h2>
    <dl><div v-for="t in themes" :key="t.title"><dt>{{ t.title }}</dt><dd>{{ t.blurb }}<template v-if="t.examples.length"> See: <template v-for="(e, i) in t.examples" :key="e.to"><template v-if="i">, </template><NuxtLink :to="e.to">{{ e.title }}</NuxtLink> ({{ e.kind.toLowerCase() }})</template>.</template></dd></div></dl>
  </section>
  <section class="r-latest">
    <h2>{{ site.words.home.talks }}</h2>
    <ul>
      <li v-for="t in [star, ...others]" :key="t.path"><div><NuxtLink :to="t.path">{{ t.title }}</NuxtLink> ({{ mainDelivery(t.deliveries).event }}, {{ mainDelivery(t.deliveries).date.slice(0, 4) }})<template v-if="t === star && given.video">. <a :href="given.video">Watch it</a></template></div></li>
    </ul>
    <p><NuxtLink to="/talks">See all {{ talks.length }} talks and podcasts</NuxtLink></p>
  </section>
  <section class="r-latest">
    <h2>{{ site.words.home.latest }}</h2>
    <ul v-if="mixed.length">
      <li v-for="i in mixed" :key="i.url"><div><a :href="i.url">{{ i.title }}</a> ({{ isVideo(i) ? 'video' : 'blog post' }}, {{ longDate(i.date) }})</div></li>
    </ul>
    <p><NuxtLink to="/videos">All videos</NuxtLink>, <a href="https://blog.moriel.tech">read the blog</a></p>
  </section>
  <SeriesList v-if="site.series.length" :site="site" />
  <section class="r-projects">
    <h2>{{ site.words.home.projects }}</h2>
    <ul>
      <li v-for="p in made" :key="p.path">
        <ListPicture v-if="p.cover" :src="p.cover" :alt="p.coverAlt" />
        <div><NuxtLink :to="p.detail ? p.path : p.url">{{ p.title }}</NuxtLink>: {{ p.tagline }}</div>
      </li>
    </ul>
    <p><NuxtLink to="/projects">See all projects</NuxtLink></p>
  </section>
  <RetroInvite :title="site.words.invite.home" :text="offer" />
</template>
