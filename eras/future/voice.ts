/** How the assistant sounds. Its jokes are in remarks.ts, and "Humanize" changes them on the way to the screen. */

const SLANG: Record<string, string> = { 'you': 'u', 'your': 'ur', 'you\'re': 'ur', 'because': 'bc', 'please': 'pls', 'thank': 'thx', 'people': 'ppl', 'really': 'rly', 'about': 'abt', 'and': '&' }
const ENDINGS = [' lol', ' tbh', ' haha', ' idk', ' anyway sorry', ' lmao']

/** Typos make it human. What's in quotes stays, because that's often a real heading from the page. */
export function humanize(text: string) {
  let i = 0
  const typed = text.split(/(“[^”]*”)/).map((part, n) => n % 2
    ? part
    : part.replace(/[\p{L}\p{N}'’]+/gu, (word) => {
        const w = word.toLowerCase()
        if (SLANG[w]) return SLANG[w]
        const plain = w.replace(/'/g, '')
        return plain.length > 5 && i++ % 3 === 0 ? plain.slice(0, 2) + plain[3] + plain[2] + plain.slice(4) : plain
      })).join('')
  return typed.replace(/\.$/, '') + ENDINGS[text.length % ENDINGS.length]
}

export function useVoice() {
  const human = useState('future-human', () => false)
  return { human, speak: (text: string) => human.value ? humanize(text) : text }
}
