<script setup lang="ts">
/** The featured talks, then every time a talk was given. For the retro eras. */
const site = await useSite()
const talks = await useTalks(site)
const { star, others } = pickTalks(talks, site)
const rows = listDeliveries(talks)
</script>

<template>
  <section class="r-projects">
    <h2>Good ones to start with</h2>
    <ul>
      <li v-for="t in [star, ...others]" :key="t.path">
        <ListPicture v-if="t.cover" :src="t.cover" :alt="t.coverAlt" />
        <div><NuxtLink :to="t.path">{{ t.title }}</NuxtLink> ({{ talkCard(t).meta }}): {{ t.description }}</div>
      </li>
    </ul>
  </section>
  <div class="r-talks">
    <h2>{{ site.words.talks.all }}</h2>
    <table>
      <thead><tr><th>Year</th><th>Title</th><th>Where</th><th>Link</th></tr></thead>
      <tbody>
        <tr v-for="r in rows" :key="r.path + r.date">
          <td>{{ r.year }}</td><td><NuxtLink :to="r.path">{{ r.title }}</NuxtLink></td><td>{{ r.event }} ({{ r.format }})</td>
          <td><a v-if="r.link" :href="r.link.url" :aria-label="`${r.link.label}: ${r.title}, ${r.event}`">{{ r.link.label }}</a></td>
        </tr>
      </tbody>
    </table>
  </div>
  <RetroInvite :title="site.words.invite.talks" />
</template>
