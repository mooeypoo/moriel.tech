// Draws the picture that social sites show for a page that has no wide picture of its own, from the finished page.
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import sharp from 'sharp'
import { parse } from 'yaml'
import { shareCard } from '../utils/pictures.ts'
import { builtPages, decode } from './built-pages.ts'

const site = process.argv[2] ?? '.output/public'
const fonts = join(import.meta.dirname, 'fonts')
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')

/** A block of text, as large as fits. The fonts are plain copies of the site's own, because this can't read those. */
async function write(text: string, font: 'ShareDisplay' | 'ShareText', color: string, sizes: number[], width: number, height: number) {
  for (const size of sizes) {
    const { data, info } = await sharp({ text: { text: `<span foreground="${color}">${escape(text)}</span>`, font: `${font} ${size}`, fontfile: join(fonts, `${font}.ttf`), rgba: true, width, spacing: -Math.round(size / 12) } })
      .png().toBuffer({ resolveWithObject: true })
    if (info.width <= width && info.height <= height) return { input: data, height: info.height }
  }
  throw new Error(`"${text}" is too long for a share card.`)
}

/** The photo from share.jpg, or the page's own phone screenshot. */
async function picture(path: string) {
  const file = join('content', `${path}.md`)
  const { cover, coverTall } = existsSync(file) ? parse(readFileSync(file, 'utf8').split(/^---$/m)[1]!) : {}
  if (!cover || !coverTall) return { input: await sharp('public/share.jpg').extract({ left: 724, top: 34, width: 442, height: 562 }).toBuffer(), left: 724, top: 34 }
  const { data, info } = await sharp(join('public', cover)).resize({ width: 420, height: 550, fit: 'inside' }).toBuffer({ resolveWithObject: true })
  const corners = Buffer.from(`<svg width="${info.width}" height="${info.height}"><rect width="100%" height="100%" rx="24"/></svg>`)
  return { input: await sharp(data).composite([{ input: corners, blend: 'dest-in' }]).png().toBuffer(), left: Math.round(945 - info.width / 2), top: 40 }
}

const pages = builtPages(site).filter(({ path, html }) => html.includes(`og:image" content="https://moriel.tech${shareCard(path)}"`))
await Promise.all(pages.map(async ({ path, html }) => {
  const heading = decode(/<h1[^>]*>(.*?)<\/h1>/s.exec(html)![1]!.replace(/<[^>]+>/g, '')).trim()
  const about = decode(/<meta name="description" content="([^"]*)"/.exec(html)![1]!)
  const title = await write(heading, 'ShareDisplay', '#fbf2fb', [92, 80, 70, 60, 52, 46], 620, 290)
  const text = await write(about, 'ShareText', '#ecd9ef', [32, 28, 25], 600, 430 - title.height - 40)
  const name = await write('Moriel Schottlender', 'ShareText', '#fbf2fb', [32], 600, 50)
  const address = await write('moriel.tech', 'ShareText', '#ffc93c', [32], 600, 50)
  const file = join(site, shareCard(path))
  mkdirSync(dirname(file), { recursive: true })
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#1c0a20' } }).composite([
    await picture(path),
    { input: title.input, left: 64, top: 60 },
    { input: text.input, left: 64, top: 60 + title.height + 40 },
    { input: name.input, left: 64, top: 498 },
    { input: address.input, left: 64, top: 544 },
  ]).jpeg({ quality: 84, mozjpeg: true }).toFile(file)
}))
console.log(`Share cards: ${pages.length} drawn.`)
