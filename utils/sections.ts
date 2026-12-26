import type { PagesCollectionItem } from '@nuxt/content'

type Body = PagesCollectionItem['body']
type Node = Body['value'][number]

const tagOf = (node: Node) => Array.isArray(node) ? node[0] : undefined

/** Splits a list of parts at each heading of one level. What comes before the first heading is the first piece. */
function split(nodes: Node[], heading: string) {
  const pieces: Node[][] = [[]]
  for (const node of nodes) {
    if (tagOf(node) === heading) pieces.push([])
    pieces.at(-1)!.push(node)
  }
  return pieces
}

/** Cuts a markdown page at its headings, so a page can lay out each part. The writing stays one plain file. */
export function pageSections(page: PagesCollectionItem) {
  const piece = (value: Node[]) => ({ ...page, body: { ...page.body, value } })
  const [start, ...rest] = split(page.body.value, 'h2')
  return {
    start: piece(start!),
    sections: rest.map((nodes) => {
      const [heading, ...groups] = split(nodes, 'h3')
      return { name: String((heading![0] as [string, { id: string }])[1].id), heading: piece(heading!), groups: groups.map(piece) }
    }),
  }
}
