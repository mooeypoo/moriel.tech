// Copies of every cover, made by scripts/make-pictures.ts before each build.

/** How wide the small copy is. Covers are 720 unless they're listed here. */
export const SMALL: Record<string, number> = { '/img/onstage.webp': 900, '/img/moriel.webp': 160 }

/** For phones. */
export const smallCopy = (src: string) => src.replace(/^\/img\/(.*)\.\w+$/, '/img/small/$1.webp')
/** For links shared on social sites: a JPEG, because not all of them show WebP. */
export const shareCopy = (src: string) => src.replace(/^\/img\/(.*)\.\w+$/, '/img/share/$1.jpg')
/** The drawn picture of a page without a wide one of its own. See scripts/make-share-cards.ts */
export const shareCard = (path: string) => `/img/share/cards${path}.jpg`

/** For 1992: 96 pixels wide. While you work on the site it's the whole picture, because a new one has no copy yet. */
export const tinyCopy = (src: string) => import.meta.dev ? src : src.replace(/^\/img\/(.*)\.(webp|jpe?g|png)$/, '/img/tiny/$1.webp')

/** Lets the browser choose. While you work on the site there's no choice, because a new picture has no small copy yet. */
export const choices = (src: string, sizes = '(max-width: 800px) 92vw, 45vw') => import.meta.dev || src.endsWith('.svg')
  ? {}
  : { srcset: `${smallCopy(src)} ${SMALL[src] ?? 720}w, ${src} 1280w`, sizes }

export const HOME = 'https://moriel.tech'
/** The one address of a page, without the era and without a slash at the end. */
export const pageAddress = (path: string) => HOME + (path.replace(/\/+$/, '') || '/')
