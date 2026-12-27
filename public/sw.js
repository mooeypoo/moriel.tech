// The previous site installed an offline cache. This replaces it, clears what it stored and removes
// itself, so returning visitors get the new site. Keep this file for a year or so after launch.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key)
    await self.registration.unregister()
    for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url)
  })())
})
