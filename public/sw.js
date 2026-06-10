const CACHE = 'mg-reports-v1'

const PRECACHE = [
  '/',
  '/dashboard',
  '/offline',
]

// On install: precache the app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  )
})

// On activate: delete old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)

  // Always go to network for Supabase API, auth, and Next.js internals
  if (
    url.hostname.includes('supabase') ||
    url.pathname.startsWith('/auth/') ||
    url.pathname.startsWith('/_next/') ||
    request.method !== 'GET'
  ) {
    return // default browser fetch
  }

  // Navigation requests: network-first, fall back to /offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(res => {
          const clone = res.clone()
          caches.open(CACHE).then(cache => cache.put(request, clone))
          return res
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match('/offline')))
    )
    return
  }

  // Static assets (fonts, images, icons): cache-first
  if (
    url.pathname.match(/\.(png|svg|ico|woff2?|ttf|jpg|jpeg|webp|gif)$/)
  ) {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached
        return fetch(request).then(res => {
          const clone = res.clone()
          caches.open(CACHE).then(cache => cache.put(request, clone))
          return res
        })
      })
    )
    return
  }
})
