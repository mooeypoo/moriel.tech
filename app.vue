<script setup lang="ts">
const site = await useSite()
const { era, isToday, skin } = useEra()
// Every title says whose page it is, once.
useHead({ titleTemplate: title => !title || title.includes('Moriel Schottlender') ? title || 'Moriel Schottlender' : `${title} · Moriel Schottlender` })
</script>

<template>
  <div :class="isToday ? 'today' : ['retro', `e${era}`]" :data-era="era" :style="{ '--promo': site.promoted.promo.color }">
    <a class="skip" href="#main">Skip to content</a>
    <EraNotice v-if="!isToday" />
    <SiteHeader v-if="isToday" :site="site" />
    <component :is="skin.top" v-else-if="skin?.top" :site="site" />
    <main id="main" tabindex="-1">
      <NuxtPage />
    </main>
    <component :is="skin.bottom" v-if="!isToday && skin?.bottom" :site="site" />
    <SiteFooter :site="site" />
    <PromoPopup :site="site" />
  </div>
  <EraDial />
  <!-- Links to other sites point here. See plugins/new-tabs.client.ts -->
  <p id="new-tab" hidden>Opens in a new tab</p>
</template>
