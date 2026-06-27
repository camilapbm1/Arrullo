/* ==========================================================================
   ARRULLO PWA - SERVICE WORKER (SW.JS)
   ========================================================================== */

const CACHE_NAME = 'arrullo-cache-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './imagenes/fondo.jpg',
  './imagenes/inicio.jpg',
  './imagenes/cuidados.jpg',
  './imagenes/dudas.jpg',
  './imagenes/hortencias.jpg',
  './imagenes/rosas.jpg',
  './imagenes/magnolia.jpg',
  'https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// Evento de Instalación - Almacenamiento en Caché de Recursos Críticos
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Service Worker: Precachando recursos...');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => self.skipWaiting())
  );
});

// Evento de Activación - Limpieza de Cachés Antiguas
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('Service Worker: Borrando caché antigua:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Evento Fetch - Estrategia Cache-First con Fallback de Red
// Especialmente útil para asegurar la velocidad y la capacidad offline del sitio.
self.addEventListener('fetch', event => {
  // Evitar interceptar llamadas a APIs dinámicas como FormSubmit o Spotify Embedded Player
  if (event.request.url.includes('formsubmit.co') || event.request.url.includes('spotify.com')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        // Retornar recurso en caché si existe
        if (cachedResponse) {
          return cachedResponse;
        }

        // Si no está en caché, buscar en la red
        return fetch(event.request).then(networkResponse => {
          // Verificar respuesta válida
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }

          // Clonar respuesta antes de guardar en caché
          const responseToCache = networkResponse.clone();
          
          // Guardar recurso en caché para futuras visitas
          if (event.request.url.startsWith('http')) { // Solo cachear solicitudes http/https
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, responseToCache);
            });
          }

          return networkResponse;
        }).catch(() => {
          // Si falla la red y no está en caché, podríamos devolver una página offline genérica
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
  );
});
