var C='uk-v5';
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.addAll(['./','./index.html','./style.css'])}).catch(function(){}))});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
  var u=e.request.url;
  if(u.indexOf('archive.org')>-1||u.indexOf('youtube')>-1||u.indexOf('googlevideo')>-1) return;
  var isData=/\.(js|json)(\?|$)/.test(u)||e.request.mode==='navigate'||/\.html(\?|$)/.test(u);
  if(isData){
    e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();caches.open(C).then(function(c){c.put(e.request,cp)});return r}).catch(function(){return caches.match(e.request)}));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request)}));
});
