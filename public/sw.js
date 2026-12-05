// Service worker : l'app fonctionne hors ligne (dans le métro, souvent sans réseau).
// À l'installation, il met en cache la page, ses scripts, ses styles et ses polices.
// Ensuite : réseau d'abord pour la page (pour recevoir les mises à jour), cache
// d'abord pour le reste (fichiers versionnés, qui ne changent pas).
const CACHE = 'subwaydex-v2'
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/apple-touch-icon.png']

// Fichiers versionnés (/assets/nom-empreinte.ext) référencés par la page, ses
// styles et ses scripts, y compris ceux chargés à la demande (écran Carte).
// Dans les scripts, ils sont écrits « assets/x.js » ou « ./x.js » (même dossier).
const ASSET = /["'(](\/assets\/|assets\/|\.\/)([\w-]+-[\w-]{8}\.(?:js|css|woff2?))["')]/g

async function assetsOf(url, seen = new Set()) {
  const response = await fetch(url, { cache: 'no-cache' })
  const text = await response.text()
  for (const [, prefix, name] of text.matchAll(ASSET)) {
    if (prefix === './' && !url.startsWith('/assets/')) continue
    const path = `/assets/${name}`
    if (seen.has(path)) continue
    seen.add(path)
    if (/\.(css|js)$/.test(path)) await assetsOf(path, seen)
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
