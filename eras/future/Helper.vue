<script setup lang="ts">
/**
 * The pretend assistant. It looks at the finished page, finds its headings, and puts a remark after some of them.
 * It only ever adds its own boxes between parts of the page. The words, links and form stay as they are.
 */
import { ASSUMED, flood, improvedMessage, isDry, ON_THANKS, onSections, onTitle, type Remark, type Seen } from './remarks'
import Flood from './Flood.vue'
import HelpBubble from './HelpBubble.vue'
import Popups from './Popups.vue'

defineProps<{ quiet: boolean }>()
const emit = defineEmits<{ helped: [times: number] }>()
const MOST = 6

const route = useRoute()
const { leaveTo } = useWayOut()
const bubbles = shallowRef<{ id: number, host: HTMLElement, remark: Remark }[]>([])
const floods = shallowRef<{ id: number, host: HTMLElement, sentences: string[] }[]>([])
const popups = shallowRef<HTMLElement>()
const formTop = shallowRef<HTMLElement>()
const formHelp = shallowRef<HTMLElement>()
const improved = ref<string>()
const better = ref('')
const opinion = useTemplateRef('opinion')
let hosts: HTMLElement[] = []
let marked: Element[] = []
let nextId = 0

function makeHost(where: Element, position: InsertPosition, name: string) {
  const host = document.createElement('div')
  host.className = name
  where.insertAdjacentElement(position, host)
  hosts.push(host)
  return host
}

/** A heading, and everything that belongs to it: up to the next heading, section or form. */
function partOf(heading: Element) {
  const part = [heading]
  for (let next = heading.nextElementSibling; next; next = next.nextElementSibling) {
    if (next.matches('h1, h2, section, form, aside, [class^="help-"]') || next.querySelector('h1, h2, section, form')) break
    part.push(next)
  }
  return part
}
function look(part: Element[]): Seen {
  const [heading, ...rest] = part
  const total = (selector: string) => rest.reduce((sum, el) => sum + Number(el.matches(selector)) + el.querySelectorAll(selector).length, 0)
  return {
    title: heading!.textContent!.trim().replace(/[.:]$/, ''),
    words: rest.map(el => el.textContent).join(' ').split(/\s+/).filter(Boolean).length,
    items: total('li, dt'),
    rows: total('tbody tr'),
    pictures: total('img'),
  }
}

function clear() {
  bubbles.value = []
  floods.value = []
  popups.value = formTop.value = formHelp.value = improved.value = undefined
  hosts.forEach(h => h.remove())
  hosts = []
}
function readPage(main: HTMLElement) {
  const title = main.querySelector('h1')
  const form = main.querySelector('form')
  const sections = [...main.querySelectorAll('h2')].filter(h => !h.closest('aside, form') && !h.parentElement!.querySelector('form')).slice(0, MOST)
  const found = [title, form, ...sections].filter(el => el !== null)
  // Nothing new? Then keep what's there. Our own boxes also end up here, and must not start another round.
  if (found.length === marked.length && found.every((el, i) => el === marked[i]) && hosts.every(h => h.isConnected)) return
  clear()
  marked = found

  const next: typeof bubbles.value = []
  const add = (host: HTMLElement, remark: Remark) => next.push({ id: nextId++, host, remark })
  const isContact = route.path.startsWith('/contact')
  if (title) {
    const part = partOf(title)
    const remark = isContact ? ASSUMED : route.path.startsWith('/thanks') ? ON_THANKS : onTitle(look(part))
    // On the contact page the form comes first.
    add(isContact && form ? makeHost(form, 'afterend', 'help-host') : makeHost(part.at(-1)!, 'afterend', 'help-host'), remark)
  }
  const parts = sections.map(partOf)
  onSections(parts.map(look)).forEach((remark, i) => add(makeHost(parts[i]!.at(-1)!, 'afterend', 'help-host'), remark))
  bubbles.value = next
  // Two sentences after the first section, three after the next one, and so on. The form's page stays dry.
  if (!isDry(route.path)) {
    const sentences = flood('sections', sections.reduce((sum, _, i) => sum + i + 2, 0))
    floods.value = sections.map((heading, i) => {
      const section = heading.parentElement!.matches('section') && heading.parentElement!.querySelectorAll('h2').length === 1
      const after = section ? heading.parentElement! : parts[i]!.at(-1)!.nextElementSibling!
      return { id: nextId++, host: makeHost(after, 'afterend', 'help-flood'), sentences: sentences.splice(0, i + 2) }
    })
  }
  // Below the introduction, so the real page comes first.
  if (title && route.path === '/') popups.value = makeHost(title.parentElement!, 'afterend', 'help-popups')
  emit('helped', next.length)

  if (form) {
    formTop.value = makeHost(form, 'beforebegin', 'help-way-out')
    const message = form.querySelector('[name="message"]')?.closest('.field')
    if (message) formHelp.value = makeHost(message, 'afterend', 'help-improve')
  }
}

async function improve() {
  better.value = improvedMessage()
  improved.value = document.querySelector<HTMLTextAreaElement>('#main [name="message"]')!.value.trim() || '(nothing yet)'
  await nextTick()
  opinion.value?.focus({ preventScroll: true })
}
function keepMine() {
  improved.value = undefined
  document.querySelector<HTMLElement>('#main [name="message"]')?.focus()
}

usePageReader(readPage)
onUnmounted(clear)
</script>

<template>
  <template v-if="!quiet">
    <Teleport v-for="b in bubbles" :key="b.id" :to="b.host"><HelpBubble :remark="b.remark" /></Teleport>
    <Teleport v-for="f in floods" :key="f.id" :to="f.host"><Flood :sentences="f.sentences" /></Teleport>
    <Teleport v-if="popups" :to="popups"><Popups /></Teleport>
    <Teleport v-if="formHelp" :to="formHelp">
      <button v-if="improved === undefined" type="button" class="help-star" @click="improve">Improve my message</button>
      <div v-else class="help-bubble" role="note" aria-label="A joke by the pretend AI assistant">
        <div>
          <p class="help-label">Improved! It's much longer now</p>
          <p ref="opinion" tabindex="-1">{{ better }}</p>
          <p><strong>Moriel's assistant will shorten this to:</strong> “{{ improved }}”</p>
          <p>So let's just send what you wrote.</p>
          <p class="help-buttons"><button type="button" @click="keepMine">Good idea</button></p>
        </div>
      </div>
    </Teleport>
  </template>
  <Teleport v-if="formTop" :to="formTop">
    <p><strong>This form works, and a human reads it.</strong> Prefer it without the jokes? You'll keep what you typed.</p>
    <button type="button" @click="leaveTo('today', '#main form')">Use the sensible form</button>
  </Teleport>
</template>
