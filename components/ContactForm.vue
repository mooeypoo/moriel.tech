<script setup lang="ts">
// Netlify reads this form from the built HTML, so every field has to be in the page at build time.
// CSS shows the questions that fit the first answer, so that works without scripts too. Browsers that
// don't understand that CSS show every question.
const props = defineProps<{ preset: Booking, topics: string[] }>()
const { era } = useEra()
const route = useRoute()

const type = ref<Booking>(props.preset)
const place = ref('')
const travel = ref('')
const errors = ref<Record<string, string>>({})
const ready = ref(false)
const form = useTemplateRef('form')
const subject = useTemplateRef('subject')

const isEvent = computed(() => !['podcast', 'other'].includes(type.value))
const choices = (...labels: string[]) => labels.map(label => ({ value: label, label }))

onMounted(() => {
  if (isBooking(route.query.type)) type.value = route.query.type
  ready.value = true
})
// A link on this page, like "Podcasts" on /speaking, picked an answer: continue from there.
watch(() => route.query.type, async (wanted) => {
  if (!isBooking(wanted)) return
  type.value = wanted
  await nextTick()
  form.value?.querySelector<HTMLElement>('[name="type"]:checked')?.focus({ preventScroll: true })
})

const MISSING: Record<string, string> = {
  fullname: 'Please tell me your name.',
  email: 'Please add your email, so I can write back.',
  event: 'Please tell me which event it is.',
  show: 'Please tell me which show it is.',
  message: 'Please write a message.',
}
type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

function check(event: Event) {
  const controls = [...form.value!.elements].filter((el): el is Control => el.matches('input, textarea, select'))
  const wrong = controls.filter(el => el.willValidate && !el.validity.valid)
  errors.value = Object.fromEntries(wrong.map(el => [el.name, el.validity.valueMissing ? MISSING[el.name]! : 'Please write the whole address, like name@example.com.']))
  if (wrong.length) {
    event.preventDefault()
    wrong[0]!.focus()
  }
  else subject.value!.value = bookingSubject(type.value, new FormData(form.value!))
}
const forgive = (event: Event) => { Reflect.deleteProperty(errors.value, (event.target as Control).name) }
</script>

<template>
  <form ref="form" class="booking" name="Contact" method="POST" action="/thanks" data-netlify="true" netlify-honeypot="bot-field" :novalidate="ready" @submit="check" @input="forgive">
    <input type="hidden" name="form-name" value="Contact">
    <input type="hidden" name="era" :value="era">
    <input ref="subject" type="hidden" name="subject" value="New message from moriel.tech" data-remove-prefix>
    <p hidden><label>Leave this empty: <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>

    <FormChoice v-model="type" name="type" label="I'm reaching out about…" :options="[...BOOKING]" />

    <fieldset class="if-event" :disabled="ready && !isEvent">
      <legend>The event</legend>
      <FormField name="event" label="Event name" required :enforced="ready" :error="errors.event" />
      <FormField name="event-url" label="Event website" inputmode="url" />
      <FormField name="dates" label="Dates" />
      <FormChoice v-model="place" name="place" label="In person or remote?" :options="choices('In person', 'Remote', 'Not decided yet')" />
      <div class="if-travel">
        <FormField name="city" label="City" />
        <FormChoice v-model="travel" name="travel" label="Is travel covered?" :options="choices('Yes', 'No', 'Not sure')" />
        <p role="status" class="note"><template v-if="place !== 'Remote' && travel === 'No'">Remote works great too!</template></p>
      </div>
      <FormField name="audience" label="Audience" hint="About how many people, and who they are." />
      <FormField name="topic" label="Topic" :options="['I\'m open to ideas', ...topics]" />
    </fieldset>

    <fieldset class="if-podcast" :disabled="ready && type !== 'podcast'">
      <legend>The show</legend>
      <FormField name="show" label="Show name" required :enforced="ready" :error="errors.show" />
      <FormField name="show-url" label="Show website" inputmode="url" />
      <FormField name="show-audience" label="Audience" hint="Who listens to it." />
      <FormField name="show-topic" label="What would we talk about?" />
      <FormField name="recording-date" label="Recording date" />
      <FormChoice name="show-format" label="Audio or video?" :options="choices('Audio only', 'Video')" />
    </fieldset>

    <fieldset>
      <legend>You</legend>
      <FormField name="fullname" label="Your name" autocomplete="name" required :error="errors.fullname" />
      <FormField name="email" label="Your email" type="email" autocomplete="email" required :error="errors.email" />
      <FormField name="message" :label="type === 'other' ? 'Your message' : 'Anything else?'" multiline rows="6" :required="type === 'other'" :error="errors.message" />
    </fieldset>
    <p class="actions"><button type="submit" class="btn fill big k-btn">Send</button></p>
  </form>
</template>

<style>
/* Every era. */
.booking:has([value="podcast"]:checked, [value="other"]:checked) .if-event,
.booking:not(:has([value="podcast"]:checked)) .if-podcast,
.booking:has([value="Remote"]:checked) .if-travel { display: none; }
.booking .note { margin: 0; font-weight: 700; }
.booking .hint { margin: 0 0 .4rem; }
.booking .error { margin: .4rem 0 0; font-weight: 700; }
.booking [aria-invalid] { outline: 2px solid; }

/* Today. */
.today .booking fieldset { min-width: 0; margin: 0 0 2.6rem; padding: 0; border: 0; }
.today .booking legend { padding: 0; font: 800 clamp(1.5rem, 2.2vw, 2rem)/1.1 var(--font-display); font-stretch: 88%; }
.today .booking .field { margin-top: 1.3rem; }
.today .booking .field label { margin: 0 0 .4rem; }
.today .booking small, .today .booking .hint { color: var(--mute); font-size: 1rem; font-weight: 400; }
.today .booking .error, .today .booking .note:not(:empty) { color: var(--secondary); }
.today .booking .note:not(:empty) { margin-top: 1rem; font-size: 1.2rem; }
.today .booking [aria-invalid] { border-color: var(--secondary); outline: 0; }
.today .booking [aria-invalid]:focus-visible { outline: 3px solid var(--secondary); }
.today .booking .choice { display: flex; flex-wrap: wrap; gap: 10px; }
.today .booking .choice legend { margin-bottom: .9rem; }
.today .booking .choice label { position: relative; margin: 0; }
.today .booking .choice input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; opacity: 0; cursor: pointer; }
.today .booking .choice span { display: flex; align-items: center; min-height: 46px; padding: 0 1.1rem; border: 2px solid var(--line-strong); border-radius: 99px; }
.today .booking .choice input:hover + span { border-color: var(--ink); }
.today .booking .choice input:checked + span { background: var(--primary); border-color: var(--primary); color: var(--on-fill); }
.today .booking .choice input:focus-visible + span { outline: 3px solid var(--secondary); outline-offset: 3px; }
.today .booking fieldset .choice { margin: 1.5rem 0 0; }
.today .booking fieldset .choice legend { margin-bottom: .5rem; font: 700 1.125rem/1.55 var(--font-text); }
.today .booking .actions { margin: 0; }
</style>
