/** "Keynotes and talks, panels, podcasts." Names like DDDnD keep their capitals. */
export async function useOffer() {
  const { data } = await useContent('formats', async () => (await queryCollection('speaker').first())?.formats.map(f => f.title))
  return `${data.value?.map((f, i) => i && !/^.[A-Z]/.test(f) ? f[0]!.toLowerCase() + f.slice(1) : f).join(', ')}.`
}
