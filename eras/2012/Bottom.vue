<script setup lang="ts">
import qr from './qr.svg'

// Drawings of buttons. Nothing is loaded from these sites, and nothing is sent to them.
const SHARE = [
  { label: 'Like', reply: 'You like this. Nobody was told.' },
  { label: 'Tweet', reply: 'Tweeted! Only in 2012, and only in your heart.' },
  { label: '+1', reply: 'You\'re the first person to press this. In 2012, too.' },
  { label: 'Pin it', reply: 'Pinned to a board called "Buttons I pressed".' },
]
const said = ref('Be the first of your friends to like this.')
</script>

<template>
  <div class="r-end" role="region" aria-label="Share this page">
    <div class="r-share">
      <p><button v-for="s in SHARE" :key="s.label" type="button" @click="said = s.reply">{{ s.label }}</button></p>
      <p role="status">{{ said }}</p>
      <p>The best web page utilizing the most modern 2012 tools.</p>
    </div>
    <div class="r-qr">
      <img :src="qr" width="140" height="140" alt="QR code for this site">
      <p><strong>Scan to visit this website!</strong><br>You are on this website.</p>
    </div>
  </div>
</template>
