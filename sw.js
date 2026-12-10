var C='uk-v1';
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['./','./index.html','./style.css','./app.js','./songs.js'])}).catch(function(){}))});
self.addEventListener('fetch',function(e){
  if(e.request.url.indexOf('archive.org')>-1) return;
  e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request)}));
});
