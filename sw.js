const CACHE_NAME = 'ts-digipedia-v4';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=4',
  './manifest.webmanifest',
  './icon.svg',
  './data/digimon.js?v=4',
  './data/descriptions_es.js?v=4',
  './js/i18n.js?v=4',
  './js/icons.js?v=4',
  './js/planner.js?v=4',
  './js/app.js?v=4'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (!req.url.startsWith(self.location.origin)) return;

  const url = new URL(req.url);
  const isImageAsset =
    url.pathname.includes('/assets/icons/') ||
    /\.(webp|png|svg)$/i.test(url.pathname);

  if (isImageAsset) {
    // Cache-First solo para sprites/imágenes pesadas
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((resp) => {
          if (resp && resp.status === 200) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return resp;
        }).catch(() => new Response('', { status: 503, statusText: 'Offline' }));
      })
    );
    return;
  }

  // Network-First para HTML, JS, CSS y manifest (evita quedarse pegado en versiones viejas)
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((resp) => {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return resp;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return new Response('', { status: 503, statusText: 'Offline' });
        })
      )
  );
});

self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'PRECACHE_ICONS') return;
  const urls = Array.isArray(event.data.urls) ? event.data.urls : [];
  const source = event.source;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    let done = 0;
    let failed = 0;
    const total = urls.length;
    const concurrency = 8;
    let idx = 0;

    async function worker() {
      while (idx < total) {
        const myIdx = idx++;
        const url = urls[myIdx];
        try {
          const existing = await cache.match(url);
          if (!existing) {
            const resp = await fetch(url);
            if (resp && resp.ok) await cache.put(url, resp);
            else failed++;
          }
        } catch (_err) {
          failed++;
        }
        done++;
        if (source && (done % 10 === 0 || done === total)) {
          source.postMessage({ type: 'PRECACHE_PROGRESS', done, total });
        }
      }
    }

    const workers = [];
    for (let i = 0; i < concurrency; i++) workers.push(worker());
    await Promise.all(workers);
    if (source) source.postMessage({ type: 'PRECACHE_DONE', done, total, failed });
  })());
});
