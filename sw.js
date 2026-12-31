// İnternet varsa güncel sürümü, yoksa kayıtlı sürümü açar. Videolara dokunmaz.
const ON = 'cuk-telefon-', AD = ON + '1';
const DOSYALAR = ['./', 'index.html', 'manifest.webmanifest', 'mediabunny.mjs', 'ikon-180.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(ON) && k !== AD) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(AD), eski = await c.match(e.request, { ignoreSearch: true });
    const ag = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!eski) return ag;
    ag.catch(() => {});
    return Promise.race([ag, new Promise(ok => setTimeout(ok, 2500, eski))]).then(r => r.ok ? r : eski, () => eski);
  })());
});
