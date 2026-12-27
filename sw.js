// Guarda solo los archivos de la app, nunca los datos. Con red usa siempre la última versión.
const CACHE = 'app-v15';
const ARCHIVOS = ['./', 'estilos.css', 'pc.css', 'fondo.svg', 'tema.js', 'app.js', 'figuras.js', 'posturas.js', 'cuerpo3d.js', 'cuerpo.bin', 'musculos.js', 'paisaje.js', 'ejercicios.js', 'crono.js', 'importar.js', 'datos.js', 'config.js', 'vendor/supabase.js', 'fuentes/archivo.woff2', 'manifest.webmanifest', 'iconos/logo-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('app-v') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch {
      return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? c.match('./') : Response.error());
    }
  })());
});
