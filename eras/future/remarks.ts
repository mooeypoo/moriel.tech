/**
 * What the assistant says. It never knows which page it's on: it only sees a heading and what's under it,
 * so new talks, projects and pages get remarks without anyone writing them. Edit the jokes here.
 */
export interface Remark { label: string, text: string, buttons: { label: string, reply: string }[] }
export interface Seen { title: string, words: number, items: number, rows: number, pictures: number }

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** Beside the title of a page. */
export const onTitle = ({ title }: Seen): Remark => ({
  label: 'Suggested edit',
  text: `“${title}” may be hard to scale. Try: “${title}, but with AI.”`,
  buttons: [
    { label: 'Accept', reply: 'Great choice! I\'ve ignored it.' },
    { label: 'Dismiss', reply: 'Great choice! I\'ve also ignored that.' },
  ],
})

export const ASSUMED: Remark = {
  label: 'To save time, I assumed:',
  text: 'Your name has two parts, in English letters. You read from left to right. You\'re in California. You wanted this.',
  buttons: [{ label: 'That\'s all wrong', reply: 'Thank you for your feedback! I\'ve assumed that it was positive.' }],
}

export const ON_THANKS: Remark = {
  label: 'Meeting notes',
  text: 'Moriel\'s agent met with your agent. They agreed to circle back. No humans were consulted. Kidding: a human reads these.',
  buttons: [],
}

/** Beside a section. The first one that fits, and that this page doesn't have yet, is used. */
const ON_SECTION: { fits: (_seen: Seen) => boolean, say: (_seen: Seen) => Remark }[] = [
  {
    fits: s => s.rows > 2,
    say: s => ({
      label: 'I improved this table',
      text: `I sorted all ${s.rows} rows by feeling. Then somebody made me put them back.`,
      buttons: [{ label: 'Sort by feeling', reply: 'I\'m not allowed to touch the real content. I\'ve been told this several times.' }],
    }),
  },
  {
    fits: s => s.pictures > 0,
    say: s => ({
      label: s.pictures === 1 ? 'I checked this picture' : `I checked all ${s.pictures} pictures`,
      text: 'Nobody here has extra fingers. Suspicious.',
      buttons: [{ label: 'Add fingers', reply: 'I\'m not allowed to touch the real content. I\'ve been told this several times.' }],
    }),
  },
  {
    fits: s => s.items > 1,
    say: s => ({
      label: 'I summarized this for you',
      text: `“${s.title}”: ${count(s.items, 'thing')}. Confidence: 100%.`,
      buttons: [{ label: 'Make it shorter', reply: '“Things.”' }],
    }),
  },
  {
    fits: s => s.words > 12,
    say: s => ({
      label: 'I read this for you',
      text: `I turned ${s.words} words into one: “words.” You're welcome.`,
      buttons: [{ label: 'Bring them back', reply: 'They never left. A person wrote them, and they\'re right here.' }],
    }),
  },
  {
    fits: () => true,
    say: s => ({
      label: 'Upgrade available',
      text: `You're reading “${s.title}” with your own eyes. With a Consciousness Chip™, you'd simply feel informed.`,
      buttons: [{ label: 'Upgrade my brain', reply: 'Your brain isn\'t compatible with this version. Good for your brain.' }],
    }),
  },
  {
    fits: () => true,
    say: s => ({
      label: 'I enjoyed this for you',
      text: `“${s.title}” was very moving. Should I remember it fondly on your behalf?`,
      buttons: [{ label: 'Yes, remember it', reply: 'Done. You had a lovely time.' }],
    }),
  },
  {
    fits: () => true,
    say: s => ({
      label: 'Thought for 4 seconds',
      text: `I thought about “${s.title}” and decided that you came here for something else.`,
      buttons: [{ label: 'What did I come for?', reply: 'This. You were right the first time.' }],
    }),
  },
]

/** One remark for each section, all different. */
export function onSections(sections: Seen[]): Remark[] {
  const left = [...ON_SECTION]
  return sections.flatMap((seen) => {
    const i = left.findIndex(r => r.fits(seen))
    return i < 0 ? [] : [left.splice(i, 1)[0]!.say(seen)]
  })
}

/** At the top of the homepage. The answers have to stay true, whatever is on the site. */
export const QUESTIONS = [
  { ask: 'Is this site real?', answer: 'The words, talks and projects are real. I\'m a joke. Somebody should have told me sooner.' },
  { ask: 'What does Moriel do?', answer: 'Great question! It\'s written below, by a person who knows. I was only asked to interrupt.' },
  { ask: 'Will the future be like this?', answer: 'Only if everybody lets it. People build AI, so people can still change where it goes.' },
]

export const IMPROVED = 'I hope this message finds you well! In today\'s fast-paced landscape, a message isn\'t just a message. It\'s a journey. It is with genuine excitement that I delve into this transformative opportunity to unlock synergies between your words and my inbox…'
