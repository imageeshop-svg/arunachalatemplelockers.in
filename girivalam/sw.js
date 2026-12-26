/* Girivalam guide: keeps the page working without internet.
   After changing any file in this folder, raise the number in CACHE. */
var CACHE = 'girivalam-2';
var FILES = ['./', 'manifest.webmanifest', 'basemap.js', 'leaflet.js', 'leaflet.css', 'icon-192.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(FILES.map(function(f){ return new Request(f, {cache:'reload'}); }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k.indexOf('girivalam-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
// Saved files first, so the page opens at once on a crowded network. OpenStreetMap pictures are left to the browser.
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(e.request, {ignoreSearch:true}).then(function(hit){ return hit || fetch(e.request); });
  }));
});
