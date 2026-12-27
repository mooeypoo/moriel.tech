<script setup lang="ts">
/** Me, drawn by hand on a computer of the time. What's between { and } is my glasses, which get their own color. */
const parts = String.raw`
._________________________.
|  .-------------------.  |
|  |    _(@)(@)(@)_    |  |
|  |  (@)(@)(@)(@)(@)  |  |
|  |  (@)"  "'"  "(@)  |  |
|  |  (@{.---. .---.}@)  |  |
|  |  (|{( o )-( o )}|)  |  |
|  |   |{'---' '---'}|   |  |
|  |   |     >     |   |  |
|  |    \  \___/  /    |  |
|  |     '._____.'     |  |
|  '-------------------'  |
|  MORIEL-89         [=]  |
'-------------------------'
  /: : : : : : : : : : :\
 /: : : : : : : : : : : :\
'-------------------------'`.slice(1).split(/[{}]/)
</script>

<template>
  <pre class="r-portrait" role="img" aria-label="Moriel Schottlender, drawn with letters and symbols on an old computer screen: curly hair, round glasses and a smile"><template v-for="(part, i) in parts" :key="i"><b v-if="i % 2">{{ part }}</b><template v-else>{{ part }}</template></template></pre>
</template>
