<script setup lang="ts">
const site = await useSite()
const { videos } = await useLatest()
</script>

<template>
  <PlainPage title="Videos">
    <p><a class="k-btn" :href="SUBSCRIBE">Subscribe on YouTube</a></p>
    <SeriesList v-if="site.series.length" :site="site" />
    <section v-if="videos.length" class="r-projects">
      <h2>Newest videos</h2>
      <ul>
        <li v-for="v in videos" :key="v.url">
          <ListPicture v-if="v.image" :src="v.image" alt="" />
          <div><a :href="v.url">{{ v.title }}</a> ({{ longDate(v.date) }})</div>
        </li>
      </ul>
    </section>
    <p>Everything, including the short ones, is <a :href="CHANNEL_PAGE">on YouTube</a>.</p>
  </PlainPage>
</template>
