<script setup lang="ts">
/** One question with a few answers. All of them are visible, so nobody has to open a list. */
defineProps<{ name: string, label: string, options: { value: string, label: string }[] }>()
const chosen = defineModel<string>({ default: '' })
</script>

<template>
  <fieldset class="choice">
    <legend>{{ label }}</legend>
    <label v-for="o in options" :key="o.value"><input v-model="chosen" type="radio" :name="name" :value="o.value"><span>{{ o.label }}</span></label>
  </fieldset>
</template>
