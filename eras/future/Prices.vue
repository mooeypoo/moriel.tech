<script setup lang="ts">
/** A price list for a parody. Nothing here can be bought. */
import { PLANS } from './remarks'

const reply = ref('')
</script>

<template>
  <div class="f-prices" role="region" aria-labelledby="f-prices">
    <h2 id="f-prices">Pick a plan</h2>
    <p>Not picking a plan is also a plan. It's called Free.</p>
    <ul>
      <li v-for="p in PLANS" :key="p.name" :class="{ 'f-outside': p.best }">
        <h3>{{ p.name }}</h3>
        <p class="f-price">{{ p.price }}</p>
        <ul><li v-for="f in p.features" :key="f">{{ f }}</li></ul>
        <p class="help-buttons"><button type="button" @click="reply = p.reply">{{ p.button }}</button></p>
      </li>
    </ul>
    <p role="status" class="f-answer">{{ reply }}</p>
  </div>
</template>
