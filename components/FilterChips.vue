<script setup lang="ts">
/** Filters a list. The choice is kept in the address, so it can be shared and survives going back. */
const props = defineProps<{ label: string, options: { value: string, label: string }[] }>()
const chosen = defineModel<string>({ required: true })
const follow = (hash: string) => { chosen.value = props.options.find(o => `#${o.value}` === hash)?.value ?? 'all' }

function choose(value: string) {
  chosen.value = value
  history.replaceState(history.state, '', `${location.pathname}${location.search}${value === 'all' ? '' : `#${value}`}`)
}

// While the page starts, Nuxt takes the hash out of the address. The router gets it back first, so follow the router.
const { currentRoute } = useRouter()
watch(() => currentRoute.value.hash, follow)
onMounted(() => follow(currentRoute.value.hash))
</script>

<template>
  <div class="chips" role="group" :aria-label="label">
    <button v-for="o in [{ value: 'all', label: 'All' }, ...options]" :key="o.value" type="button" :aria-pressed="chosen === o.value" @click="choose(o.value)">{{ o.label }}</button>
  </div>
</template>

<style scoped>
.chips { display: flex; flex-wrap: wrap; gap: 10px; }
button { min-height: 46px; padding: 0 1.1rem; background: none; border: 2px solid var(--line-strong); border-radius: 99px; color: var(--ink); font: 600 1.05rem/1 var(--font-text); cursor: pointer; }
button:hover { border-color: var(--ink); }
button[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: var(--on-fill); }
</style>
