<script setup lang="ts">
/** A label, a box to write in (or a list to choose from), and its error message. */
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{
  name: string
  label: string
  hint?: string
  error?: string
  required?: boolean
  /** false: say it's required, but don't let the browser stop the form for it. */
  enforced?: boolean
  multiline?: boolean
  options?: string[]
}>(), { hint: undefined, error: undefined, enforced: true, options: undefined })
const id = `f-${props.name}`
const describedBy = computed(() => [props.hint && `${id}-hint`, props.error && `${id}-error`].filter(Boolean).join(' ') || undefined)
const control = computed(() => ({
  id,
  name: props.name,
  required: props.required && props.enforced,
  'aria-invalid': props.error ? 'true' as const : undefined,
  'aria-describedby': describedBy.value,
}))
</script>

<template>
  <div class="field">
    <label :for="id">{{ label }} <small v-if="required">(required)</small></label>
    <p v-if="hint" :id="`${id}-hint`" class="hint">{{ hint }}</p>
    <textarea v-if="multiline" v-bind="{ ...control, ...$attrs }" />
    <select v-else-if="options" v-bind="{ ...control, ...$attrs }"><option v-for="o in options" :key="o">{{ o }}</option></select>
    <input v-else v-bind="{ ...control, ...$attrs }">
    <p v-if="error" :id="`${id}-error`" class="error">{{ error }}</p>
  </div>
</template>
