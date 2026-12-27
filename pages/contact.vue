<script setup lang="ts">
const { data: speaker } = await useContent('speaker', () => queryCollection('speaker').first())
useWorkMeta('Contact Moriel Schottlender', 'Send a message to Moriel Schottlender.')
</script>

<template>
  <section class="contact">
    <div>
      <h1>Contact me</h1>
      <p>Want to invite me to your event, or have me speak at your company? Tell me about it here.</p>
      <p>My topics, bios and photos are on the <NuxtLink to="/speaking">speaking page</NuxtLink>.</p>
    </div>
    <ContactForm preset="other" :topics="speaker!.topics.map(t => t.title)" />
  </section>
</template>

<style scoped>
.today .contact { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(28px, 5vw, 88px); padding: clamp(40px, 5vw, 80px) var(--pad) clamp(64px, 7vw, 112px); }
.today h1 { font-size: clamp(3.2rem, 7vw, 7.4rem); line-height: .9; }
.today p { max-width: 26em; margin: 1.4rem 0 0; color: var(--soft); font-size: 1.3rem; }

@media (max-width: 800px) {
  .today .contact { grid-template-columns: minmax(0, 1fr); }
}
</style>
