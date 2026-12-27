import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, test } from '@playwright/test'

type Edit = (_file: string, _from: string | RegExp, _to: string) => void

/** Copies the content, breaks it, and returns what the validator says (empty when it's happy). */
function validateAfter(change: (_edit: Edit, _dir: string) => void) {
  const dir = mkdtempSync(join(tmpdir(), 'content-'))
  try {
    cpSync('content', join(dir, 'content'), { recursive: true })
    symlinkSync(resolve('public'), join(dir, 'public'))
    change((file, from, to) => {
      const path = join(dir, 'content', file)
      const before = readFileSync(path, 'utf8')
      const after = before.replace(from, to)
      expect(after, `the test should change ${file}`).not.toBe(before)
      writeFileSync(path, after)
    }, dir)
    execFileSync('node', ['scripts/validate-content.ts', dir], { stdio: 'pipe' })
    return ''
  }
  catch (error) { return String((error as { stderr?: Buffer }).stderr ?? error) }
  finally { rmSync(dir, { recursive: true }) }
}

const cases: [string, string, string | RegExp, string, string[]][] = [
  ['a missing field', 'projects/wikirealms.md', /tagline:.*\n/, '', ['projects/wikirealms.md', 'tagline: is missing']],
  ['an unknown group', 'projects/wikirealms.md', 'group: playground', 'group: nonsense', ['projects/wikirealms.md', 'group:']],
  ['a misspelled field', 'projects/wikirealms.md', 'license:', 'licence:', ['licence:', 'typo']],
  ['an unknown theme', 'talks/wait-tahw.md', '[localization]', '[localisation]', ['talks/wait-tahw.md', '"localisation" doesn\'t exist', 'architecture']],
  ['a date without quotes', 'talks/wait-tahw.md', '"2017"', '2017', ['deliveries.1.date', 'in quotes']],
  ['a full date without quotes', 'projects/wikirealms.md', /added: "(.*)"/, 'added: $1', ['added:', 'in quotes']],
  ['a talk nobody gave', 'talks/its-all-backwards.md', /deliveries:[\s\S]*?\n---/, 'deliveries: []\n---', ['deliveries:']],
  ['a broken link between items', 'talks/wait-tahw.md', 'ref: rtl-wtf', 'ref: rtl-wft', ['"rtl-wft" isn\'t a project we have']],
  ['a missing picture', 'projects/wikirealms.md', 'wikirealms.webp', 'nope.webp', ['nope.webp doesn\'t exist']],
  ['a picture that is too big', 'projects/wikirealms.md', '/img/projects/wikirealms.webp', '/img/../screenshots/dddnd.png', ['Make it smaller']],
  ['a missing headshot', 'speaker.yml', 'moriel-formal.jpg', 'nope.jpg', ['speaker.yml', 'nope.jpg doesn\'t exist']],
  ['a cover without a description', 'projects/wikirealms.md', /coverAlt:.*\n/, '', ['coverAlt: is missing']],
  ['a promoted project that doesn\'t exist', 'site.yml', 'promote: dddnd', 'promote: plotdevise', ['plotdevise', 'dddnd, plotdevice']],
  ['a promoted project without a promo block', 'site.yml', 'promote: dddnd', 'promote: wikirealms', ['wikirealms', 'dddnd, plotdevice']],
  ['a featured project that doesn\'t exist', 'site.yml', 'rtl-wtf', 'rtl-wft', ['home.projects.featured: "rtl-wft" doesn\'t exist']],
  ['a promotion color that is too dark', 'projects/plotdevice.md', '#a9c4cd', '#33415c', ['promo.color', 'too dark']],
  ['a button too long for a phone', 'projects/plotdevice.md', 'button: Try Plot Device', 'button: Try Plot Device today', ['promo.button', '16 characters']],
  ['a series with an unknown theme', 'site.yml', 'themes: [speed]', 'themes: [sped]', ['site.yml', '"sped"']],
  ['an era that doesn\'t exist', 'projects/dddnd.md', 'era: "1997"', 'era: "1998"', ['projects/dddnd.md', 'popupEras', '1997']],
  ['a topic that links nowhere', 'speaker.yml', '/talks/evolving-wikipedia', '/talks/evolving-wiki', ['speaker.yml', '/talks/evolving-wiki']],
  ['a kind of booking we don\'t have', 'speaker.yml', 'type: comedy', 'type: circus', ['speaker.yml', 'formats.4.type']],
  ['a Now page without a date', 'pages/now.md', /updated:.*\n/, '', ['pages/now.md', 'updated: is missing']],
  ['broken YAML', 'site.yml', 'hero:', 'hero: [', ['site.yml', 'not valid YAML']],
]

test('the real content is valid', () => expect(validateAfter(() => {})).toBe(''))
test('promoting Plot Device is a one-word change', () => expect(validateAfter(edit => edit('site.yml', 'promote: dddnd', 'promote: plotdevice'))).toBe(''))

for (const [name, file, from, to, says] of cases) {
  test(`stops on ${name}`, () => {
    const message = validateAfter(edit => edit(file, from, to))
    for (const part of says) expect(message).toContain(part)
  })
}

test('a filled-in template is valid', () => {
  expect(validateAfter((_, dir) => {
    for (const kind of ['projects', 'talks']) {
      const template = readFileSync(`content/${kind}/_template.md`, 'utf8')
      writeFileSync(join(dir, 'content', kind, 'brand-new.md'), template.replace('NAME', 'Brand new').replace('DATE', '2026-12-26'))
    }
  })).toBe('')
})
