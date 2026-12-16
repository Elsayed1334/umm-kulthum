(function(){
var A=document.getElementById('audio');
var all=FAMOUS.concat(OTHERS).map(function(s){return s});
var cur=-1, radio=false;
var FAV={};
try{FAV=JSON.parse(localStorage.getItem('uk_favs')||'{}')||{}}catch(e){FAV={}}
function favKey(kind,s){return kind+':'+s.t}
function isFav(k){return !!FAV[k]}
function saveFav(){try{localStorage.setItem('uk_favs',JSON.stringify(FAV))}catch(e){}}
function toggleFav(k,node){
  if(FAV[k]) delete FAV[k]; else FAV[k]=1;
  saveFav();
  document.querySelectorAll('.heart[data-k="'+k.replace(/"/g,'')+'"]').forEach(function(h){h.classList.toggle('on',isFav(k));h.textContent=isFav(k)?'\u2665':'\u2661'});
  try{var vb=el('pVisBg'); if(s.c&&vb) vb.src=s.c}catch(e){}
  var pf=el('pFav'); if(pf&&curKey===k){pf.classList.toggle('on',isFav(k));pf.textContent=isFav(k)?'\u2665':'\u2661'}
  renderFavs();
}
var curKey='';
function el(i){return document.getElementById(i)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(t){t=Math.max(0,Math.floor(t||0));var m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s}
function hm(t){var h=Math.floor(t/3600),m=Math.round((t%3600)/60);return h?(h+' س '+m+' د'):(m+' د')}
function renderSongs(){
  var f=el('famous'),o=el('others'); f.innerHTML=''; o.innerHTML='';
  el('cFamous').textContent='('+FAMOUS.length+')'; el('cOthers').textContent='('+OTHERS.length+')';
  FAMOUS.forEach(function(s){f.appendChild(songCard(s,all.indexOf(s)))});
  OTHERS.forEach(function(s){o.appendChild(songCard(s,all.indexOf(s)))});
}
function songCard(s,i){
  var d=document.createElement('div'); d.className='card-song'; d.dataset.i=i;
  var k=favKey('s',s);
  d.innerHTML='<span class="heart'+(isFav(k)?' on':'')+'" data-k="'+esc(k)+'">'+(isFav(k)?'\u2665':'\u2661')+'</span><img class="cs-img" loading="lazy" src="'+(s.c||'img/cover7.jpg')+'" alt=""><div class="cs-t">'+esc(s.t)+'</div><div class="cs-d">'+(s.d?hm(s.d):'')+(s.br?' · '+s.br+'k':'')+'</div>';
  d.onclick=function(){radio=false;setRadioUI();play(i)};
  d.querySelector('.heart').onclick=function(ev){ev.stopPropagation();toggleFav(k)};
  return d;
}
function renderConcerts(){
  var g=el('concerts'); g.innerHTML=''; el('cConc').textContent='('+CONCERTS.length+')';
  CONCERTS.forEach(function(c){
    var d=document.createElement('div'); d.className='card-song';
    var k=favKey('c',c);
    d.innerHTML='<span class="heart'+(isFav(k)?' on':'')+'" data-k="'+esc(k)+'">'+(isFav(k)?'\u2665':'\u2661')+'</span><div class="cs-ic">🎬</div><div class="cs-t">'+esc(c.t)+'</div><div class="cs-d">'+esc(c.sub||'')+(c.d?' · '+hm(c.d):'')+(c.h?' · '+c.h+'p':'')+'</div>';
    d.onclick=function(){openConcert(c)};
    d.querySelector('.heart').onclick=function(ev){ev.stopPropagation();toggleFav(k)};
    g.appendChild(d);
  });
}
function renderFavs(){
  var g=el('favs'); if(!g) return;
  g.innerHTML='';
  var n=0;
  FAMOUS.concat(OTHERS).forEach(function(s){
    var k=favKey('s',s); if(!isFav(k)) return; n++;
    var i=all.indexOf(s);
    var d=document.createElement('div'); d.className='card-song'; d.dataset.i=i;
    d.innerHTML='<span class="heart on" data-k="'+esc(k)+'">\u2665</span><img class="cs-img" loading="lazy" src="'+(s.c||'img/cover7.jpg')+'" alt=""><div class="cs-t">'+esc(s.t)+'</div><div class="cs-d">'+(s.d?hm(s.d):'')+(s.br?' · '+s.br+'k':'')+'</div>';
    d.onclick=function(){radio=false;setRadioUI();play(i)};
    d.querySelector('.heart').onclick=function(ev){ev.stopPropagation();toggleFav(k)};
    g.appendChild(d);
  });
  CONCERTS.forEach(function(c){
    var k=favKey('c',c); if(!isFav(k)) return; n++;
    var d=document.createElement('div'); d.className='card-song';
    d.innerHTML='<span class="heart on" data-k="'+esc(k)+'">\u2665</span><div class="cs-ic">🎬</div><div class="cs-t">'+esc(c.t)+'</div><div class="cs-d">'+esc(c.sub||'')+(c.d?' · '+hm(c.d):'')+(c.h?' · '+c.h+'p':'')+'</div>';
    d.onclick=function(){openConcert(c)};
    d.querySelector('.heart').onclick=function(ev){ev.stopPropagation();toggleFav(k)};
    g.appendChild(d);
  });
  if(el('cFav')) el('cFav').textContent=n?'('+n+')':'';
  if(el('cFavTop')) el('cFavTop').textContent=n?'('+n+')':'';
  if(el('favEmpty')) el('favEmpty').style.display=n?'none':'block';
  document.querySelectorAll('#favs .card-song').forEach(function(c){c.classList.toggle('playing',+c.dataset.i===cur)});
}
function openConcert(c){
  el('vTitle').textContent=c.t; el('vSub').textContent=c.sub||'';
  var h=el('vHolder'); h.innerHTML='';
  if(c.yt){
    var f=document.createElement('iframe');
    f.src='https://www.youtube.com/embed/'+c.yt+'?autoplay=1&rel=0';
    f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; f.setAttribute('allowfullscreen','');
    h.appendChild(f);
  }else{
    var v=document.createElement('video'); v.src=c.u; v.controls=true; v.autoplay=true; v.playsInline=true; h.appendChild(v);
  }
  el('overlay').classList.add('show');
  A.pause();
}
el('vClose').onclick=function(){el('overlay').classList.remove('show'); el('vHolder').innerHTML=''};
function play(i){
  if(i<0||i>=all.length) return;
  cur=i; var s=all[i];
  wantPlay=true;
  /* مش بنوصّل الصوت بالـWebAudio: الربط بـcreateMediaElementSource بيوقف الصوت
     لما شاشة الأندرويد تقفل. المؤثرات بقت على المحاكي (نفس الشكل). */
  A.preload='auto'; A.setAttribute('playsinline',''); A.setAttribute('webkit-playsinline','');
  A.src=s.u; mode='sim'; A.play().catch(function(){});
  el('pTitle').textContent=s.t;
  curKey=favKey('s',s);
  if(s.c){ el('pCover').src=s.c; try{el('player').style.setProperty('--pc','url("'+s.c+'")')}catch(e){} }
  var pf=el('pFav'); if(pf){pf.classList.toggle('on',isFav(curKey)); pf.textContent=isFav(curKey)?'\u2665':'\u2661'}
  if(el('pSub')) el('pSub').textContent=(radio?'راديو أم كلثوم — بث متواصل':'كوكب الشرق — أم كلثوم');
  if(radio) el('radioName').textContent=s.t;
  document.querySelectorAll('.card-song').forEach(function(c){c.classList.toggle('playing', +c.dataset.i===i)});
  setMediaSession(s.t, s.c||'img/cover1.jpg');
  if(window.Android&&window.Android.bgStart){try{window.Android.bgStart(s.t,(s.c||'img/cover1.jpg').replace('img/',''))}catch(e){}}
}
function nextRandom(){
  if(!radio) return (cur+1)%all.length;
  var i=cur; while(i===cur&&all.length>1) i=Math.floor(Math.random()*all.length);
  return i;
}
/* ---------- شاشة القفل + الخلفية ---------- */
function setMediaSession(title, cover){
  if(!('mediaSession' in navigator)) return;
  try{
    navigator.mediaSession.metadata=new MediaMetadata({
      title:title, artist:'أم كلثوم', album:'كوكب الشرق',
      artwork:[{src:cover,sizes:'512x512',type:'image/jpeg'},{src:cover,sizes:'256x256',type:'image/jpeg'}]
    });
  }catch(e){}
  try{
    navigator.mediaSession.setActionHandler('play',function(){A.play().catch(function(){})});
    navigator.mediaSession.setActionHandler('pause',function(){wantPlay=false;A.pause()});
    navigator.mediaSession.setActionHandler('previoustrack',function(){el('prev').click()});
    navigator.mediaSession.setActionHandler('nexttrack',function(){el('next').click()});
    navigator.mediaSession.setActionHandler('seekbackward',function(d){var s=(d&&d.seekOffset)||15;A.currentTime=Math.max(0,A.currentTime-s)});
    navigator.mediaSession.setActionHandler('seekforward',function(d){var s=(d&&d.seekOffset)||15;A.currentTime=Math.min(A.duration||1e9,A.currentTime+s)});
    navigator.mediaSession.setActionHandler('seekto',function(d){if(d&&d.seekTime!=null){try{if(A.fastSeek&&d.fastSeek)A.fastSeek(d.seekTime);else A.currentTime=d.seekTime}catch(e){A.currentTime=d.seekTime}}updatePositionState()});
    navigator.mediaSession.setActionHandler('stop',function(){wantPlay=false;A.pause();A.currentTime=0});
  }catch(e){}
}
function setPlaybackState(st){ try{ if('mediaSession' in navigator) navigator.mediaSession.playbackState=st; }catch(e){} }
A.addEventListener('loadedmetadata',updatePositionState);
A.addEventListener('durationchange',updatePositionState);
A.addEventListener('ratechange',updatePositionState);
function updatePositionState(){
  try{
    if('mediaSession' in navigator && navigator.mediaSession.setPositionState && isFinite(A.duration) && A.duration>0){
      navigator.mediaSession.setPositionState({duration:A.duration,position:Math.min(A.currentTime,A.duration),playbackRate:A.playbackRate||1});
    }
  }catch(e){}
}
/* ---------- ضمان استمرار الصوت في الخلفية ---------- */
function ensurePlay(tag){
  try{
    if(!wantPlay||!A.src) return;
    if(!A.paused||A.ended) return;
    A.play().catch(function(){});
    window.__ukLastResume=tag||'';
  }catch(e){}
}
document.addEventListener('visibilitychange',function(){
  /* مفيش Wake Lock خالص: الشاشة تقفل عادي والصوت يكمل. */
  if(document.visibilityState==='visible') ensurePlay('visible');
});
window.addEventListener('pageshow',function(){ensurePlay('pageshow')});
window.addEventListener('focus',function(){ensurePlay('focus')});
window.addEventListener('online',function(){ensurePlay('online')});
/* لو النظام وقف التشغيل من نفسه (مش المستخدم) بنحاول نرجّعه ٣ مرات */
var guardN=0;
A.addEventListener('play',function(){guardN=0});
A.addEventListener('pause',function(){
  if(!wantPlay||A.ended) return;
  if(guardN>=3) return;
  guardN++;
  setTimeout(function(){ if(wantPlay&&A.paused&&!A.ended) ensurePlay('guard'+guardN); },700*guardN);
});
A.addEventListener('stalled',function(){ setTimeout(function(){ensurePlay('stalled')},1500) });
document.addEventListener('freeze',function(){/* بعض المتصفحات بتبعت freeze — مش بنعمل حاجة، الصوت بيكمل */});

el('play').onclick=function(){ if(cur<0){play(0);return;} if(A.paused)A.play(); else A.pause(); };
el('next').onclick=function(){ play(radio?nextRandom():(cur+1)%all.length) };
el('prev').onclick=function(){ play(radio?nextRandom():(cur-1+all.length)%all.length) };
el('pFav').onclick=function(){ if(curKey) toggleFav(curKey); };
var wantPlay=false;
A.onplay=function(){wantPlay=true;el('play').textContent='⏸';el('player').classList.add('playing');setPlaybackState('playing');if(window.Android&&window.Android.bgStart&&cur>=0){var s=all[cur];try{window.Android.bgStart(s.t,(s.c||'img/cover1.jpg').replace('img/',''))}catch(e){}}};
A.onpause=function(){if(!A.ended&&document.visibilityState==='hidden'){/* وقفة من النظام مش من المستخدم: بنسيب النية زي ما هي */}else{wantPlay=false}el('play').textContent='▶';el('player').classList.remove('playing');setPlaybackState('paused');if(window.Android&&window.Android.bgStop){try{window.Android.bgStop()}catch(e){}}};
A.ontimeupdate=function(){ el('cur').textContent=fmt(A.currentTime); if(A.duration){el('dur').textContent=fmt(A.duration); el('seek').value=Math.round(A.currentTime/A.duration*1000)} updatePositionState(); };
A.onended=function(){ play(radio?nextRandom():(cur+1)%all.length) };
var errN=0;
A.onerror=function(){
  if(A.getAttribute('crossorigin')){A.removeAttribute('crossorigin')}
  if(wantPlay&&errN<2&&A.src){
    errN++;
    var u=A.currentSrc||A.src;
    setTimeout(function(){ try{A.src=u;A.load();A.play().catch(function(){})}catch(e){} },1200*errN);
    return;
  }
  if(radio){setTimeout(function(){play(nextRandom())},2500)} else {el('pTitle').textContent='مشكلة في تحميل التسجيل — جرّب أغنية تانية'}
};
A.addEventListener('playing',function(){errN=0});
el('seek').oninput=function(){ if(A.duration) A.currentTime=A.duration*(this.value/1000) };
function setRadioUI(){
  var b=el('radioBtn'); b.classList.toggle('on',radio);
  b.textContent=radio?'⏸ إيقاف الراديو':'🔴 راديو أم كلثوم';
  el('radioBanner').hidden=!radio;
  if(el('pSub')) el('pSub').textContent=(radio?'راديو أم كلثوم — بث متواصل':'كوكب الشرق — أم كلثوم');
}
el('radioBtn').onclick=function(){
  radio=!radio; setRadioUI();
  if(radio){ el('radioName').textContent='…'; play(nextRandom()); }
};
el('q').oninput=function(){
  var q=this.value.trim();
  document.querySelectorAll('#view-songs .card-song').forEach(function(c){
    var s=all[+c.dataset.i]; c.style.display=(!q||s.t.indexOf(q)>-1)?'':'none';
  });
};
document.querySelectorAll('.tab').forEach(function(t){
  t.onclick=function(){
    document.querySelectorAll('.tab').forEach(function(x){x.classList.remove('active')});
    t.classList.add('active');
    document.querySelectorAll('.view').forEach(function(v){v.classList.remove('active')});
    el('view-'+t.dataset.v).classList.add('active');
    if(t.dataset.v==='favs') renderFavs();
    window.scrollTo({top:0,behavior:'smooth'});
  };
});
el('shareBtn').onclick=function(){
  var u=location.href, b=this;
  if(navigator.share){navigator.share({title:'ليالي أم كلثوم',url:u}).catch(function(){})}
  else{navigator.clipboard.writeText(u);b.textContent='اتنسخ اللينك ✓';setTimeout(function(){b.textContent='مشاركة التطبيق'},1800)}
};
document.querySelectorAll('.cp').forEach(function(b){b.onclick=function(){navigator.clipboard.writeText(b.dataset.v);b.textContent='تم ✓';setTimeout(function(){b.textContent='نسخ'},1500)}});

/* ---------- محلل الطيف (Web Audio API) ---------- */
var cv=el('spec'), cc=cv?cv.getContext('2d'):null;
var actx=null,anl=null,fdata=null,node=null,mode='real',zeroRuns=0,crossRetry=false;
var BARS=48, lv=new Array(BARS).fill(0), tgt=new Array(BARS).fill(0);
var graphFailed=false;
function initGraph(){
  if(actx) return true;
  if(graphFailed) return false;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC||!cv){mode='sim';window.__ukerr='noAC='+!!AC+',noCv='+!!cv;return false}
    actx=new AC();
    node=actx.createMediaElementSource(A);
    anl=actx.createAnalyser(); anl.fftSize=256; anl.smoothingTimeConstant=.75;
    node.connect(anl); anl.connect(actx.destination);
    fdata=new Uint8Array(anl.frequencyBinCount);
    return true;
  }catch(e){graphFailed=true;mode='sim';window.__ukerr=e.name+': '+e.message;return false}
}
function grad(){
  var g=cc.createLinearGradient(0,cv.clientHeight,0,0);
  g.addColorStop(0,'#6f3a12');g.addColorStop(.2,'#8f4f1c');g.addColorStop(.4,'#b06f28');
  g.addColorStop(.58,'#cf9a3f');g.addColorStop(.74,'#e2b969');g.addColorStop(.88,'#efd69b');
  g.addColorStop(1,'#f8ecc6');
  return g;
}
function fitCanvas(){
  if(!cv) return;
  var dpr=Math.min(window.devicePixelRatio||1,2);
  var w=cv.clientWidth||300,h=cv.clientHeight||58;
  cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr);
  cc.setTransform(dpr,0,0,dpr,0,0);
}
function sampleReal(){
  anl.getByteFrequencyData(fdata);
  var n=fdata.length,max=0;
  for(var i=0;i<n;i++) if(fdata[i]>max) max=fdata[i];
  if(max===0) zeroRuns++; else zeroRuns=0;
  for(var b=0;b<BARS;b++){
    var lo=Math.floor(Math.pow(b/BARS,1.9)*n), hi=Math.max(lo+1,Math.floor(Math.pow((b+1)/BARS,1.9)*n));
    var v=0; for(var k=lo;k<hi&&k<n;k++) if(fdata[k]>v) v=fdata[k];
    var val=Math.pow(v/255,.7)*(.45+.95*b/BARS);
    tgt[b]=Math.max(.04,Math.min(.97,val));
  }
}
function sampleSim(t){
  for(var b=0;b<BARS;b++){
    var base=.5+.5*Math.sin(t/260+b*.55)+.35*Math.sin(t/97+b*1.7);
    tgt[b]=Math.max(0,Math.min(1,base*.6+Math.random()*.35));
  }
}
function drawIdle(){
  if(!cc) return; var w=cv.clientWidth,h=cv.clientHeight;
  cc.clearRect(0,0,w,h);
  var g=grad(),bw=w/BARS;
  cc.globalAlpha=.22;
  for(var b=0;b<BARS;b++){cc.fillStyle=g;cc.fillRect(b*bw+bw*.18,h-3,bw*.64,3)}
  cc.globalAlpha=1;
}
function loop(ts){
  if(!cc) return;
  if(!cv.__fit){fitCanvas();cv.__fit=true}
  var w=cv.clientWidth,h=cv.clientHeight;
  cc.clearRect(0,0,w,h);
  var playing=!A.paused, used=false;
  if(playing){
    if(anl&&actx&&actx.state==='running'){
      sampleReal();
      if(zeroRuns<45) used=true;
    }
    if(!used) sampleSim(ts||0);
    mode=used?'real':'sim';
  } else {
    for(var z=0;z<BARS;z++) tgt[z]=0;
  }
  var g=grad(),bw=w/BARS;
  for(var b=0;b<BARS;b++){
    lv[b]+=(tgt[b]-lv[b])*(tgt[b]>lv[b]?.55:.14);
    var bh=Math.min(h-2,Math.max(2,lv[b]*(h-4)*1.35));
    cc.fillStyle=g;
    cc.globalAlpha=playing?.98:.5;
    cc.fillRect(b*bw+bw*.18,h-bh,bw*.64,bh);
  }
  cc.globalAlpha=1;
  requestAnimationFrame(loop);
}
window.__ukdbg=function(){var mx=0; if(fdata) for(var i=0;i<fdata.length;i++) if(fdata[i]>mx) mx=fdata[i]; return {mode:mode,actx:actx?actx.state:null,maxBin:mx,bars:lv.map(function(v){return +v.toFixed(2)}).slice(0,12)};};
function fitBody(){var p=el('player'); if(p) document.body.style.paddingBottom=(p.offsetHeight+22)+'px'}
fitBody();
window.addEventListener('resize',function(){if(cv)cv.__fit=false;fitBody()});
window.addEventListener('orientationchange',function(){setTimeout(function(){if(cv)cv.__fit=false;fitBody()},250)});
setTimeout(fitBody,400);
renderSongs(); renderConcerts(); renderFavs();
if(cc){drawIdle();requestAnimationFrame(loop)}
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){try{r.update()}catch(e){}}).catch(function(){})}
})();
