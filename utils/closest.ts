/** How many mistakes turn one word into the other: a wrong, missing or extra letter, or two that swapped places. */
function mistakes(a: string, b: string) {
  const rows = [Array.from({ length: b.length + 1 }, (_, i) => i)]
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]
      row.push(Math.min(rows[i - 1]![j]! + 1, row[j - 1]! + 1, rows[i - 1]![j - 1]! + Number(a[i - 1] !== b[j - 1]), swapped ? rows[i - 2]![j - 2]! + 1 : Infinity))
    }
    rows.push(row)
  }
  return rows[a.length]![b.length]!
}
const likeness = (a: string, b: string) => 1 - mistakes(a, b) / Math.max(a.length, b.length, 1)
const lastPart = (path: string) => path.split('/').pop()!

/** The page somebody probably meant, for an address with a typo or in the wrong folder. Nothing, when it's only a wild guess. */
export function closestPage<T extends { path: string }>(asked: string, pages: T[]): T | undefined {
  const path = asked.toLowerCase().replace(/\.html?$/, '').replace(/\/+$/, '').slice(0, 120)
  const scored = pages.map(page => ({ page, score: Math.max(likeness(path, page.path), likeness(lastPart(path), lastPart(page.path))) }))
  const best = scored.sort((a, b) => b.score - a.score)[0]
  return best && best.score >= 0.7 ? best.page : undefined
}
