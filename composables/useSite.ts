/** Site settings plus the promoted project, for the frame around every page. */
export async function useSite() {
  const { data } = await useAsyncData('site', async () => {
    const site = await queryCollection('site').first()
    if (!site) throw createError('content/site.yml is missing')
    const project = await queryCollection('projects').path(`/projects/${site.promote}`).first()
    // The validator has already checked this, with a friendlier message.
    if (!project?.promo) throw createError(`"${site.promote}" can't be promoted`)
    const { path, title, fullTitle, tagline, url, cover, coverAlt, promo } = project
    return { ...site, promoted: { path, title, fullTitle, tagline, url, cover, coverAlt, promo } }
  })
  return data.value!
}
