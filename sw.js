const CACHE_NAME = 'redactor-wichi-v1';

// Lista exacta de archivos que se guardarán para funcionar sin internet
const ARCHIVOS_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/app.js',
  './assets/icons/W.png',
  './assets/icons/icon-512.png'
];

// 1. Instalación: guarda los archivos en el caché del dispositivo
self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ARCHIVOS_CACHE);
    })
  );
  self.skipWaiting();
});

// 2. Activación: limpia versiones viejas del caché si actualizas la app
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((nombresCache) => {
      return Promise.all(
        nombresCache.map((nombre) => {
          if (nombre !== CACHE_NAME) {
            return caches.delete(nombre);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. Intercepción de red: responde desde el caché cuando no hay señal
self.addEventListener('fetch', (evento) => {
  evento.respondWith(
    caches.match(evento.request).then((respuestaCache) => {
      return respuestaCache || fetch(evento.request);
    })
  );
});WW