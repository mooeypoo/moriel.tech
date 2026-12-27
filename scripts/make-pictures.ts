// Makes copies of every cover: a small one for phones, a tiny one for 1992, and a JPEG for links shared on social sites.
// You add one picture, and this does the rest before every build.
import { mkdirSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import sharp from 'sharp'
import { shareCopy, SMALL, smallCopy, tinyCopy } from '../utils/pictures.ts'

const root = process.argv[2] ?? '.'
const file = (path: string) => join(root, 'public', path)
const pictures = ['/img', '/img/projects', '/img/talks', '/img/speaker', '/img/latest'].flatMap(folder =>
  readdirSync(file(folder)).filter(f => /\.(webp|jpe?g|png)$/.test(f)).map(f => `${folder}/${f}`))

for (const folder of ['/img/small', '/img/tiny', '/img/share']) rmSync(file(folder), { recursive: true, force: true })
await Promise.all(pictures.map(async (path) => {
  for (const copy of [smallCopy(path), tinyCopy(path), shareCopy(path)]) mkdirSync(dirname(file(copy)), { recursive: true })
  const { width = 0, height = 0 } = await sharp(file(path)).metadata()
  await sharp(file(path)).resize({ width: SMALL[path] ?? 720, withoutEnlargement: true }).webp({ quality: 78 }).toFile(file(smallCopy(path)))
  await sharp(file(path)).resize({ width: 96, withoutEnlargement: true }).webp({ quality: 70 }).toFile(file(tinyCopy(path)))
  // Posts and videos are shared from their own sites, and speaker photos are for downloading. Tall phone screenshots stand on the page's dark color.
  if (!/^\/img\/(latest|speaker)\//.test(path)) {
    await sharp(file(path)).resize({ width: 1200, height: 630, fit: height > width ? 'contain' : 'cover', position: 'top', background: '#1c0a20' })
      .flatten({ background: '#1c0a20' }).jpeg({ quality: 82, mozjpeg: true }).toFile(file(shareCopy(path)))
  }
}))
console.log(`Pictures: ${pictures.length} copied for phones and shared links.`)
