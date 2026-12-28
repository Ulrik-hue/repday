// Change the release number whenever an app asset changes.
const prefix = 'repday:' + self.registration.scope + ':'
const cacheName = prefix + '1'
const root = new URL(self.registration.scope)
const files = ['index.html','app.js','offline.js','mountains.js','dm.ttf',
  'app.webmanifest','icon.svg','icon.png','icon-192.png','apple-touch-icon.png']
const urls = files.map(file => new URL(file, root).href)

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll(urls.map(url => new Request(url, {cache:'reload'})))
  })())
})

// Wait for old windows to close before switching all assets together.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheName)
      .map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  const asset = url.href === root.href ? urls[0] : url.href
  if (!urls.includes(asset)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    const saved = await cache.match(asset)
    if (saved) return saved
    const response = await fetch(asset)
    if (response.ok) await cache.put(asset, response.clone())
    return response
  })())
})
