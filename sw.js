// Service Worker para la aplicación de Órdenes de Trabajo
const CACHE_NAME = 'ordenes-trabajo-v1.0.0';
const urlsToCache = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
];

// Instalar Service Worker
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching files');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('Service Worker: Installation complete');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Installation failed', error);
      })
  );
});

// Activar Service Worker
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Service Worker: Activation complete');
      return self.clients.claim();
    })
  );
});

// Interceptar requests
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Si encuentra el archivo en cache, lo devuelve
        if (response) {
          return response;
        }
        
        // Si no está en cache, hace la request
        return fetch(event.request)
          .then((response) => {
            // No cachear responses que no son válidas
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Clonar la response para cachearla
            const responseToCache = response.clone();
            
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });
            
            return response;
          })
          .catch(() => {
            // Si falla la request y es una página, mostrar página offline
            if (event.request.destination === 'document') {
              return caches.match('./index.html');
            }
          });
      })
  );
});

// Background Sync para sincronizar datos cuando se recupera la conexión
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync', event.tag);
  
  if (event.tag === 'background-sync') {
    event.waitUntil(
      syncData()
    );
  }
});

// Push notifications (para futuras implementaciones)
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'Nueva notificación',
    icon: './icons/icon-192x192.png',
    badge: './icons/icon-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '2'
    },
    actions: [
      {
        action: 'explore',
        title: 'Ver trabajo',
        icon: './icons/icon-96x96.png'
      },
      {
        action: 'close',
        title: 'Cerrar',
        icon: './icons/icon-96x96.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('Órdenes de Trabajo', options)
  );
});

// Manejar clicks en notificaciones
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification click received');
  
  event.notification.close();
  
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('./index.html')
    );
  }
});

// Función para sincronizar datos
async function syncData() {
  try {
    // Obtener datos pendientes de sincronizar desde IndexedDB
    const pendingData = await getPendingData();
    
    if (pendingData.length > 0) {
      // Aquí se implementaría la sincronización con el servidor
      console.log('Service Worker: Syncing data', pendingData);
      
      // Marcar datos como sincronizados
      await markDataAsSynced(pendingData);
    }
  } catch (error) {
    console.error('Service Worker: Sync failed', error);
  }
}

// Obtener datos pendientes de sincronizar
async function getPendingData() {
  // Implementación simplificada - en una app real esto consultaría IndexedDB
  return [];
}

// Marcar datos como sincronizados
async function markDataAsSynced(data) {
  // Implementación simplificada
  console.log('Service Worker: Data marked as synced');
}

// Manejar mensajes del cliente
self.addEventListener('message', (event) => {
  console.log('Service Worker: Message received', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
});

// Funciones auxiliares para el cache
function isValidResponse(response) {
  return response && 
         response.status === 200 && 
         response.type === 'basic' &&
         !response.headers.get('Content-Type').includes('text/html');
}

// Limpiar cache old
function cleanupOldCaches() {
  caches.keys().then((cacheNames) => {
    return Promise.all(
      cacheNames.map((cacheName) => {
        if (cacheName !== CACHE_NAME && cacheName.startsWith('ordenes-trabajo-')) {
          return caches.delete(cacheName);
        }
      })
    );
  });
}

// Ejecutar limpieza cada cierto tiempo
setInterval(cleanupOldCaches, 24 * 60 * 60 * 1000); // 24 horas

// Manejar errores
self.addEventListener('error', (event) => {
  console.error('Service Worker: Error occurred', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
  console.error('Service Worker: Unhandled promise rejection', event.reason);
});