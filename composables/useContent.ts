/**
 * Reads content once and keeps it. Content can't change after a build, so what the page already
 * loaded is always right. Without this, Nuxt forgets it when the era changes, and gets it back by
 * downloading the whole content database.
 */
export function useContent<T>(key: string, read: () => Promise<T>) {
  return useAsyncData(key, read, {
    // While you edit in `npm run dev`, a refresh does read the file again.
    getCachedData: (k, app, { cause }) => cause.startsWith('refresh') ? undefined : (app.payload.data[k] ?? app.static.data[k]) as T | undefined,
  })
}
