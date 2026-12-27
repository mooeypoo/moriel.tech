<script setup lang="ts">
const { isToday } = useEra()
const path = `/talks/${useRoute().params.slug}`
const { data } = await useContent(path, () => queryCollection('talks').path(path).where('draft', '=', false).first())
if (!data.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
const talk = data.value
const { words } = await useSite()
const { data: related } = await useRelated(path, talk.related)

const card = talkCard(talk)
const main = mainDelivery(talk.deliveries)
const watch = youtubePlayer(main.video) ? main.video : undefined
const best = mainLink(main)
const isPodcast = main.format === 'podcast'
/** The best link, for a talk without a video to play here. */
const go = !watch && best ? { label: isPodcast ? 'Listen to the episode' : best.label, url: best.url } : undefined
const invite = isPodcast ? words.invite.podcast : words.invite.talk
useWorkMeta(talk.title, talk.description, talk)
useBreadcrumb('Talks', talk.title)
</script>

<template>
  <div v-if="isToday">
    <div class="talk">
      <div class="head">
        <h1>{{ talk.title }}</h1>
        <p>{{ talk.description }}</p>
      </div>
      <div class="show">
        <VideoCover v-if="watch" :title="talk.title" :video="watch" :note="card.meta"><WorkPicture v-bind="card" eager /></VideoCover>
        <WorkPicture v-else v-bind="card" eager />
        <div class="prose"><DraftNote :reviewed="talk.reviewed" /><ContentRenderer :value="talk" /></div>
      </div>
      <aside aria-label="About this talk">
        <p v-if="go" class="go"><a class="btn fill big" :href="go.url">{{ go.label }}</a></p>
        <h2>When and where</h2>
        <DeliveryList :deliveries="talk.deliveries" />
        <template v-if="related?.length">
          <h2>Related</h2>
          <ul><li v-for="r in related" :key="r.to"><NuxtLink :to="r.to">{{ r.title }}</NuxtLink></li></ul>
        </template>
      </aside>
    </div>
    <InviteBand :title="invite" />
  </div>
  <div v-else>
    <p class="r-crumb"><NuxtLink to="/talks">Talks</NuxtLink> &gt; {{ talk.title }}</p>
    <div class="r-detail">
      <article>
        <h1>{{ talk.title }}</h1>
        <p>{{ talk.description }}</p>
        <EraPicture v-if="talk.cover" :src="talk.cover" :alt="talk.coverAlt" width="480" />
        <p v-if="go"><a class="k-btn" :href="go.url">{{ go.label }}</a></p>
        <ContentRenderer :value="talk" />
      </article>
      <aside>
        <h2>When and where</h2>
        <DeliveryList :deliveries="talk.deliveries" />
        <template v-if="related?.length"><h2>Related</h2><ul><li v-for="r in related" :key="r.to"><NuxtLink :to="r.to">{{ r.title }}</NuxtLink></li></ul></template>
      </aside>
    </div>
    <RetroInvite :title="invite" />
  </div>
</template>

<style scoped>
.talk { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: clamp(28px, 3.4vw, 56px); padding: clamp(40px, 5vw, 80px) var(--pad) clamp(64px, 7vw, 112px); }
.head { grid-column: 1 / -1; }
.head h1 { max-width: 17em; font-size: clamp(2.5rem, 5.6vw, 6rem); line-height: .94; }
.head p { max-width: 36em; margin: 1.4rem 0 0; color: var(--soft); font-size: clamp(1.25rem, 1.7vw, 1.55rem); line-height: 1.4; }
.go { margin: 0 0 2rem; }

@media (max-width: 800px) {
  .talk { grid-template-columns: minmax(0, 1fr); }
  .head h1 { font-size: clamp(1.75rem, 9vw, 4rem); overflow-wrap: break-word; }
}
</style>
