<script setup lang="ts">
const { isToday } = useEra()
const site = await useSite()
const { data } = await useContent('speaker', () => queryCollection('speaker').first())
const speaker = data.value!
const { star, given } = pickTalks(await useTalks(site), site)
const card = talkCard(star)
useWorkMeta('Invite me to speak', `Topics, formats, bios and photos of ${speaker.name}, and a form to invite her to your event or podcast.`, star.cover, star.coverAlt)
</script>

<template>
  <!-- One page for every era: today's styles are below, and each skin has its own. -->
  <div class="speaking">
    <section class="opening">
      <div>
        <h1>Invite me to speak</h1>
        <p class="lead">Talks, workshops, podcasts and tech standup, about software and the people in it.</p>
        <p class="actions"><a class="btn fill big k-btn" href="#invite">Tell me about your event</a> <a class="btn line big k-btn" href="#kit">Bios and photos</a></p>
      </div>
      <VideoCover v-if="isToday && given.video" :title="star.title" :video="given.video" :note="card.meta"><WorkPicture v-bind="card" eager /></VideoCover>
      <p v-else>See me on stage: <NuxtLink :to="star.path">{{ star.title }}</NuxtLink>, {{ card.meta }}<template v-if="given.video">. <a :href="given.video">Watch it</a></template></p>
    </section>

    <section class="topics" aria-labelledby="topics">
      <h2 id="topics">What I talk about</h2>
      <ul>
        <li v-for="t in speaker.topics" :key="t.title">
          <h3>{{ t.title }}</h3>
          <p v-if="t.blurb">{{ t.blurb }}</p>
          <p v-if="t.audience">For {{ t.audience }}</p>
          <p v-if="t.link"><NuxtLink :to="t.link.url">{{ t.link.label }}</NuxtLink></p>
        </li>
      </ul>
    </section>

    <section class="formats" aria-labelledby="formats">
      <div>
        <h2 id="formats">Ways to have me</h2>
        <ul><li v-for="f in speaker.formats" :key="f.title"><NuxtLink :to="{ query: { type: f.type }, hash: '#invite' }">{{ f.title }}</NuxtLink></li></ul>
      </div>
      <div>
        <h2>When and where</h2>
        <p>{{ speaker.availability }}</p>
      </div>
    </section>

    <section v-if="speaker.testimonials.length" class="said" aria-labelledby="said">
      <h2 id="said">What organizers say</h2>
      <figure v-for="t in speaker.testimonials" :key="t.name"><blockquote>{{ t.quote }}</blockquote><figcaption>{{ t.name }}<template v-if="t.role">, {{ t.role }}</template></figcaption></figure>
    </section>

    <SpeakerKit :speaker="speaker" />

    <section id="invite" class="invite" aria-labelledby="invite-title">
      <h2 id="invite-title">Tell me about your event</h2>
      <ContactForm preset="speaking" :topics="speaker.topics.map(t => t.title)" />
    </section>
  </div>
</template>

<style scoped>
.today .opening { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 6fr); gap: clamp(28px, 4vw, 72px); align-items: center; padding: clamp(40px, 5vw, 80px) var(--pad) clamp(56px, 7vw, 112px); }
.today h1 { font-size: clamp(3.4rem, 8vw, 8.4rem); line-height: .88; }
.today .lead { max-width: 26em; margin: 1.6rem 0 0; color: var(--soft); font-size: clamp(1.25rem, 1.7vw, 1.55rem); line-height: 1.4; }
.today .topics { padding: clamp(56px, 7vw, 112px) var(--pad); background: var(--deep); }
.today .topics > h2, .today .said > h2 { font-size: clamp(1.6rem, 2.4vw, 2.2rem); color: var(--secondary); }
.today ul { margin: 0; padding: 0; list-style: none; }
.today .topics ul { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(40px, 5vw, 80px) clamp(32px, 5vw, 88px); margin-top: clamp(28px, 3.4vw, 56px); }
.today .topics h3 { font-size: clamp(2.1rem, 4vw, 4rem); }
.today .topics p { max-width: 30em; margin: 1rem 0 0; color: var(--soft); font-size: 1.25rem; }
.today .topics a { display: inline-block; padding: .2rem 0; font-weight: 700; }
.today .formats { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: clamp(36px, 5vw, 88px); padding: clamp(56px, 6vw, 96px) var(--pad); background: var(--primary); color: var(--on-fill); }
.today .formats h2 { font-size: clamp(1.5rem, 2vw, 1.9rem); }
.today .formats li { margin-top: .5rem; }
.today .formats a { display: inline-block; padding: .1em 0; color: inherit; font: 800 clamp(1.9rem, 3.8vw, 3.8rem)/1.05 var(--font-display); font-stretch: 88%; text-decoration-thickness: 3px; }
.today .formats a:hover { text-decoration-thickness: 6px; }
.today .formats p { margin: 1.1rem 0 0; font-size: 1.3rem; font-weight: 500; }
.today .formats :focus-visible { outline-color: var(--on-fill); }
.today .said { display: grid; gap: 40px; padding: clamp(56px, 7vw, 112px) var(--pad) 0; }
.today .said figure { margin: 0; }
.today .said blockquote { max-width: 24em; margin: 0; font: 700 clamp(1.6rem, 2.8vw, 2.8rem)/1.2 var(--font-display); }
.today .said figcaption { margin-top: .8rem; color: var(--mute); }
.today .invite { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(28px, 5vw, 88px); padding: clamp(56px, 7vw, 112px) var(--pad); background: var(--bg-2); }
.today .invite > h2 { align-self: start; position: sticky; top: 40px; font-size: clamp(2.6rem, 5vw, 5.2rem); }

@media (max-width: 800px) {
  .today .opening, .today .topics ul, .today .formats, .today .invite { grid-template-columns: minmax(0, 1fr); }
  .today .invite > h2 { position: static; }
}
</style>
