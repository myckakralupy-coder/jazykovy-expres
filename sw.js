/* Jazykový expres – offline režim. Po prvním otevření má aplikace všechny soubory v telefonu.
   Při změně souborů zvyšte číslo verze, aby si telefony stáhly novou verzi. */
const CACHE = 'expres-v18';
const CORE = ['./', 'index.html', 'config.js', 'course.js', 'core.js', 'lesson.js', 'art.js', 'math.js', 'cz.js', 'ui.js', 'live.js', 'foto.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png',
  'fonts/lexend-latin-wght-normal.woff2', 'fonts/lexend-latin-ext-wght-normal.woff2',
  'fonts/barlow-condensed-latin-700-normal.woff2', 'fonts/barlow-condensed-latin-ext-700-normal.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* nejdřív z telefonu (rychlé a offline), na pozadí si stáhne novější verzi pro příští spuštění */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  const net = fetch(req).then(r => {
    if (r && r.ok && r.type === 'basic') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  });
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || net.catch(() => (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  e.waitUntil(net.then(() => {}, () => {}));
});
