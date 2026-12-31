/* Rodinný expres – offline režim. Po prvním otevření má aplikace všechny soubory v telefonu.
   Při změně souborů zvyšte číslo verze, aby si telefony stáhly novou verzi. */
const CACHE = 'expres-v87';
const CORE = ['./', 'index.html', 'config.js', 'course.js', 'core.js', 'lesson.js', 'art.js', 'fun.js', 'math.js', 'quiz.js', 'cz.js', 'dj.js', 'pr.js', 'vo.js', 'pz.js', 'tm.js', 'shop.js', 'skola.js', 'baka.js', 'acct.js', 'uk.js', 'rz.js', 'dk.js', 'kal.js', 'priv.js', 'lek.js', 'rec.js', 'fit.css', 'fit3d.js', 'fitanim.js', 'fitdata.js', 'fit.js', 'fitplay.js', 'fitdech.js', 'fitjidlo.js', 'fithod.js', 'fittv.js', 'mot.css', 'mot3d.js', 'motzvuk.js', 'motdata.js', 'motmapa.js', 'motjizda.js', 'mot.js', 'vyz.css', 'vyzobr.js', 'vyzdata.js', 'vyz.js', 'hod.css', 'hod3d.js', 'hodcif.js', 'hoddata.js', 'hod.js', 'dom.css', 'domobr.js', 'domdata.js', 'kuchdata.js', 'domkody.js', 'domfoto.js', 'dom.js', 'kuch.css', 'kuchobr.js', 'kuch.js', 'domsit.bin', 'three.min.js', 'tema.js', 'souhrn.js', 'hledat.js', 'pocasi.js', 'upoz.js', 'pis.js', 'prace.js', 'odesilani.js', 'ui.js', 'duo.js', 'live.js', 'foto.js', 'remind.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png', 'icons/nakup-96.png',
  'mot/pist.webp', 'mot/ctyr.webp', 'mot/nafta.webp', 'mot/dva.webp', 'mot/elektro.webp', 'mot/souboj.webp', 'mot/valce.webp', 'mot/okoli.webp', 'mot/spojka.webp', 'mot/prevody.webp', 'mot/kola.webp', 'mot/jizda.webp',
  'hod/rozloz.webp', 'hod/pero.webp', 'hod/kolecka.webp', 'hod/dvanact.webp', 'hod/krok.webp', 'hod/setrvacka.webp', 'hod/automat.webp', 'hod/baterka.webp', 'hod/dilna.webp',
  'fonts/figtree-latin-400-normal.woff2', 'fonts/figtree-latin-ext-400-normal.woff2', 'fonts/figtree-latin-600-normal.woff2', 'fonts/figtree-latin-ext-600-normal.woff2',
  'fonts/figtree-latin-700-normal.woff2', 'fonts/figtree-latin-ext-700-normal.woff2', 'fonts/figtree-latin-800-normal.woff2', 'fonts/figtree-latin-ext-800-normal.woff2',
  'fonts/caveat-latin-700-normal.woff2', 'fonts/caveat-latin-ext-700-normal.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && !k.startsWith('jx-keep')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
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

/* nákupní seznam: zpráva přijde zašifrovaná rovnou s textem (kdo co přidal, kdo jde nakupovat) */
async function shopNote(d) {
  const tag = d.k === 'add' ? 'jx-shop-add' : 'jx-shop-go';
  let body = String(d.body || '');
  /* víc dávek přidaných věcí za sebou: ukázat je pohromadě, ne jen poslední */
  if (d.k === 'add') { try { const old = await self.registration.getNotifications({ tag }); if (old.length && old[0].body && old[0].title === d.title && !old[0].body.includes(body)) body = (body + '\n' + old[0].body).slice(0, 400); } catch (x) { /* nic */ } }
  await self.registration.showNotification(String(d.title || 'Nákup'), { body, icon: 'icons/icon-192.png', badge: 'icons/favicon-32.png', tag, renotify: true, data: { url: './?nakup' } });
}
/* rodina: upozornění pro konkrétního člena (po škole, učení s babičkou, písemka…) */
async function famNote(d) {
  const tag = 'jx-fam-' + (d.k === 'plan' && d.id ? d.id : d.k === 'task' && d.id ? String(d.id).split(':').slice(0, 2).join(':') : d.k || 'x');
  /* léky: z upozornění jde rovnou odškrtnout „Vzato“ (jen vlastní dávka, ne zpráva hlídači) */
  const med = (d.k === 'med' || d.k === 'info') && /^m[dp]:[a-z0-9]+:\d{8}:\d{4}(:n)?$/.test(String(d.id || ''));
  await self.registration.showNotification(String(d.title || 'Rodinný expres'), { body: String(d.body || ''), icon: 'icons/icon-192.png', badge: 'icons/favicon-32.png', tag, renotify: true, data: { url: d.u || './', id: med ? String(d.id).replace(/:n$/, '') : '' }, actions: med ? [{ action: 'vzato', title: 'Vzato ✓' }] : [] });
}
/* připomínka učení: server pošle prázdné upozornění, text složíme tady podle posledního stavu aplikace */
const DNY = n => (n === 1 ? 'den' : n >= 2 && n <= 4 ? 'dny' : 'dní');
self.addEventListener('push', e => {
  let d = null; try { d = e.data ? e.data.json() : null; } catch (x) { d = null; }
  if (d && d.t === 'shop') { e.waitUntil(shopNote(d)); return; }
  if (d && d.t === 'fam') { e.waitUntil(famNote(d)); return; }
  e.waitUntil((async () => {
    let st = {};
    try { const c = await caches.open('jx-keep-notify'), r = await c.match('state'); if (r) st = await r.json(); } catch (x) { /* nic */ }
    const h = new Date().getHours(), today = new Date().toLocaleDateString('sv-SE'), done = st.day === today && st.xp >= st.goal;
    const nm = st.voc || st.name, hi = nm ? nm + ', ' : '';   /* oslovení v 5. pádě: Babičko, … */
    const tips = { ma: 'třeba Učení na test z matiky', cz: 'třeba jedno téma z češtiny', cd: 'třeba jedno téma z češtiny', dj: 'třeba jedno téma z dějepisu', pr: 'třeba jedno téma z přírodopisu', vo: 'třeba jedno téma z Být v obraze', mo: 'třeba jednu kapitolu z Motorů', ho: 'třeba jednu lekci z Hodinek', dp: 'třeba jednu hru z Domácích prací', vy: 'třeba jedno téma z Výživy', de: 'třeba jednu lekci němčiny', en: 'třeba jednu lekci angličtiny' };
    let title, body;
    if (done) { title = 'Dnes máš splněno 🎉'; body = 'Denní cíl je hotový. Jestli chceš, můžeš si ještě něco zopakovat.'; }
    else if (st.day === today && st.xp > 0) { title = 'Ještě kousek 💪'; body = `${hi}dnes máš ${st.xp} z ${st.goal} XP. Ještě jedna lekce a cíl je splněný.`; }
    else if (h >= 19) {
      if (st.streak > 0) { title = 'Neztrať sérii 🔥'; body = `${hi}máš ${st.streak} ${DNY(st.streak)} v řadě. Jedna krátká lekce a série vydrží.`; }
      else { title = 'Ještě dnes to stihneš ✨'; body = `${hi}krátká lekce před spaním – a zítra už to bude série.`; }
    } else { title = 'Čas na učení 📚'; body = `${hi}stačí pár minut – ${tips[st.subj] || 'třeba jedna krátká lekce'}.`; }
    await self.registration.showNotification(title, { body, icon: 'icons/icon-192.png', tag: 'jx-remind', renotify: true, data: { url: './' } });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const nd = e.notification.data || {};
  const url = e.action === 'vzato' && nd.id ? './?leky&vzato=' + encodeURIComponent(nd.id) : nd.url || './';
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) if ('focus' in c) { if (url !== './') c.postMessage({ jx: 'open', url }); return c.focus(); }
    return self.clients.openWindow(new URL(url, self.registration.scope).href);
  })());
});
