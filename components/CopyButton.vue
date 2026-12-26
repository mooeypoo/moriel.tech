<script setup lang="ts">
const props = defineProps<{ text: string, label: string }>()
const ready = ref(false)
const said = ref('')
onMounted(() => { ready.value = Boolean(navigator.clipboard) })
async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
    said.value = 'Copied'
  }
  catch { said.value = 'That didn\'t work. Please select the text.' }
  setTimeout(() => { said.value = '' }, 2500)
}
</script>

<template>
  <!-- Copying needs scripts and a secure page. Without them there's no button, and the text can still be selected. -->
  <span v-if="ready" class="copy"><button type="button" class="btn line k-btn" :aria-label="`Copy ${label}`" @click="copy">Copy</button> <span role="status">{{ said }}</span></span>
</template>

<style scoped>
.today .copy { display: inline-flex; flex-direction: row-reverse; align-items: center; gap: 14px; color: var(--secondary); font-weight: 700; }
</style>
