import { readdirSync, readFileSync } from 'node:fs'

const PAGES = ['/', '/about', '/contact', '/now', '/projects', '/speaking', '/talks', '/thanks', '/videos']

/** Every address that may be counted, listed when the site is built. Drafts and the privacy page are left out. */
export const publicPaths = (content: string) => [...PAGES, ...['projects', 'talks'].flatMap(folder =>
  readdirSync(`${content}/${folder}`)
    .filter(f => f.endsWith('.md') && !f.startsWith('_') && !/^draft: true/m.test(readFileSync(`${content}/${folder}/${f}`, 'utf8')))
    .map(f => `/${folder}/${f.slice(0, -3)}`))]
