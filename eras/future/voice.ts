/** How the assistant sounds. Its jokes are in remarks.ts, and these change them on the way to the screen. */

const SLANG: Record<string, string> = { 'you': 'u', 'your': 'ur', 'you\'re': 'ur', 'because': 'bc', 'please': 'pls', 'thank': 'thx', 'people': 'ppl', 'really': 'rly', 'about': 'abt', 'and': '&' }
const ENDINGS = [' lol', ' tbh', ' haha', ' idk', ' anyway sorry', ' lmao']

/** Changes each word, but never what's in quotes: that's often a real heading from the page. */
function eachWord(text: string, change: (_word: string, _i: number) => string) {
  let i = 0
  return text.split(/(“[^”]*”)/).map((part, n) => n % 2 ? part : part.replace(/[\p{L}\p{N}'’]+/gu, word => change(word, i++))).join('')
}

/** Typos make it human. */
export function humanize(text: string) {
  const typed = eachWord(text, (word, i) => {
    const w = word.toLowerCase()
    if (SLANG[w]) return SLANG[w]
    const plain = w.replace(/'/g, '')
    return plain.length > 5 && i % 3 === 0 ? plain.slice(0, 2) + plain[3] + plain[2] + plain.slice(4) : plain
  })
  return typed.replace(/\.$/, '') + ENDINGS[text.length % ENDINGS.length]
}

/** An AI that learns from its own words. At 0%, it only knows one. */
export const wearOut = (text: string, quality: number) =>
  eachWord(text, (word, i) => (i * 37 + text.length * 11) % 100 < quality ? word : /^\p{Lu}/u.test(word) ? 'Words' : 'words')

/** It gets worse with every page you open, from the third one on. */
const QUALITY = [100, 100, 80, 60, 40, 20, 0]

export function useVoice() {
  const human = useState('future-human', () => false)
  const pages = useState('future-pages', () => 0)
  const quality = computed(() => QUALITY[Math.min(pages.value, QUALITY.length - 1)]!)
  /** "clear" is for remarks that have to make sense, like the ones around the contact form. */
  const speak = (text: string, clear = false) => {
    const worn = clear ? text : wearOut(text, quality.value)
    return human.value ? humanize(worn) : worn
  }
  return { human, pages, quality, speak }
}
