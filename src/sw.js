// 한 번 연 화면은 인터넷이 끊겨도 열린다. 늘 새 것을 먼저 받고, 받지 못할 때만 담아 둔 것을 쓴다.
const BOX = 'geumjieo-1', FIRST = ['./', 'plan/', 'meal/', 'day/', 'sign/', 'style.css', 'app.js', 'core.mjs', 'load.mjs', 'places.json', 'plan.json', 'latest.json', 'icon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(FIRST)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('geumjieo-') && k !== BOX).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), mine = u.href.startsWith(self.registration.scope), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if (e.request.method !== 'GET' || !(mine || font)) return;
  const saved = () => caches.match(e.request, { ignoreSearch: mine });
  if (font) { e.respondWith(saved().then(r => r || fetch(e.request).then(n => keep(e, n)))); return; }
  e.respondWith(fetch(e.request).then(n => keep(e, n), () => saved().then(r => r || (e.request.mode === 'navigate' ? Response.redirect(self.registration.scope) : Promise.reject(new TypeError('offline'))))));
});
const keep = (e, n) => { if (n.ok || n.type === 'opaque') { const c = n.clone(); e.waitUntil(caches.open(BOX).then(b => b.put(e.request, c))); } return n; };
