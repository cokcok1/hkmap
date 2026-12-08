const cacheName = 'hkmap-offline-v1'
const offline = new URL('./offline.html', self.registration.scope).href

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.add(offline)))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('hkmap-offline-') && key !== cacheName)
      .map(key => caches.delete(key))
  )))
})

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET') return
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(cacheName)
    return await cache.match(offline) || Response.error()
  }))
})
