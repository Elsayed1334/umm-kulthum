var C='uk-v3';
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['./','./index.html','./style.css','./app.js','./songs.js','./concerts.js'])}).catch(function(){}))});
self.addEventListener('fetch',function(e){
  var u=e.request.url;
  if(u.indexOf('archive.org')>-1||u.indexOf('youtube')>-1||u.indexOf('googlevideo')>-1) return;
  e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request)}));
});
