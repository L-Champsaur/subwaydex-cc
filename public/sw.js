// Service worker : l'app fonctionne hors ligne (dans le métro, souvent sans réseau).
// À l'installation, il met en cache la page, ses scripts, ses styles et ses polices.
// Ensuite : réseau d'abord pour la page (pour recevoir les mises à jour), cache
// d'abord pour le reste (fichiers versionnés, qui ne changent pas).
const CACHE = 'subwaydex-v1'
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/apple-touch-icon.png']

// Fichiers référencés par la page et par ses feuilles de style (/assets/…).
async function assetsOf(url, seen = new Set()) {
  const response = await fetch(url, { cache: 'no-cache' })
  const text = await response.text()
  for (const [, path] of text.matchAll(/["'(](\/assets\/[^"')]+)/g)) {
    if (seen.has(path)) continue
    seen.add(path)
    if (path.endsWith('.css')) await assetsOf(path, seen)
  }
  return seen
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await cache.addAll([...SHELL, ...(await assetsOf('/'))])
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put('/', copy))
          return response
        })
        .catch(() => caches.match('/')),
    )
    return
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ??
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put(request, copy))
          }
          return response
        }),
    ),
  )
})
