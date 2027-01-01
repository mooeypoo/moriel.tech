<script setup lang="ts">
/** A picture with a play bar under it, so the button never covers a slide or a face. Nothing loads from YouTube until somebody presses it. */
const props = defineProps<{ title: string, video: string, note: string }>()
const player = computed(() => youtubePlayer(props.video))
const { words } = await useSite()
const playing = ref(false)
const frame = useTemplateRef('frame')
async function play() {
  playing.value = true
  await nextTick()
  frame.value?.focus()
}
watch(() => props.video, () => { playing.value = false })
</script>

<template>
  <div class="video">
    <iframe v-if="playing" ref="frame" :src="player" :title="title" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen />
    <!-- Without scripts, it's a link to YouTube. -->
    <a v-else :href="video" @click.exact="player && ($event.preventDefault(), play())">
      <slot />
      <span class="bar"><svg viewBox="0 0 24 28" aria-hidden="true"><path d="M0 0v28l24-14z" fill="currentcolor" /></svg><b>Watch<span class="what"> {{ title }}</span></b> <span>{{ note }}</span></span>
    </a>
    <!-- The older eras link to YouTube instead of playing here, so only today needs this. -->
    <small v-if="player && !playing">{{ words.videos.notice }}</small>
  </div>
</template>

<style scoped>
.what { position: absolute; clip-path: inset(50%); }
.video a { display: block; --radius: 0; overflow: hidden; border-radius: 20px; background: var(--primary); color: var(--on-fill); text-decoration: none; }
.bar { display: flex; align-items: center; gap: 14px; min-height: 68px; padding: 0 26px; font-size: 1.15rem; }
.bar svg { width: 20px; }
.bar b { font-size: 1.4rem; }
.bar span { margin-left: auto; font-weight: 500; text-align: right; }
.video small { display: block; margin-top: .6rem; color: var(--mute); font-size: 1rem; }
.video a:hover b { text-decoration: underline; text-underline-offset: .18em; }
.video iframe { display: block; width: 100%; aspect-ratio: 16 / 9; border: 0; border-radius: 20px; }
</style>
