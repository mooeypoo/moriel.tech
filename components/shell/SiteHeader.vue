<script setup lang="ts">
import type { Site } from '~/utils/site'

defineProps<{ site: Site }>()
const menu = useTemplateRef('menu')
watch(() => useRoute().path, () => menu.value?.removeAttribute('open'))
</script>

<template>
  <header class="site">
    <NuxtLink class="me" to="/" aria-label="Moriel Schottlender, home">
      <img :src="smallCopy('/img/moriel.webp')" alt="" width="40" height="40"><span>Moriel Schottlender</span>
    </NuxtLink>
    <nav class="wide" aria-label="Main">
      <NuxtLink v-for="item in site.nav" :key="item.url" :to="item.url">{{ item.label }}</NuxtLink>
    </nav>
    <a class="btn promo-outline" :href="site.promoted.url">{{ site.promoted.promo.button }}</a>
    <NuxtLink class="btn fill" to="/speaking">Invite me</NuxtLink>
    <details ref="menu" class="narrow" @keydown.esc="menu?.removeAttribute('open')">
      <summary>Menu</summary>
      <nav aria-label="Menu">
        <NuxtLink v-for="item in site.nav" :key="item.url" :to="item.url">{{ item.label }}</NuxtLink>
        <a :href="site.promoted.url">{{ site.promoted.promo.button }}</a>
      </nav>
    </details>
  </header>
</template>

<style scoped>
.site { display: flex; align-items: center; gap: 14px; padding: 18px var(--pad); background: var(--deep); }
.me { display: flex; align-items: center; gap: 12px; margin-right: auto; font-weight: 700; font-size: 1.2rem; color: var(--ink); text-decoration: none; }
.me img { border-radius: 50%; }
.wide { display: flex; gap: 26px; margin-right: 14px; }
.wide a { padding: .6rem 0; color: var(--ink); font-weight: 500; text-decoration: none; }
.wide a:hover, .wide a[aria-current] { text-decoration: underline; text-decoration-thickness: 2px; }
.promo-outline { border-color: var(--promo); color: var(--promo); }
.narrow { display: none; position: relative; }
.narrow summary { display: flex; align-items: center; min-height: 46px; padding: 0 1rem; list-style: none; border: 2px solid var(--line-strong); border-radius: 99px; font-weight: 700; cursor: pointer; }
.narrow summary::-webkit-details-marker { display: none; }
.narrow nav { position: absolute; z-index: 5; right: 0; top: 54px; display: grid; min-width: 200px; padding: 8px 22px; background: var(--deep); border: 2px solid var(--line-strong); border-radius: 18px; }
.narrow nav a { padding: .75rem 0; }

@media (max-width: 1100px) {
  .wide { display: none; }
  .narrow { display: block; }
}

@media (max-width: 800px) {
  .site { gap: 8px; padding-block: 12px; }
  .me span { display: none; }
  .site > .btn, .narrow summary { padding: 0 .75rem; font-size: .98rem; }
}

/* The promoted project is in the menu too, so the narrowest phones lose nothing. */
@media (max-width: 359px) {
  .promo-outline { display: none; }
}
</style>
