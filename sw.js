var C='uk-v19';
var SHELL=['./','./index.html','./style.css','./app.js','./songs.js','./concerts.js','./extras.js','./manifest.json','./icon.png'];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.addAll(SHELL)}).catch(function(){}))});
self.addEventListener('activate',function(e){e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k.indexOf('uk-audio')!==0}).map(function(k){return caches.delete(k)}))})]))});
self.addEventListener('message',function(e){if(e.data==='skipWaiting'){self.skipWaiting()}if(e.data&&e.data.type==='notify'&&self.registration.showNotification){self.registration.showNotification(e.data.title||'ليالي أم كلثوم',{body:e.data.body||'','icon':'./icon.png',badge:'./icon.png',tag:'uk-daily',dir:'rtl',lang:'ar'})}});
self.addEventListener('notificationclick',function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){for(var i=0;i<cs.length;i++){if('focus' in cs[i])return cs[i].focus()}if(self.clients.openWindow)return self.clients.openWindow('./')}))});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var u=req.url;
  /* الصوت والفيديو والخطوط والتحليلات: تتساب للشبكة زي ما هي — أي تدخل هنا بيقطع التشغيل في الخلفية */
  if(/archive\.org|youtube|googlevideo|googleapis|gstatic|google-analytics|googletagmanager/.test(u))return;
  if(req.headers.get('range'))return;
  var isData=/\.(js|json|css)(\?|$)/.test(u)||req.mode==='navigate'||/\.html(\?|$)/.test(u);
  if(isData){
    e.respondWith(fetch(req).then(function(r){if(r&&r.ok){var cp=r.clone();caches.open(C).then(function(c){c.put(req,cp)})}return r}).catch(function(){return caches.match(req).then(function(r){return r||caches.match('./index.html')})}));
    return;
  }
  e.respondWith(caches.match(req).then(function(r){return r||fetch(req)}));
});
