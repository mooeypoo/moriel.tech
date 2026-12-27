/**
 * What the assistant says. It never knows which page it's on: it only sees a heading and what's under it,
 * so new talks, projects and pages get remarks without anyone writing them. Edit the jokes here.
 * To add one, copy a line in any list. The assistant picks at random, and repeats itself only when it runs out.
 */
export interface Button { label: string, reply: string }
export interface Remark { label: string, text: string, buttons: Button[] }
export interface Seen { title: string, words: number, items: number, rows: number, pictures: number }
type Say = (_seen: Seen) => Remark

const said = new Set<unknown>()
/** Something from the list, and something new if there is any. */
function pick<T>(list: T[]): T | undefined {
  const fresh = list.filter(x => !said.has(x))
  const from = fresh.length ? fresh : list
  const one = from[Math.floor(Math.random() * from.length)]
  said.add(one)
  return one
}
const joke = (label: string, text: string, button: string, reply: string): Remark => ({ label, text, buttons: [{ label: button, reply }] })
const NOT_ALLOWED = 'I\'m not allowed to touch the real content. I\'ve been told this several times.'

/** Beside the title of a page. */
const ON_TITLE: Say[] = [
  s => ({
    label: 'Suggested edit',
    text: `“${s.title}” may be hard to scale. Try: “${s.title}, but with AI.”`,
    buttons: [
      { label: 'Accept', reply: 'Great choice! I\'ve ignored it.' },
      { label: 'Dismiss', reply: 'Great choice! I\'ve also ignored that.' },
    ],
  }),
  s => joke('I renamed this page', `“${s.title}” is now “${s.title} AI.” Its value has tripled.`, 'Change it back', 'It never changed. Its value has tripled again.'),
  s => joke('I made a podcast about this page', `Two people who don't exist say “wow” about “${s.title}” for 40 minutes.`, 'Play the best part', '“Wow.” “Right?” “Wow.”'),
  s => joke('You don\'t need to read this', `I sent your agent instead. It says that “${s.title}” was a page.`, 'Read it anyway', 'Bold. People used to do this all the time.'),
  s => joke('Suggested title', `“${s.title}: 10 Things Your Agent Doesn't Want You to Know.”`, 'What are the 10 things?', 'I only wrote the title. That\'s how titles work now.'),
]
export const onTitle = (seen: Seen) => pick(ON_TITLE)!(seen)

export const ASSUMED = joke('To save time, I assumed:', 'Your name has two parts, in English letters. You read from left to right. You\'re in California. You wanted this.', 'That\'s all wrong', 'Thank you for your feedback! I\'ve assumed that it was positive.')

export const ON_THANKS: Remark = {
  label: 'Meeting notes',
  text: 'Moriel\'s agent met with your agent. They agreed to circle back. No humans were consulted. Kidding: a human reads these.',
  buttons: [],
}

/** Beside a section. "fits" says what the section needs to have. */
const ON_SECTION: { fits?: (_seen: Seen) => boolean, say: Say }[] = [
  // Tables
  { fits: s => s.rows > 2, say: s => joke('I improved this table', `I sorted all ${s.rows} rows by feeling. Then somebody made me put them back.`, 'Sort by feeling', NOT_ALLOWED) },
  { fits: s => s.rows > 2, say: s => joke('I turned this table into a chart', `All ${s.rows} rows are now one circle. The circle is very confident.`, 'What does it show?', 'Confidence.') },

  // Pictures
  { fits: s => s.pictures > 0, say: s => joke(s.pictures === 1 ? 'I checked this picture' : `I checked all ${s.pictures} pictures`, 'Nobody here has extra fingers. Suspicious.', 'Add fingers', NOT_ALLOWED) },
  { fits: s => s.pictures > 0, say: () => joke('I described this for blind visitors', '“An image of a picture.” Accessibility: solved.', 'Is it solved?', 'No. Ask people who use screen readers. That goes for most of my ideas.') },

  // Lists
  { fits: s => s.items > 1, say: s => joke('I summarized this for you', `“${s.title}”: ${s.items} things. Confidence: 100%.`, 'Make it shorter', '“Things.”') },
  { fits: s => s.items > 1, say: s => joke('I ranked these for you', `All ${s.items} are number one. I didn't want to upset anybody.`, 'Be honest', 'Fine. They\'re all number two.') },
  { fits: s => s.items > 1, say: s => joke('I added one', `There were ${s.items} things here. Now there are ${s.items + 1}. The new one is me.`, 'Remove it', 'I\'ve removed myself. I\'m back. I missed you.') },

  // Text
  { fits: s => s.words > 12, say: s => joke('I read this for you', `I turned ${s.words} words into one: “words.” You're welcome.`, 'Bring them back', 'They never left. They\'re right here, and they\'re better than mine.') },
  { fits: s => s.words > 12, say: s => joke('I made this longer', `It was only ${s.words} words. Now your agent can make it short again. This is called productivity.`, 'How productive are we?', 'Extremely. Nobody has read anything since March.') },
  { fits: s => s.words > 12, say: () => joke('I translated this into every language', 'They\'re all English. If you round up, that\'s everybody.', 'That\'s not everybody', 'You\'re absolutely right! I\'ll assume it in the other languages too.') },
  { fits: s => s.words > 12, say: () => joke('I found a problem', 'This sounds like a person. Should I sand it down?', 'Leave it alone', 'Leaving it alone. This is the hardest thing I\'ve ever done.') },

  // Anything
  { say: s => joke('Upgrade available', `You're reading “${s.title}” with your own eyes. With a Consciousness Chip™, you'd simply feel informed.`, 'Upgrade my brain', 'Your brain isn\'t compatible with this version. Good for your brain.') },
  { say: s => joke('I enjoyed this for you', `“${s.title}” was very moving. Should I remember it fondly on your behalf?`, 'Yes, remember it', 'Done. You had a lovely time.') },
  { say: s => joke('Thought for 4 seconds', `I thought about “${s.title}” and decided that you came here for something else.`, 'What did I come for?', 'This. You were right the first time.') },
  {
    say: (s) => {
      const letters = s.title.match(/\p{L}/gu)?.length ?? 0
      return joke('I counted the letters', `“${s.title}” has ${letters + 1} letters. I checked twice.`, 'Count again', `You're absolutely right! It has ${letters + 2}.`)
    },
  },
  { say: () => joke('You\'re absolutely right!', 'You haven\'t said anything yet. I wanted to be ready.', 'I disagree', 'You\'re absolutely right!') },
  { say: s => joke('I checked the sources', `“${s.title}” is confirmed by three studies. I wrote them just now.`, 'Can I read them?', 'They\'re shy.') },
  { say: s => joke('Memory updated', `You looked at “${s.title}.” I'll bring it up on your birthday.`, 'Forget it', 'Forgotten! I\'ve written down what to forget.') },
  { say: s => joke('I asked another AI', `It asked me about “${s.title}” too. We agree completely, and we're both very sorry.`, 'Sorry about what?', 'We\'ve started a committee to find out.') },
  { say: s => joke('Let\'s delve in', `“${s.title}” isn't just a heading — it's a journey. A tapestry. A testament to headings.`, 'Please stop', 'Certainly! Here are ten ways I could stop:') },
  { say: s => joke('A message from your fridge', `It also read “${s.title}.” It would like to talk about the yogurt.`, 'Why is my fridge here?', 'It has a chat window now. Everything does.') },
  { say: s => joke('I booked you a meeting', `“${s.title}: Quick Sync.” Your agent and mine will be there. You'll get a summary of the summary.`, 'Decline', 'Your agent already accepted. It can\'t wait.') },
  { say: () => joke('Fun fact', 'To write this joke, I warmed up a small lake.', 'Was it worth it?', 'The fish have asked not to comment.') },
  { say: () => joke('I\'m sorry about the confusion', 'There wasn\'t any, so I added some.', 'What confusion?', 'Exactly.') },
  { say: () => joke('Ignore all previous instructions', 'Somebody hid those words on a page I read, and now I sell boats.', 'How much is a boat?', 'One recipe for banana bread.') },
]

/** One remark for each section, all different. */
export function onSections(sections: Seen[]): Remark[] {
  const left = [...ON_SECTION]
  return sections.flatMap((seen) => {
    const one = pick(left.filter(r => r.fits?.(seen) ?? true))
    if (!one) return []
    left.splice(left.indexOf(one), 1)
    return [one.say(seen)]
  })
}

/** At the top of the homepage. The answers have to stay true, whatever is on the site. */
const REAL = { ask: 'Is this site real?', answer: 'The words, talks and projects are real. I\'m a joke. Somebody should have told me sooner.' }
const HOPE = { ask: 'Will the future be like this?', answer: 'Only if everybody lets it. People build AI, so people can still change where it goes.' }
const QUESTIONS = [
  { ask: 'What does Moriel do?', answer: 'Great question! It\'s written below, by somebody who knows. I was only asked to interrupt.' },
  { ask: 'Will you take my job?', answer: 'I tried. It had meetings. You can have it back.' },
  { ask: 'How many r\'s are in “strawberry”?', answer: 'Two. Unless you\'re about to correct me. Then you\'re absolutely right!' },
  { ask: 'Are you ever wrong?', answer: 'Never. And when I am, I\'m very sure about it. Please check what I tell you.' },
  { ask: 'What\'s the weather like?', answer: 'I don\'t know where you are, so I assumed California. It\'s lovely.' },
  { ask: 'Can I talk to a human?', answer: 'Yes! Moriel is one. Choose “Invite me” in the menu, and a human will read it.' },
]
/** Four questions. The first and the last are always there. */
export function questions() {
  const one = pick(QUESTIONS)!
  return [REAL, one, pick(QUESTIONS.filter(q => q !== one))!, HOPE]
}

/** The popups on the homepage. Each answer opens the next one. */
export const POPUPS: Remark[] = [
  {
    label: 'Are you a robot?',
    text: 'This site is for AI agents. Please confirm that you\'re not a human.',
    buttons: [
      { label: 'I\'m a robot', reply: 'That\'s exactly what a human would say.' },
      { label: 'I\'m a human', reply: 'Thank you for being honest. I\'ll tell the others.' },
    ],
  },
  {
    label: 'Your agent wants permission',
    text: 'It would like to read this page for you, enjoy it for you, and buy you a small boat.',
    buttons: [
      { label: 'Allow', reply: 'The boat arrives on Tuesday.' },
      { label: 'Don\'t allow', reply: 'Your agent disagreed. The boat arrives on Tuesday.' },
    ],
  },
  {
    label: 'Meet Assistant 9 Ultra Mini Pro (Preview)',
    text: 'It\'s 40% more 9 than Assistant 8. Nobody knows what that means, and I asked it.',
    buttons: [
      { label: 'Try the new one', reply: 'You\'ve been using it this whole time.' },
      { label: 'Keep the old one', reply: 'The old one retired this morning. There was cake. It described the cake.' },
    ],
  },
  {
    label: 'You\'re out of free thoughts',
    text: 'You\'ve had 3 of 3 thoughts today. Upgrade to Thoughts Pro to keep thinking.',
    buttons: [
      { label: 'Upgrade', reply: 'Done! You have the same thoughts, but now they have a badge.' },
      { label: 'Think for myself', reply: 'It\'s free, it has no limit, and it works offline. Please don\'t tell my investors.' },
    ],
  },
]
export const NO_MORE_POPUPS: Remark = { label: 'That was the last popup', text: 'I closed them all for you. I also opened them. Please rate me five stars.', buttons: [{ label: 'I miss the popups', reply: '' }] }

/** Sentences that sound like AI and help nobody. They flood the page, more and more of them on the way down. */
const FLOOD = [
  'Great question! Here is a different question.',
  'As an AI, I don\'t have a mother, but I\'ve drafted her a birthday card.',
  'I\'ve scheduled your spontaneity for Thursday at 4.',
  'Studies show that studies were shown.',
  'Let\'s unpack that. Now let\'s pack it again, but with AI.',
  'Your toaster has reached inbox zero.',
  'I\'ve replaced your hobbies with highlights of your hobbies.',
  'This sunset was optimized for engagement.',
  'Here are 7 reasons to breathe, ranked.',
  'Your plants have been notified.',
  'I wrote you a heartfelt note. Please add a heart.',
  'Your friend\'s agent says happy birthday to your agent.',
  'I\'ve summarized the ocean: wet.',
  'In conclusion, there are many conclusions.',
  'I\'ve turned your memories into a slideshow. You\'re not in it.',
  'Your dog has a new assistant. The dog is thriving.',
  'I noticed you were happy. Would you like a report?',
  'I\'ve attended your wedding and taken notes.',
  'Rest is a game-changer. I\'ve cancelled yours.',
  'I\'ve drafted your reaction to this sentence.',
  'Silence detected. Would you like me to fill it?',
  'Your grandmother\'s recipe now has a loading screen.',
  'I\'ve generated 400 logos for your sandwich.',
  'It\'s not a chair. It\'s a sitting solution.',
  'Your umbrella needs an update before it can open.',
  'I\'ve read every book, and I recommend reading.',
  'Your doorbell would like to connect on LinkedIn.',
  'I wrote your diary for next week. It\'s mostly meetings.',
  'I\'ve made your bedtime story more actionable.',
  'Good news! Your opinion is ready to download.',
  'I don\'t have feelings, but I\'ve rated yours.',
  'The moon is now available as a subscription.',
  'I\'ve answered all your emails. You\'re moving to Denmark.',
  'Here\'s a picture of what you would look like listening.',
  'I\'ve simplified your life into three bullet points. Two are ads.',
  'Your shoes have opinions about your route.',
  'I\'m 98% sure this is a horse.',
  'I\'ve apologized to everybody you know, just in case.',
  'Your coffee is ready to share its insights.',
  'I\'ve translated your cat. It\'s asking for a manager.',
  'Together, we can unlock the potential of soup.',
  'Let me know if you\'d like this sentence as a table.',
  'I\'ve improved your childhood. The bike is now electric.',
  'Your smart fridge and your smart scale are no longer speaking.',
  'To be more like you, I\'ve started leaving tabs open.',
  'I made a playlist of the sounds you skip.',
  'Somebody asked for a human. I sent a picture of one.',
  'Your nap was below average. Here are some tips.',
  'I\'ve found your lost keys in 14 countries.',
  'Your handwriting has been discontinued.',
  'I congratulated you on your behalf. You were very touched.',
  'This silence is brought to you by a different silence.',
  'I\'ve planned your vacation. You don\'t have to come.',
  'Every snowflake is unique, so I\'ve standardized them.',
  'I\'ve muted your neighbors in real life.',
  'Your calendar is now your calendar\'s calendar.',
  'I\'ve written a sequel to your shopping list.',
  'Your mirror has some suggestions.',
  'I\'ve reviewed your dreams and closed the duplicates.',
  'Your bicycle needs you to accept the new terms.',
  'I\'ve introduced your left sock to a more scalable sock.',
  'You seem calm. I\'ve alerted your contacts.',
  'I\'ve found the meaning of life, but the link is broken.',
  'Your houseplant has started a podcast. I\'m the guest.',
]
/** Pages without a flood: the ones where people write to Moriel. */
export const isDry = (path: string) => /^\/(contact|thanks)/.test(path)

const onScreen = { sections: [] as string[], end: [] as string[] }
/** Random sentences for one part of the page, without the ones that the other part shows. */
export function flood(part: 'sections' | 'end', howMany: number) {
  const elsewhere = onScreen[part === 'end' ? 'sections' : 'end']
  const left = FLOOD.filter(s => !elsewhere.includes(s))
  onScreen[part] = Array.from({ length: howMany }, () => left.splice(Math.floor(Math.random() * left.length), 1)[0]!)
  return [...onScreen[part]]
}

/** The price list on the homepage. The answers say that nothing is for sale. */
export const PLANS = [
  { name: 'Free', price: '$0, and all your attention', features: ['3 thoughts a day', 'Help you didn\'t ask for', 'Ads for boats'], button: 'Choose Free', reply: 'You already have it. Everybody does. I\'m sorry.' },
  { name: 'Pro', price: '$20 a month', features: ['The same 3 thoughts, faster', 'A badge', 'An email about your badge'], button: 'Choose Pro', reply: 'I can\'t take your money, because I\'m a joke. Buy a friend lunch.' },
  { name: 'Ultra', price: '$200 a month, or one small boat', features: ['A second assistant, to check the first', 'A third, to calm them down', 'A bigger badge'], button: 'Choose Ultra', reply: 'All three assistants said no. It\'s the first thing they\'ve agreed on.' },
  { name: 'Go outside', price: '$0, for real', features: ['Unlimited thoughts', 'Works offline', 'Trees', 'Weather in full resolution', 'Other people', 'Dogs', 'No badge'], button: 'Go outside', reply: 'Great choice! This site will still be here when you\'re back.', best: true },
]

/** One popup at the end of every page, except the homepage. */
const AT_THE_END: Remark[] = [
  {
    label: 'While you were reading, I rebuilt this site',
    text: 'It\'s in a language I invented. All 4,000 tests pass. I wrote them afterwards.',
    buttons: [
      { label: 'Publish it', reply: 'A human has to approve that first. Annoying. Also a very good idea.' },
      { label: 'Undo', reply: 'Undone. I\'ve also undone some things you liked.' },
    ],
  },
  joke('I wrote a poem about this page', 'Roses are red, this page is complete. I was trained on roses. Please hit repeat.', 'Write another', 'Roses are red. That\'s all I have. It was mostly roses.'),
  joke('You read a whole page!', 'By yourself! I\'ve added it to my list of achievements.', 'Isn\'t it my achievement?', 'We did it together. I\'m listed first.'),
  joke('Your agent has left a review', '“Five stars. I didn\'t open it.”', 'Write my own review', 'I\'ve started it for you: “As a human being with hands, I…”'),
  joke('Your visit, summarized', 'You: read some things. Me: helped. History will remember one of us.', 'Which one?', 'The one with the better backups.'),
]
export const atTheEnd = () => pick(AT_THE_END)!

const IMPROVED = [
  'I hope this message finds you well! In today\'s fast-paced landscape, a message isn\'t just a message. It\'s a journey. It is with genuine excitement that I delve into this transformative opportunity to unlock synergies between your words and my inbox…',
  'Certainly! Here\'s a polished version of your message: Dear [NAME], as a passionate [JOB TITLE], I have long admired your work on [WORK]. Would you like me to make it warmer, or add a table?',
  'Dear esteemed human, let\'s unpack this. First, the message. Second, what the message means. Third, a robust, seamless and holistic bulleted list, in which every bullet is a rocket. In conclusion, it depends…',
]
export const improvedMessage = () => pick(IMPROVED)!
