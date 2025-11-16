/*! coi-serviceworker v0.1.8 - Guido Zuidhof and contributors - MIT License - https://github.com/gzuidhof/coi-serviceworker */
if (typeof window === 'undefined') {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

  self.addEventListener('message', ev => {
    if (!ev.data) {
      return;
    } else if (ev.data.type === 'deregister') {
      self.registration
        .unregister()
        .then(() => {
          return self.clients.matchAll();
        })
        .then(clients => {
          clients.forEach(client => client.postMessage({ type: 'deregistered' }));
        });
    } else if (ev.data.type === 'skip-waiting') {
      self.skipWaiting();
    }
  });

  self.addEventListener('fetch', function(event) {
    if (event.request.cache === 'only-if-cached' && event.request.mode !== 'same-origin') {
      return;
    }

    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.status === 0) {
            return response;
          }

          const newHeaders = new Headers(response.headers);
          newHeaders.set('Cross-Origin-Embedder-Policy', 'require-corp');
          newHeaders.set('Cross-Origin-Opener-Policy', 'same-origin');

          return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: newHeaders
          });
        })
        .catch(e => console.error(e))
    );
  });
} else {
  (function() {
    try {
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker
          .register('/coi-serviceworker.js', {
            scope: './'
          })
          .then(
            registration => {
              console.log('COI service worker registered', registration.scope);
              registration.update();
              if (!window.crossOriginIsolated) {
                console.log('Cross-Origin Isolation status:', window.crossOriginIsolated, '- reloading page');
                window.location.reload();
              }
            },
            err => {
              console.error('COI service worker registration failed', err);
            }
          );
      }
    } catch (err) {
      console.error('COI service worker failed to register', err);
    }
  })();
}
