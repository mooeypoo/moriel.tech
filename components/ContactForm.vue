<script setup lang="ts">
// Netlify reads this form from the built HTML, so every field has to be in the page at build time.
const { era } = useEra()
</script>

<template>
  <form name="Contact" method="POST" action="/thanks" data-netlify="true" netlify-honeypot="bot-field">
    <input type="hidden" name="form-name" value="Contact">
    <input type="hidden" name="era" :value="era">
    <p hidden><label>Leave this empty: <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
    <label for="fullname">Your name</label>
    <input id="fullname" name="fullname" autocomplete="name" required>
    <label for="email">Your email</label>
    <input id="email" name="email" type="email" autocomplete="email" required>
    <label for="message">Your message</label>
    <textarea id="message" name="message" rows="8" required />
    <p class="actions"><button type="submit" class="btn fill big k-btn">Send</button></p>
  </form>
</template>
