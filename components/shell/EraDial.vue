<script setup lang="ts">
import { ERAS, eraLabel } from '~/utils/eras'

const { wanted, setEra } = useEra()
const index = computed(() => ERAS.indexOf(wanted.value))
const go = (to: number) => setEra(ERAS[Math.min(ERAS.length - 1, Math.max(0, to))]!)
</script>

<template>
  <div class="dial" role="region" aria-label="Time travel">
    <button type="button" aria-label="Go to an earlier web" :aria-disabled="index === 0" @click="go(index - 1)">‹</button>
    <div class="middle">
      <!-- The label has a fixed width. If it grew and shrank, the slider would move under the pointer. -->
      <p aria-hidden="true">{{ wanted === '1989' ? 'No web yet:' : 'The web of' }} <b>{{ eraLabel(wanted) }}</b></p>
      <input
        type="range" min="0" :max="ERAS.length - 1" step="1" :value="index"
        aria-label="View this site as the web of…" :aria-valuetext="eraLabel(wanted)"
        @input="go(Number(($event.target as HTMLInputElement).value))"
      >
      <div class="pips" aria-hidden="true"><i v-for="e in ERAS" :key="e" /></div>
    </div>
    <button type="button" aria-label="Go to a later web" :aria-disabled="index === ERAS.length - 1" @click="go(index + 1)">›</button>
  </div>
</template>

<style scoped>
.dial { position: fixed; z-index: 30; left: 50%; bottom: 14px; transform: translateX(-50%); display: flex; align-items: center; gap: 6px; padding: 6px; background: var(--deep); color: var(--ink); border: 2px solid var(--line-strong); border-radius: 99px; font: 600 1rem/1 var(--font-text); }
.dial > button { width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: var(--tint-3); color: var(--secondary); font-size: 1.7rem; line-height: 1; cursor: pointer; }
.dial > button:hover { background: var(--primary); color: var(--on-fill); }
.dial > button[aria-disabled="true"] { opacity: .45; cursor: default; }
.middle { position: relative; width: min(300px, calc(100vw - 170px)); padding: 0 8px; }
p { display: flex; justify-content: center; align-items: baseline; gap: .5ch; margin: 0; white-space: nowrap; }
b { font: 800 1.45rem/1 var(--font-display); font-stretch: 88%; color: var(--secondary); }
input { appearance: none; display: block; position: relative; z-index: 1; width: 100%; height: 24px; margin: 0; background: none; cursor: grab; }
input::-webkit-slider-runnable-track { height: 3px; background: var(--line-strong); }
input::-moz-range-track { height: 3px; background: var(--line-strong); }
input::-webkit-slider-thumb { appearance: none; width: 20px; height: 20px; margin-top: -8.5px; border: 0; border-radius: 50%; background: var(--secondary); }
input::-moz-range-thumb { width: 20px; height: 20px; border: 0; border-radius: 50%; background: var(--secondary); }
.pips { position: absolute; left: 18px; right: 18px; bottom: 0; height: 24px; display: flex; justify-content: space-between; align-items: center; pointer-events: none; }
.pips i { width: 3px; margin: 0 -1.5px; height: 11px; background: var(--line-strong); }
:focus-visible { outline: 3px solid var(--secondary); outline-offset: 3px; }
</style>
