// Argos Movil: permite instalarla como app (Android/Chrome) y abrirla aunque no haya red.
// Solo guarda la propia app (pagina, iconos); los datos de Argos nunca se guardan aqui: siempre se piden.
const CACHE = 'argos-movil-v1';
const APP = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', ev => { ev.waitUntil(caches.open(CACHE).then(c => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', ev => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || url.origin !== self.location.origin) return;       // Google: siempre a la red
  ev.respondWith(fetch(ev.request).then(r => {                                            // primero la red (version nueva)
    const copia = r.clone(); caches.open(CACHE).then(c => c.put(ev.request, copia)); return r;
  }).catch(() => caches.match(ev.request).then(r => r || caches.match('index.html'))));
});
