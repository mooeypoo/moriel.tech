<script setup lang="ts">
import type { Site } from '~/utils/site'

defineProps<{ site: Site }>()
const { data: formats } = await useContent('formats', async () => (await queryCollection('speaker').first())?.formats.map(f => f.title))
/** "Keynotes and talks, panels, podcasts." Names like DDDnD keep their capitals. */
const offer = computed(() => `${formats.value?.map((f, i) => i && !/^.[A-Z]/.test(f) ? f[0]!.toLowerCase() + f.slice(1) : f).join(', ')}.`)
</script>

<template>
  <section class="hero">
    <img class="face" src="/img/onstage.webp" v-bind="choices('/img/onstage.webp', '(max-width: 800px) 500px, 1400px')" alt="Moriel Schottlender on stage, smiling and holding a microphone" width="1400" height="669" fetchpriority="high">
    <h1>{{ site.hero.headline }}</h1>
    <p class="lead">{{ site.hero.lead }}</p>
    <p class="actions">
      <NuxtLink class="btn fill big" to="/speaking">Invite me to speak</NuxtLink>
      <a class="btn line big" href="https://www.youtube.com/@MorielTech">Watch on YouTube</a>
    </p>
  </section>
  <section class="cred">
    <p class="who">{{ site.hero.credibility }} {{ site.hero.method }}</p>
    <div>
      <h2>As seen at</h2>
      <p>{{ site.seenAt.join(', ') }}</p>
    </div>
  </section>
  <HomeThemes :site="site" />
  <PromoBand :project="site.promoted" />
  <HomeTalks :site="site" />
  <HomeSeries v-if="site.series.length" :site="site" />
  <HomeProjects :site="site" />
  <HomeLatest />
  <InviteBand title="Bring me to your event, team or podcast" :text="offer" />
</template>

<style scoped>
.hero { display: grid; grid-template: auto auto 1fr / 7fr 5fr; gap: 0 40px; align-items: start; padding: 48px var(--pad) 112px; background: var(--deep); }
h1 { max-width: 6.2em; margin-bottom: .28em; font-size: clamp(4rem, 10.6vw, 11.6rem); line-height: .9; }
.face { grid-column: 2; grid-row: 1 / 4; place-self: center end; width: 100%; max-width: 500px; aspect-ratio: 1 / 1.06; object-fit: cover; object-position: 52%; border-radius: 28px; }
.lead { max-width: 32em; margin: 0; color: var(--soft); font-size: clamp(1.3rem, 1.9vw, 1.75rem); line-height: 1.42; }
.cred { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 64px; padding: 56px var(--pad); background: var(--primary); color: var(--on-fill); font-size: 1.25rem; font-weight: 500; }
.cred p { max-width: 34em; margin: 0; }
.cred h2 { margin-bottom: .5rem; font-size: 1.5rem; font-weight: 700; }

@media (max-width: 800px) {
  .hero { display: block; padding: 16px var(--pad) 56px; }
  .face { max-width: none; margin-bottom: 28px; aspect-ratio: 16 / 10; border-radius: 20px; }
  h1 { font-size: 17.6vw; }
  .cred { grid-template-columns: minmax(0, 1fr); gap: 28px; }
}
</style>
