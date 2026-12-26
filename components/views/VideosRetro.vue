<script setup lang="ts">
const site = await useSite()
const { videos, newestIn } = await useLatest()
</script>

<template>
  <PlainPage title="Videos">
    <p><a class="k-btn" :href="SUBSCRIBE">Subscribe on YouTube</a></p>
    <section v-if="site.series.length" class="r-series">
      <h2>Series</h2>
      <ul>
        <li v-for="s in site.series" :key="s.title">
          <div>{{ s.title }}: {{ s.blurb }} <template v-for="(l, i) in s.links" :key="l.url"><template v-if="i">, </template><a :href="l.url" :aria-label="`${l.label}: ${s.title}`">{{ l.label }}</a></template>. <template v-if="newestIn(s.title)">Newest: <a :href="newestIn(s.title)!.url">{{ newestIn(s.title)!.title }}</a></template></div>
        </li>
      </ul>
    </section>
    <section v-if="videos.length" class="r-projects">
      <h2>Newest videos</h2>
      <ul>
        <li v-for="v in videos" :key="v.url">
          <img v-if="v.image" :src="v.image" alt="" loading="lazy">
          <div><a :href="v.url">{{ v.title }}</a> ({{ longDate(v.date) }})</div>
        </li>
      </ul>
    </section>
    <p>Everything, including the short ones, is <a :href="CHANNEL_PAGE">on YouTube</a>.</p>
  </PlainPage>
</template>
