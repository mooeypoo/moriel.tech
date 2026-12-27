// The pages of the finished site, for the scripts that run after a build.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const NAMES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', '#39': '\'', '#x27': '\'' }
export const decode = (text: string) => text.replace(/&(#?\w+);/g, (all, name) => NAMES[name] ?? all)

export interface Page { path: string, html: string }

export function builtPages(site: string): Page[] {
  return readdirSync(site, { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.html')).sort().map(f => ({
    path: `/${f.replaceAll('\\', '/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '')}`,
    html: readFileSync(join(site, f), 'utf8'),
  }))
}
