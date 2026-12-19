// Kinetic Pro · funciona sin conexión. Versión d01332d4
// Solo borra sus propias cachés antiguas (kinetic-pro-*): en github.io comparte origen con tus otras apps.
var CACHE='kinetic-pro-a6662d04',FILES=["./", "index.html", "manifest.json", "css/app.css", "js/app.js", "data/ejercicios.js", "data/programas.js", "firebase-bundle.js", "firebase-config.js", "fonts/anton-latin-400-normal.woff2", "fonts/barlow-latin-400-normal.woff2", "fonts/barlow-latin-500-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "fonts/barlow-latin-700-normal.woff2", "fonts/oswald-latin-500-normal.woff2", "fonts/oswald-latin-600-normal.woff2", "fonts/oswald-latin-700-normal.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('kinetic-pro-')===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var u=new URL(e.request.url);if(u.origin!==location.origin)return;
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put('index.html',cp);});return r;}).catch(function(){return caches.match('index.html');}));return;}
  /* Código y datos: primero la red (para coger las versiones nuevas) y, sin conexión, la caché */
  if(/\/(js|data|css)\//.test(u.pathname)){e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp);});return r;}).catch(function(){return caches.match(e.request);}));return;}
  e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request);}));
});
