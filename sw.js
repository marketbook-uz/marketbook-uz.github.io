// Дастур қобиғини телефонда сақлаб қўяди, шунда тез очилади.
const CACHE = 'daftar-v43';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'newyear.js', 'savol.js', 'prime/reports.js', 'prime/yozuv.js', 'config.js', 'manifest.webmanifest', 'vendor/supabase-2.120.0.js', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Аввал интернетдан янгисини олади, бўлмаса сақланганини кўрсатади
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
