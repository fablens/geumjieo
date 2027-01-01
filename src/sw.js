// 한 번 연 화면은 인터넷이 끊겨도 열린다. 늘 새 것을 먼저 받고, 받지 못하거나 4초 넘게 멈춰 있을 때만 담아 둔 것을 쓴다.
const BOX = 'geumjieo-2', WAIT = 4000, FIRST = ['./', 'plan/', 'meal/', 'day/', 'sign/', 'vote/', 'style.css', 'app.js', 'core.mjs', 'load.mjs', 'places.json', 'plan.json', 'latest.json', 'icon.svg'];
const mine = u => u.startsWith(self.registration.scope), font = u => /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u);
const keep = async (q, r) => { if (r.ok) await (await caches.open(BOX)).put(q, r); };
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(FIRST)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('geumjieo-') && k !== BOX).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// 처음 연 화면은 이 파일보다 먼저 받아졌으므로, 화면이 알려 준 주소를 따로 담는다.
self.addEventListener('message', e => { if (Array.isArray(e.data)) e.waitUntil(Promise.all(e.data.filter(u => typeof u === 'string' && (mine(u) || font(u))).map(async u => { if (!await caches.match(u)) await keep(u, await fetch(u, font(u) ? { mode: 'cors', credentials: 'omit' } : {})); }).map(p => p.catch(() => {})))); });
self.addEventListener('fetch', e => {
  const q = e.request, u = q.url; if (q.method !== 'GET' || !(mine(u) || font(u))) return;
  const net = fetch(q).then(r => { e.waitUntil(keep(q, r.clone())); return r; });
  if (font(u)) { net.catch(() => {}); e.respondWith(caches.match(q).then(r => r || net)); return; }
  const saved = () => caches.match(q).then(r => r || caches.match(q, { ignoreSearch: true })), late = new Promise(ok => setTimeout(ok, WAIT)).then(saved).then(r => r || net);
  late.catch(() => {});
  e.respondWith(Promise.race([net, late]).catch(async err => await saved() || (q.mode === 'navigate' ? Response.redirect(self.registration.scope) : Promise.reject(err))));
});
