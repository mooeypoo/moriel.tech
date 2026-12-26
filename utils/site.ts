/** What every frame receives: site.yml plus the promoted project. */
export type Site = Awaited<ReturnType<typeof useSite>>
