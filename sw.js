// Kinetic Pro · funciona sin conexión y abre al instante.
// V se calcula con herramientas/version.py a partir del contenido de los archivos: hay que ejecutarlo antes de subir cambios.
// Solo borra sus propias cachés antiguas (kinetic-pro-*, kinetic-ia-*): en github.io comparte origen con tus otras apps.
var V='ccf555fe',CACHE='kinetic-pro-'+V,IA='kinetic-ia-0.10.35';
var FILES=['./','index.html','manifest.json','firebase-bundle.js','firebase-config.js','css/app.css','css/pantallas.css','css/portada.css','css/v3.css','css/v4.css','js/app.js','js/camara.js','js/captura.js','js/coach.js','js/combo3d.js','js/combos.js','js/contador.js','js/cuerpo.js','js/entrenador.js','js/escena3d.js','js/figura.js','js/fisica.js','js/foco.js','js/lector.js','js/mapa.js','js/motor.js','js/motor3d.js','js/pantalla.js','js/pose3d.js','js/ra.js','js/retos.js','js/serie3d.js','js/sync.js','js/visor3d.js','js/vistas.js','js/web.js','data/cuerpo.js','data/ejercicios.js','data/evoluciones.js','data/movimientos.js','data/patrones.js','data/programas.js','fonts/anton-latin-400-normal.woff2','fonts/barlow-latin-400-normal.woff2','fonts/barlow-latin-500-normal.woff2','fonts/barlow-latin-600-normal.woff2','fonts/barlow-latin-700-normal.woff2','fonts/oswald-latin-500-normal.woff2','fonts/oswald-latin-600-normal.woff2','fonts/oswald-latin-700-normal.woff2','icons/apple-touch-icon.png','icons/atajo-camara.png','icons/atajo-hoy.png','icons/atajo-mapa.png','icons/atajo-rapido.png','icons/icon-192.png','icons/icon-512.png','atleta/cuerpo.bin'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(FILES.map(function(f){return fetch(new Request(f,{cache:'reload'})).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return c.put(f,r);});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return (k.indexOf('kinetic-pro-')===0&&k!==CACHE)||(k.indexOf('kinetic-ia-')===0&&k!==IA);}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var u=new URL(e.request.url);if(u.origin!==location.origin)return;
  /* Entrenador con cámara: pesa unos 10 MB, se guarda la primera vez que se usa */
  if(/\/ia\/[^/]+$/.test(u.pathname)){e.respondWith(caches.open(IA).then(function(c){return c.match(e.request.url).then(function(r){return r||fetch(e.request).then(function(n){if(n.ok)c.put(e.request.url,n.clone());return n;});});}));return;}
  /* Lo demás sale de la copia de esta versión, completa y coherente. Las novedades llegan con el siguiente sw.js */
  e.respondWith(caches.open(CACHE).then(function(c){return c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true}).then(function(r){return r||fetch(e.request);});}));
});
