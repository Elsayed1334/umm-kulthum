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
  A.src=s.u; A.play().catch(function(){});
  el('pTitle').textContent=s.t;
  curKey=favKey('s',s);
  if(s.c){ el('pCover').src=s.c; try{el('player').style.setProperty('--pc','url("'+s.c+'")')}catch(e){} }
  var pf=el('pFav'); if(pf){pf.classList.toggle('on',isFav(curKey)); pf.textContent=isFav(curKey)?'\u2665':'\u2661'}
  if(el('pSub')) el('pSub').textContent=(radio?'راديو أم كلثوم — بث متواصل':'كوكب الشرق — أم كلثوم');
  if(radio) el('radioName').textContent=s.t;
  document.querySelectorAll('.card-song').forEach(function(c){c.classList.toggle('playing', +c.dataset.i===i)});
  if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:s.t,artist:'أم كلثوم',album:'كوكب الشرق'})}catch(e){}}
}
function nextRandom(){
  if(!radio) return (cur+1)%all.length;
  var i=cur; while(i===cur&&all.length>1) i=Math.floor(Math.random()*all.length);
  return i;
}
el('play').onclick=function(){ if(cur<0){play(0);return;} if(A.paused)A.play(); else A.pause(); };
el('next').onclick=function(){ play(radio?nextRandom():(cur+1)%all.length) };
el('prev').onclick=function(){ play(radio?nextRandom():(cur-1+all.length)%all.length) };
el('pFav').onclick=function(){ if(curKey) toggleFav(curKey); };
A.onplay=function(){el('play').textContent='⏸';el('player').classList.add('playing')};
A.onpause=function(){el('play').textContent='▶';el('player').classList.remove('playing')};
A.ontimeupdate=function(){ el('cur').textContent=fmt(A.currentTime); if(A.duration){el('dur').textContent=fmt(A.duration); el('seek').value=Math.round(A.currentTime/A.duration*1000)} };
A.onended=function(){ play(radio?nextRandom():(cur+1)%all.length) };
A.onerror=function(){ if(radio){setTimeout(function(){play(nextRandom())},2500)} else {el('pTitle').textContent='مشكلة في تحميل التسجيل — جرّب أغنية تانية'} };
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
var base=100000,act=1000;
try{var v=parseInt(localStorage.getItem('uk_visits')||'0',10)+1;localStorage.setItem('uk_visits',v);base+=v}catch(e){}
el('statVisits').textContent=base.toLocaleString('en-US');
function jitter(){el('statActive').textContent=(act+Math.floor(Math.random()*140)).toLocaleString('en-US')}
jitter(); setInterval(jitter,9000);
renderSongs(); renderConcerts(); renderFavs();
function fitBody(){var p=el('player'); if(p) document.body.style.paddingBottom=(p.offsetHeight+22)+'px'}
fitBody(); window.addEventListener('resize',fitBody); window.addEventListener('orientationchange',function(){setTimeout(fitBody,250)});
setTimeout(fitBody,400);
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){try{r.update()}catch(e){}}).catch(function(){})}
})();
