<script setup lang="ts">
import type { SpeakerCollectionItem } from '@nuxt/content'

/** Everything an organizer copies into a program, a website or an MC's notes. */
const { speaker } = defineProps<{ speaker: SpeakerCollectionItem }>()
const count = (text: string) => text.trim().split(/\s+/).length
const texts = [
  { title: 'Short bio', text: speaker.bios.short },
  { title: 'Medium bio', text: speaker.bios.medium },
  { title: 'Long bio', text: speaker.bios.long },
  { title: 'To introduce me on stage', text: speaker.introScript },
  { title: 'In my own words', text: speaker.oneLiner },
]
const facts = [
  { name: 'Name', value: speaker.name },
  { name: 'Say it', value: speaker.pronunciation },
  { name: 'Pronouns', value: speaker.pronouns },
  { name: 'Title', value: `${speaker.title}, ${speaker.employer}` },
  { name: 'Based in', value: speaker.location },
  { name: 'What I need on stage', value: speaker.avNeeds },
].filter(f => f.value)
</script>

<template>
  <section id="kit" class="kit" aria-labelledby="kit-title">
    <h2 id="kit-title">Speaker kit</h2>
    <p class="intro">Photos, bios and facts for your program. Use whatever fits.</p>
    <div class="side">
      <div class="photos">
        <figure v-for="h in speaker.headshots" :key="h.file">
          <EraPicture :src="h.file" v-bind="choices(h.file, '320px')" :alt="h.alt" width="320" height="320" loading="lazy" />
          <figcaption><a :href="h.file" :download="`moriel-schottlender-${h.file.split('-').pop()}`">Download<span class="more"> the {{ h.file.replace(/.*-|\..*/g, '') }} photo</span></a></figcaption>
        </figure>
      </div>
      <dl>
        <div v-for="f in facts" :key="f.name"><dt>{{ f.name }}</dt><dd>{{ f.value }}</dd></div>
      </dl>
    </div>
    <div class="texts">
      <div v-for="t in texts" :key="t.title" class="text">
        <h3>{{ t.title }} <small>{{ count(t.text) }} words</small></h3>
        <CopyButton :text="t.text.trim()" :label="t.title" />
        <p class="words">{{ t.text.trim() }}</p>
      </div>
      <div class="text">
        <h3>Optional line</h3>
        <CopyButton :text="speaker.disclaimer.text" label="Optional line" />
        <p class="words">{{ speaker.disclaimer.text }}</p>
        <p class="when">{{ speaker.disclaimer.note }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.words { white-space: pre-line; }
.today .kit { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 0 clamp(32px, 5vw, 88px); padding: clamp(56px, 7vw, 112px) var(--pad); }
.today .kit > h2, .today .kit > .intro { grid-column: 1 / -1; }
.today .kit > h2 { font-size: clamp(2.4rem, 5vw, 5rem); }
.today .kit > .intro { margin: 1rem 0 clamp(28px, 4vw, 56px); color: var(--soft); font-size: 1.3rem; }
.today .photos { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.today figure { margin: 0; }
.today figure img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 16px; }
.today figcaption { margin-top: .5rem; }
.today figcaption a { display: inline-block; padding: .3rem 0; }
.today .more { position: absolute; clip-path: inset(50%); }
.today dl { margin: 2rem 0 0; }
.today dl div { padding: .8rem 0; border-top: 1px solid var(--line); }
.today dt { color: var(--mute); font-size: 1rem; }
.today dd { margin: 0; font-size: 1.2rem; font-weight: 700; }
.today .text { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 0 20px; padding: 0 0 clamp(28px, 3vw, 44px); }
.today .text h3 { font-size: 1.6rem; }
.today .text small { margin-left: .4rem; color: var(--mute); font: 400 1rem var(--font-text); letter-spacing: 0; }
.today .text p { grid-column: 1 / -1; margin: .7rem 0 0; color: var(--soft); font-size: 1.2rem; }
.today .text .when { margin-top: .2rem; color: var(--mute); font-size: 1rem; }

@media (max-width: 800px) {
  .today .kit { grid-template-columns: minmax(0, 1fr); }
  .today .texts { margin-top: 3rem; }
}
</style>
