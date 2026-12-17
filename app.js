(function(){
'use strict';
/* ================= أدوات ================= */
var A=document.getElementById('audio');
var SONGS=(window.FAMOUS||[]).concat(window.OTHERS||[]);
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(t){t=Math.max(0,Math.floor(t||0));var m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s}
function hm(t){var h=Math.floor(t/3600),m=Math.round((t%3600)/60);return h?(h+' س '+m+' د'):(m+' د')}
function norm(x){return String(x||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim()}
function ls(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function ss(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function toast(msg){var t=$('toast');if(!t)return;t.textContent=msg;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('show')},2200)}
function openSheet(id){var s=$(id);if(s)s.classList.add('show')}
function closeSheet(id){var s=$(id);if(s)s.classList.remove('show')}
document.querySelectorAll('[data-close]').forEach(function(b){b.onclick=function(){closeSheet(b.dataset.close)}});
document.querySelectorAll('.sheet').forEach(function(s){s.addEventListener('click',function(e){if(e.target===s)s.classList.remove('show')})});

/* ================= الحالة ================= */
var FAV=ls('uk_favs',{})||{};
var PLAYS=ls('uk_plays',{})||{};
var LISTEN=ls('uk_listen',0)||0;
var PLS=ls('uk_pls',[])||[];
var cur=-1,curKey='',wantPlay=false,radio=false,queue=null,qIdx=0;
var SLEEP={min:0,at:0,timer:null,armed:false};
var OFFSET=ls('uk_lyr_off',0)||0;

/* فهرس البحث */
SONGS.forEach(function(s){
  s._t=s.a||s.t;
  s._q=norm([s.t,s.a,s.w,s.m,s.ma,s.q,s.g,s.y].join(' '));
});

/* ================= الكروت ================= */
function favKey(s){return 's:'+s.t}
function isFav(k){return !!FAV[k]}
function saveFav(){ss('uk_favs',FAV)}
function toggleFav(k){
  if(FAV[k]) delete FAV[k]; else FAV[k]=1;
  saveFav();
  document.querySelectorAll('.heart[data-k="'+cssq(k)+'"]').forEach(function(h){h.classList.toggle('on',isFav(k));h.textContent=isFav(k)?'\u2665':'\u2661'});
  var pf=$('pFav'); if(pf&&curKey===k){pf.classList.toggle('on',isFav(k));pf.textContent=isFav(k)?'\u2665':'\u2661'}
  renderFavs(); updateStats();
}
function cssq(k){return String(k).replace(/"/g,'\\"')}
function playsOf(s){return PLAYS[favKey(s)]||0}

function card(s,idx){
  var d=document.createElement('div'); d.className='card-song'; d.dataset.i=idx;
  var k=favKey(s), n=playsOf(s);
  d.innerHTML='<span class="heart'+(isFav(k)?' on':'')+'" data-k="'+esc(k)+'">'+(isFav(k)?'\u2665':'\u2661')+'</span>'+
    '<span class="cs-x" title="خيارات">⋯</span>'+
    '<img class="cs-img" loading="lazy" src="'+(s.c||'img/cover7.jpg')+'" alt="">'+
    '<div class="cs-t">'+esc(s._t)+'</div>'+
    '<div class="cs-d">'+(s.y?'<span class="cs-y">'+s.y+'</span> · ':'')+(s.d?hm(s.d):'')+(s.br?' · '+s.br+'k':'')+(n?' · ▶ '+n:'')+'</div>';
  d.onclick=function(e){ if(e.target.classList.contains('heart')||e.target.classList.contains('cs-x'))return; radio=false; setRadioUI(); queue=null; play(idx); };
  d.querySelector('.heart').onclick=function(ev){ev.stopPropagation();toggleFav(k)};
  d.querySelector('.cs-x').onclick=function(ev){ev.stopPropagation();openMenu(s,idx)};
  return d;
}
function renderSongs(){
  var f=$('famous'),o=$('others'); if(!f||!o)return;
  f.innerHTML=''; o.innerHTML='';
  $('cFamous').textContent='('+(window.FAMOUS||[]).length+')';
  $('cOthers').textContent='('+(window.OTHERS||[]).length+')';
  (window.FAMOUS||[]).forEach(function(s){f.appendChild(card(s,SONGS.indexOf(s)))});
  (window.OTHERS||[]).forEach(function(s){o.appendChild(card(s,SONGS.indexOf(s)))});
}
function renderFavs(){
  var g=$('favs'); if(!g)return;
  g.innerHTML=''; var n=0;
  SONGS.forEach(function(s){
    var k=favKey(s); if(!isFav(k))return; n++;
    g.appendChild(card(s,SONGS.indexOf(s)));
  });
  (window.CONCERTS||[]).forEach(function(c){
    var k='c:'+c.t; if(!isFav(k))return; n++;
    var d=document.createElement('div'); d.className='card-song';
    d.innerHTML='<span class="heart on" data-k="'+esc(k)+'">\u2665</span><div class="cs-ic">🎬</div><div class="cs-t">'+esc(c.t)+'</div><div class="cs-d">'+esc(c.sub||'')+(c.d?' · '+hm(c.d):'')+(c.h?' · '+c.h+'p':'')+'</div>';
    d.onclick=function(e){if(e.target.classList.contains('heart'))return;openConcert(c)};
    d.querySelector('.heart').onclick=function(ev){ev.stopPropagation();toggleFav(k)};
    g.appendChild(d);
  });
  if($('cFav'))$('cFav').textContent=n?'('+n+')':'';
  if($('cFavTop'))$('cFavTop').textContent=n?'('+n+')':'';
  if($('favEmpty'))$('favEmpty').style.display=n?'none':'block';
  renderPls();
}
/* ================= قوائم التشغيل ================= */
function savePls(){ss('uk_pls',PLS)}
function renderPls(){
  var w=$('plsList'); if(!w)return;
  w.innerHTML='';
  if(!PLS.length){w.innerHTML='<div class="empty">مفيش قوائم لسه.</div>';return}
  PLS.forEach(function(p,i){
    var d=document.createElement('div'); d.className='pl';
    d.innerHTML='<div><div class="pl-n">'+esc(p.n)+'</div><div class="pl-c">'+p.k.length+' أغنية</div></div><div><button class="p-mini" data-del="'+i+'">حذف</button></div>';
    d.onclick=function(e){
      if(e.target.dataset.del!=null){PLS.splice(+e.target.dataset.del,1);savePls();renderPls();toast('اتحذفت القائمة');return}
      var idxs=p.k.map(function(t){return SONGS.findIndex(function(s){return s.t===t})}).filter(function(x){return x>=0});
      if(!idxs.length){toast('القائمة فاضية');return}
      queue=idxs; qIdx=0; radio=false; setRadioUI(); play(idxs[0]); toast('بنشغّل «'+p.n+'»');
    };
    w.appendChild(d);
  });
}
if($('plNew'))$('plNew').onclick=function(){
  var name=prompt('اسم القائمة الجديدة:');
  if(!name)return; PLS.push({n:name.trim(),k:[]}); savePls(); renderPls(); toast('اتعملت');
};
/* ================= الإحصائيات ================= */
function updateStats(){
  var w=$('statsCard'); if(!w)return;
  var total=0,mx='',mxn=0;
  Object.keys(PLAYS).forEach(function(k){total+=PLAYS[k]; if(PLAYS[k]>mxn){mxn=PLAYS[k];mx=k.replace(/^s:/,'')}});
  w.innerHTML='<div class="stat-grid"><div><b>'+total+'</b><span>مرة تشغيل</span></div>'+
    '<div><b>'+Math.round(LISTEN/60)+'</b><span>دقيقة استماع</span></div>'+
    '<div><b>'+Object.keys(FAV).length+'</b><span>في المفضلة</span></div>'+
    '<div><b>'+PLS.length+'</b><span>قوائم تشغيل</span></div></div>'+
    (mx?'<div class="hint" style="margin-top:8px">أكتر أغنية سمعتها: <b style="color:var(--gold)">'+esc(mx)+'</b> ('+mxn+' مرة)</div>':'');
}
/* ================= المشغل ================= */
function setRadioUI(){
  var b=$('radioBtn'); if(!b)return;
  b.classList.toggle('on',radio);
  b.textContent=radio?'⏸ إيقاف الراديو':'🔴 راديو أم كلثوم';
  if($('radioBanner'))$('radioBanner').hidden=!radio;
  if($('pSub')&&cur>=0&&!radio)showSub(SONGS[cur]);
}
function showSub(s){
  var parts=[];
  if(s.w)parts.push('كلمات: '+s.w);
  if(s.m)parts.push('ألحان: '+s.m);
  if(s.ma)parts.push('مقام: '+s.ma);
  $('pSub').textContent=radio?'راديو أم كلثوم — بث متواصل':(parts.length?parts.join(' · '):'كوكب الشرق — أم كلثوم');
}
function play(i,noReset){
  if(i<0||i>=SONGS.length)return;
  cur=i; var s=SONGS[i]; curKey=favKey(s); wantPlay=true;
  if(!noReset)errN=0;
  A.preload='auto'; setSrc(s);
  $('pTitle').textContent=s._t;
  showSub(s);
  if(s.c){$('pCover').src=s.c;try{$('player').style.setProperty('--pc','url("'+s.c+'")')}catch(e){}; if($('pVisBg'))$('pVisBg').src=s.c}
  var pf=$('pFav'); if(pf){pf.classList.toggle('on',isFav(curKey));pf.textContent=isFav(curKey)?'\u2665':'\u2661'}
  if(radio&&$('radioName'))$('radioName').textContent=s._t;
  document.querySelectorAll('.card-song').forEach(function(c){c.classList.toggle('playing',+c.dataset.i===i)});
  setMediaSession(s);
  PLAYS[curKey]=(PLAYS[curKey]||0)+1; ss('uk_plays',PLAYS);
  try{history.replaceState(null,'','#s='+encodeURIComponent(s.t))}catch(e){}
  savePos(s,0);
}
function nextIdx(){
  if(queue){qIdx=(qIdx+1)%queue.length;return queue[qIdx]}
  if(radio){var i=cur;while(i===cur&&SONGS.length>1)i=Math.floor(Math.random()*SONGS.length);return i}
  return (cur+1)%SONGS.length;
}
function prevIdx(){
  if(queue){qIdx=(qIdx-1+queue.length)%queue.length;return queue[qIdx]}
  if(radio){var i=cur;while(i===cur&&SONGS.length>1)i=Math.floor(Math.random()*SONGS.length);return i}
  return (cur-1+SONGS.length)%SONGS.length;
}
/* ---- شاشة القفل ---- */
function setMediaSession(s){
  if(!('mediaSession' in navigator))return;
  try{
    navigator.mediaSession.metadata=new MediaMetadata({
      title:s._t, artist:'أم كلثوم', album:s.y?('كوكب الشرق — '+s.y):'كوكب الشرق',
      artwork:[{src:s.c||'img/cover1.jpg',sizes:'512x512',type:'image/jpeg'},{src:s.c||'img/cover1.jpg',sizes:'256x256',type:'image/jpeg'}]
    });
  }catch(e){}
  try{
    var ms=navigator.mediaSession;
    ms.setActionHandler('play',function(){wantPlay=true;A.play().catch(function(){})});
    ms.setActionHandler('pause',function(){wantPlay=false;A.pause()});
    ms.setActionHandler('previoustrack',function(){play(prevIdx())});
    ms.setActionHandler('nexttrack',function(){play(nextIdx())});
    ms.setActionHandler('seekbackward',function(d){var x=(d&&d.seekOffset)||15;A.currentTime=Math.max(0,A.currentTime-x)});
    ms.setActionHandler('seekforward',function(d){var x=(d&&d.seekOffset)||15;A.currentTime=Math.min(A.duration||1e9,A.currentTime+x)});
    ms.setActionHandler('seekto',function(d){if(d&&d.seekTime!=null){try{if(A.fastSeek&&d.fastSeek)A.fastSeek(d.seekTime);else A.currentTime=d.seekTime}catch(e){A.currentTime=d.seekTime}}updatePosState()});
    ms.setActionHandler('stop',function(){wantPlay=false;A.pause();A.currentTime=0});
  }catch(e){}
}
function setPbState(st){try{if('mediaSession' in navigator)navigator.mediaSession.playbackState=st}catch(e){}}
function updatePosState(){
  try{
    if('mediaSession' in navigator&&navigator.mediaSession.setPositionState&&isFinite(A.duration)&&A.duration>0){
      navigator.mediaSession.setPositionState({duration:A.duration,position:Math.min(A.currentTime,A.duration),playbackRate:A.playbackRate||1});
    }
  }catch(e){}
}
function ensurePlay(tag){try{if(!wantPlay||!A.src)return;if(!A.paused||A.ended)return;A.play().catch(function(){})}catch(e){}}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')ensurePlay('visible')});
window.addEventListener('pageshow',function(){ensurePlay('pageshow')});
window.addEventListener('focus',function(){ensurePlay('focus')});
window.addEventListener('online',function(){ensurePlay('online')});
var guardN=0,errN=0;
A.addEventListener('play',function(){guardN=0});
A.addEventListener('pause',function(){
  if(!wantPlay||A.ended||guardN>=3)return;
  guardN++; setTimeout(function(){if(wantPlay&&A.paused&&!A.ended)ensurePlay('guard'+guardN)},700*guardN);
});
A.addEventListener('stalled',function(){setTimeout(function(){ensurePlay('stalled')},1500)});
A.addEventListener('playing',function(){errN=0});
A.onerror=function(){
  if(wantPlay&&errN<2&&A.src){errN++;var u=A.currentSrc||A.src;setTimeout(function(){try{A.src=u;A.load();A.play().catch(function(){})}catch(e){}},1200*errN);return}
  if(radio)setTimeout(function(){play(nextIdx())},2500); else $('pTitle').textContent='مشكلة في تحميل التسجيل — جرّب أغنية تانية';
};
A.onplay=function(){wantPlay=true;$('play').textContent='⏸';$('player').classList.add('playing');setPbState('playing')};
A.onpause=function(){if(!(document.visibilityState==='hidden'&&wantPlay))wantPlay=false;$('play').textContent='▶';$('player').classList.remove('playing');setPbState('paused')};
A.ontimeupdate=function(){
  $('cur').textContent=fmt(A.currentTime);
  if(A.duration){$('dur').textContent=fmt(A.duration);$('seek').value=Math.round(A.currentTime/A.duration*1000)}
  updatePosState(); highlightLyric(); savePos(SONGS[cur],A.currentTime); tickListen();
};
A.onended=function(){
  if(SLEEP.armed&&SLEEP.min==='end'){stopSleep('خلصت الأغنية — وقف التشغيل');return}
  play(nextIdx());
};
$('play').onclick=function(){if(cur<0){play(0);return}if(A.paused){wantPlay=true;A.play().catch(function(){})}else{wantPlay=false;A.pause()}};
$('next').onclick=function(){play(nextIdx())};
$('prev').onclick=function(){play(prevIdx())};
$('pFav').onclick=function(){if(curKey)toggleFav(curKey)};
$('seek').oninput=function(){if(A.duration)A.currentTime=A.duration*(this.value/1000)};

/* ---- موضع التشغيل ---- */
var lastSave=0;
function savePos(s,t){ if(!s)return; var now=Date.now(); if(now-lastSave<4000)return; lastSave=now; ss('uk_pos',{t:s.t,u:s.u,c:s.c,pos:Math.floor(t||0),at:now}); }
var listenT=0;
function tickListen(){ listenT+=1; if(listenT>=5){LISTEN+=5;ss('uk_listen',LISTEN);listenT=0} }
function resumeCard(){
  var p=ls('uk_pos',null); if(!p||!p.t||!p.pos||p.pos<60)return;
  if(Date.now()-p.at>1000*60*60*24*14)return;
  var host=$('resumeCard'); if(!host)return;
  host.hidden=false;
  $('resumeTitle').textContent='كنت واقف في «'+p.t+'» عند '+fmt(p.pos);
  $('resumeBtn').onclick=function(){var i=SONGS.findIndex(function(s){return s.t===p.t});if(i<0){toast('الأغنية مش موجودة');return}play(i);setTimeout(function(){try{A.currentTime=p.pos}catch(e){}},1200);host.hidden=true};
  $('resumeClose').onclick=function(){host.hidden=true};
}

/* ---- توقيت النوم ---- */
function armSleep(min){
  clearTimeout(SLEEP.timer); SLEEP.armed=true; SLEEP.min=min;
  if(min==='end'){SLEEP.at=0;$('sleepCd').hidden=false;$('sleepCd').textContent='· نوم في آخر الأغنية';closeSheet('sleepSheet');toast('هيقف في آخر الأغنية');return}
  SLEEP.at=Date.now()+min*60000;
  SLEEP.timer=setTimeout(function(){stopSleep('وقت النوم — وقف التشغيل')},min*60000);
  $('sleepCd').hidden=false; $('sleepCd').textContent='· نوم بعد '+min+' د';
  closeSheet('sleepSheet'); toast('هيقف بعد '+min+' دقيقة');
}
function stopSleep(msg){
  wantPlay=false; A.pause(); SLEEP.armed=false; clearTimeout(SLEEP.timer); SLEEP.at=0;
  $('sleepCd').hidden=true; if(msg)toast(msg);
}
document.querySelectorAll('.sopt').forEach(function(b){b.onclick=function(){
  var m=b.dataset.min; if(m==='0'){stopSleep('اتلغى التوقيت');closeSheet('sleepSheet');return}
  armSleep(m==='end'?'end':+m);
}});
setInterval(function(){
  if(!SLEEP.armed||!SLEEP.at)return;
  var left=Math.round((SLEEP.at-Date.now())/60000);
  $('sleepCd').textContent='· نوم بعد '+Math.max(0,left)+' د';
  if(left<=0)stopSleep('وقت النوم — وقف التشغيل');
},20000);
$('pSleep').onclick=function(){openSheet('sleepSheet')};

/* ---- مشاركة ---- */
var SITE='https://omkalthoum.itqan-ifrs.com/';
function shareSong(s){
  var url=SITE+'#s='+encodeURIComponent(s.t);
  var txt=s._t+' — أم كلثوم'+(s.y?' ('+s.y+')':'');
  if(navigator.share){navigator.share({title:'ليالي أم كلثوم',text:txt,url:url}).catch(function(){})}
  else{navigator.clipboard.writeText(url).then(function(){toast('اتنسخ اللينك')}).catch(function(){toast(url)})}
}
$('pShare').onclick=function(){if(cur>=0)shareSong(SONGS[cur]);else toast('اختار أغنية الأول')};
/* ================= الكلمات والمعلومات ================= */
var lyrOpen=false,lyrSong=null;
function lyrEntry(s){var L=window.LYRICS||{};return L[s.t]||L[s.a]||null}
function buildTimings(s,n){
  var total=(s.d||A.duration||0); if(!total||!n)return null;
  var w=[],sum=0,i;
  for(i=0;i<n;i++){w[i]=Math.max(6,(s._lines&&s._lines[i]?s._lines[i].length:20));sum+=w[i]}
  var t=[],acc=0;
  for(i=0;i<n;i++){t[i]=Math.round(acc/sum*total);acc+=w[i]}
  return t;
}
function openLyrics(s){
  if(!s)return;
  lyrSong=s; lyrOpen=true;
  $('lyrTitle').textContent=s._t;
  $('lyrSub').textContent=s.y?('سنة التسجيل: '+s.y):'';
  var rows=[];
  if(s.w)rows.push(['كلمات',s.w]);
  if(s.m)rows.push(['ألحان',s.m]);
  if(s.ma)rows.push(['المقام',s.ma]);
  if(s.q)rows.push(['القالب',s.q]);
  if(s.g)rows.push(['النوع',s.g]);
  if(s.y)rows.push(['السنة',String(s.y)]);
  $('lyrCredits').innerHTML=rows.map(function(r){return '<div class="k">'+esc(r[0])+'</div><div class="v">'+esc(r[1])+'</div>'}).join('')||'<div class="k">بيانات</div><div class="v">مش متاحة للأغنية دي</div>';
  var e=lyrEntry(s),box=$('lyrLines'),note=$('lyrNote');
  box.innerHTML='';
  if(e&&e.lines&&e.lines.length){
    s._lines=e.lines;
    s._tms=e.tms||buildTimings(s,e.lines.length);
    note.hidden=!!e.pd; if(e.pd){note.hidden=false;note.textContent='نص الكلمات لشعر قديم ملك عام'+(e.src?(' — '+e.src):'')+'. التزامن تقديري، وتقدر تظبطه.'}
    box.innerHTML=e.lines.map(function(l,i){return '<div class="lyr-line" data-i="'+i+'">'+esc(l)+'</div>'}).join('');
    box.querySelectorAll('.lyr-line').forEach(function(el){
      el.onclick=function(){var t=s._tms[+el.dataset.i];if(t!=null&&isFinite(t)){A.currentTime=Math.max(0,t-OFFSET)}}
    });
    $('lyrCtrls').hidden=false;
    $('lyrKaraBtn').hidden=false;
    $('lyrKaraBtn').onclick=function(){closeSheet('lyrSheet');openKara(s)};
    highlightLyric();
  }else{
    note.hidden=false;
    note.textContent='نص الكلمات مش معروض هنا (حقوق الملكية) — بس المؤلف والملحن والمقام والسنة موثّقين فوق.';
    $('lyrCtrls').hidden=true; $('lyrKaraBtn').hidden=true;
  }
  openSheet('lyrSheet');
}
function highlightLyric(){
  if(!lyrOpen||!lyrSong||!lyrSong._tms)return;
  var t=A.currentTime+OFFSET,idx=-1;
  for(var i=0;i<lyrSong._tms.length;i++){if(t>=lyrSong._tms[i])idx=i;else break}
  var box=$('lyrLines'); if(!box)return;
  var els=box.querySelectorAll('.lyr-line');
  for(var j=0;j<els.length;j++){
    var on=j===idx; els[j].classList.toggle('on',on);
    if(on&&!els[j]._sc){els[j]._sc=true;try{els[j].scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}}
    if(!on)els[j]._sc=false;
  }
}
$('pLyrics').onclick=function(){if(cur>=0)openLyrics(SONGS[cur]);else toast('اختار أغنية الأول')};
$('lyrMinus').onclick=function(){OFFSET-=2;ss('uk_lyr_off',OFFSET);toast('التزامن: '+OFFSET+' ث');highlightLyric()};
$('lyrPlus').onclick=function(){OFFSET+=2;ss('uk_lyr_off',OFFSET);toast('التزامن: '+OFFSET+' ث');highlightLyric()};

/* ================= قائمة الخيارات ================= */
function openMenu(s,idx){
  $('menuTitle').textContent=s._t;
  $('menuSub').textContent=[s.y,s.w,s.m].filter(Boolean).join(' · ');
  var k=favKey(s),L=$('menuList'); L.innerHTML='';
  function add(txt,fn){var b=document.createElement('button');b.className='mi';b.textContent=txt;b.onclick=function(){closeSheet('menuSheet');fn()};L.appendChild(b)}
  add('▶ تشغيل',function(){radio=false;setRadioUI();play(idx)});
  add(isFav(k)?'♡ شيل من المفضلة':'♥ أضف للمفضلة',function(){toggleFav(k);toast(isFav(k)?'اتضافت':'اتشالت')});
  add('＋ أضف لقائمة تشغيل',function(){
    if(!PLS.length){var n=prompt('اسم القائمة:','قائمتي');if(!n)return;PLS.push({n:n,k:[]});savePls();}
    var names=PLS.map(function(p,i){return (i+1)+') '+p.n}).join('\n');
    var pick=prompt('نضيفها لأني قائمة؟ اكتب الرقم:\n'+names,'1');
    var i=parseInt(pick,10)-1;
    if(i>=0&&i<PLS.length){if(PLS[i].k.indexOf(s.t)<0)PLS[i].k.push(s.t);savePls();renderPls();toast('اتضافت لـ'+PLS[i].n)}
  });
  add('↗ مشاركة الأغنية',function(){shareSong(s)});
  add('📜 الكلمات والمعلومات',function(){openLyrics(s)});
  add(OFF[s.u]?'✓ محمّلة للأوفلاين — امسحها':'⤓ حمّلها للأوفلاين',function(){if(OFF[s.u])delOff(s.u);else dlSong(s)});
  if(lyrEntry(s))add('🎤 كاريوكي',function(){openKara(s)});
  openSheet('menuSheet');
}
/* ================= البحث والفلاتر ================= */
var CHIPS=[
  {k:'all',t:'الكل'},
  {k:'قصيدة',t:'قصائد'},{k:'طقطوقة',t:'طقطوقات'},{k:'مونولوج',t:'مونولوج'},
  {k:'وطني',t:'وطني'},{k:'ديني',t:'ديني'},{k:'عاطفي',t:'عاطفي'},
  {k:'1950',t:'الخمسينات'},{k:'1960',t:'الستينات'},{k:'1970',t:'السبعينات'}
];
var activeChips={};
function renderChips(){
  var w=$('chips'); if(!w)return; w.innerHTML='';
  CHIPS.forEach(function(c){
    var b=document.createElement('button');
    b.className='chip'+(c.k==='all'&&!Object.keys(activeChips).length?' on':'');
    if(c.k!=='all'&&activeChips[c.k])b.classList.add('on');
    b.textContent=c.t;
    b.onclick=function(){
      if(c.k==='all'){activeChips={}}
      else{ if(activeChips[c.k])delete activeChips[c.k]; else activeChips[c.k]=1 }
      renderChips(); applyFilters();
    };
    w.appendChild(b);
  });
}
function matchChips(s){
  var ks=Object.keys(activeChips); if(!ks.length)return true;
  for(var i=0;i<ks.length;i++){
    var k=ks[i];
    if(/^\d{4}$/.test(k)){ if(Math.floor((s.y||0)/10)*10!==+k) return false; }
    else if((s.q||'')!==k && (s.g||'')!==k) return false;
  }
  return true;
}
function applyFilters(){
  var q=norm($('q').value||'');
  var any=q||Object.keys(activeChips).length;
  var res=SONGS.filter(function(s){return (!q||s._q.indexOf(q)>-1)&&matchChips(s)});
  $('resSec').hidden=!any;
  $('resEmpty').hidden=res.length>0;
  $('cRes').textContent=any?('('+res.length+')'):'';
  var g=$('resGrid'); g.innerHTML='';
  res.slice(0,120).forEach(function(s){g.appendChild(card(s,SONGS.indexOf(s)))});
  document.querySelectorAll('#view-songs > .sec:not(#resSec)').forEach(function(sec){sec.style.display=any?'none':''});
}
if($('q'))$('q').oninput=applyFilters;
/* ================= الحفلات ================= */
function openConcert(c){
  $('cpTitle').textContent=c.t;
  $('cpSub').textContent=c.sub||'';
  var yr=(c.sub||'').match(/\d{4}/);
  if(!yr){var m=SONGS.filter(function(s){return norm(s.t)===norm(c.t)||norm(s.a||'')===norm(c.t)}).filter(function(s){return s.y})[0];if(m)yr=[String(m.y)]}
  var body=$('cpBody'); body.innerHTML='';
  var meta='<div class="cp-meta">'+
    '<div class="cp-m"><b>'+(yr?yr[0]:'—')+'</b><span>السنة</span></div>'+
    '<div class="cp-m"><b>'+(c.sub&&!yr?esc(c.sub):(c.sub||'—'))+'</b><span>المكان</span></div>'+
    '<div class="cp-m"><b>'+(c.d?hm(c.d):'—')+'</b><span>المدة</span></div>'+
    '<div class="cp-m"><b>'+(c.h?c.h+'p':'—')+'</b><span>الجودة</span></div></div>';
  body.innerHTML=meta;
  var b=document.createElement('button'); b.className='btn wide'; b.textContent='▶ اتفرج على الحفلة';
  b.onclick=function(){closeSheet('cpage');playConcert(c)};
  body.appendChild(b);
  if(yr){
    var rel=SONGS.filter(function(s){return s.y===+yr[0]});
    if(rel.length){
      var h=document.createElement('div'); h.className='sec';
      h.innerHTML='<h2>أغاني من نفس السنة ('+yr[0]+')</h2><div class="grid" id="cpSongs"></div>';
      body.appendChild(h);
      rel.slice(0,12).forEach(function(s){h.querySelector('#cpSongs').appendChild(card(s,SONGS.indexOf(s)))});
    }
  }
  openSheet('cpage');
}
function playConcert(c){
  $('vTitle').textContent=c.t; $('vSub').textContent=c.sub||'';
  var h=$('vHolder'); h.innerHTML='';
  if(c.yt){var f=document.createElement('iframe');f.src='https://www.youtube.com/embed/'+c.yt+'?autoplay=1&rel=0';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.setAttribute('allowfullscreen','');h.appendChild(f)}
  else{var v=document.createElement('video');v.src=c.u;v.controls=true;v.autoplay=true;v.playsInline=true;h.appendChild(v)}
  $('overlay').classList.add('show'); wantPlay=false; A.pause();
}
if($('vClose'))$('vClose').onclick=function(){$('overlay').classList.remove('show');$('vHolder').innerHTML=''};
function renderConcerts(){
  var g=$('concerts'); if(!g)return; g.innerHTML='';
  $('cConc').textContent='('+(window.CONCERTS||[]).length+')';
  (window.CONCERTS||[]).forEach(function(c){
    var d=document.createElement('div'); d.className='card-song'; var k='c:'+c.t;
    d.innerHTML='<span class="heart'+(isFav(k)?' on':'')+'" data-k="'+esc(k)+'">'+(isFav(k)?'\u2665':'\u2661')+'</span><div class="cs-ic">🎬</div><div class="cs-t">'+esc(c.t)+'</div><div class="cs-d">'+esc(c.sub||'')+(c.d?' · '+hm(c.d):'')+(c.h?' · '+c.h+'p':'')+'</div>';
    d.onclick=function(e){if(e.target.classList.contains('heart'))return;openConcert(c)};
    d.querySelector('.heart').onclick=function(ev){ev.stopPropagation();toggleFav(k)};
    g.appendChild(d);
  });
}
/* ================= السيرة ================= */
function renderBio(){
  var w=$('bioBody'); if(!w||!window.BIO)return;
  var b=window.BIO,html='<div class="sec"><h2>سيرة كوكب الشرق</h2><div class="bio-intro">'+esc(b.intro)+'</div>';
  html+='<div class="tl">'+b.timeline.map(function(x){return '<div class="tl-i"><div class="tl-y">'+esc(x.y)+'</div><div>'+esc(x.t)+'</div></div>'}).join('')+'</div></div>';
  b.sections.forEach(function(sec){
    html+='<div class="bio-sec"><h3>'+esc(sec.h)+'</h3>'+sec.p.map(function(p){return '<p>'+esc(p)+'</p>'}).join('')+'</div>';
  });
  html+='<p class="src-note">المصدر: مقالة «أم كلثوم» و«قائمة أعمال أم كلثوم» على ويكيبيديا العربية.</p>';
  w.innerHTML=html;
}
/* ================= الأفلام ================= */
function renderFilms(){
  var g=$('filmsGrid'); if(!g||!window.FILMS)return; g.innerHTML='';
  window.FILMS.forEach(function(f){
    var d=document.createElement('div'); d.className='card-song';
    d.innerHTML='<div class="cs-ic">🎬</div><div class="cs-t">'+esc(f.t)+'</div><div class="cs-d">'+esc(f.y)+' · '+f.songs.length+' أغنية</div>';
    d.onclick=function(){
      $('filmSongsSec').hidden=false;
      $('filmSongsTitle').textContent='أغاني فيلم «'+f.t+'» ('+f.y+')';
      var h=$('filmSongs'); h.innerHTML='';
      f.songs.forEach(function(s){
        var i=SONGS.findIndex(function(x){return norm(x.t)===norm(s.t)});
        var e=document.createElement('div'); e.className='card-song';
        e.innerHTML='<div class="cs-t">'+esc(s.t)+'</div><div class="cs-d">'+esc(s.w||'')+' · '+esc(s.m||'')+(s.ma?' · '+esc(s.ma):'')+(i>=0?' · متاحة في التطبيق':'')+'</div>';
        if(i>=0)e.onclick=function(){radio=false;setRadioUI();play(i)};
        h.appendChild(e);
      });
      if(f.d){var p=document.createElement('p');p.className='hint';p.textContent=f.d;h.parentNode.insertBefore(p,h)}
      $('filmSongsSec').scrollIntoView({behavior:'smooth',block:'start'});
    };
    g.appendChild(d);
  });
}
/* ================= تبويبات وإعدادات ================= */
document.querySelectorAll('.tab').forEach(function(t){
  t.onclick=function(){
    document.querySelectorAll('.tab').forEach(function(x){x.classList.remove('active')});
    t.classList.add('active');
    document.querySelectorAll('.view').forEach(function(v){v.classList.remove('active')});
    var v=$('view-'+t.dataset.v); if(v)v.classList.add('active');
    if(t.dataset.v==='favs'){renderFavs();updateStats()}
    window.scrollTo({top:0,behavior:'smooth'});
  };
});
if($('radioBtn'))$('radioBtn').onclick=function(){radio=!radio;setRadioUI();if(radio){queue=null;$('radioName').textContent='…';play(Math.floor(Math.random()*SONGS.length))}};
if($('btnSet'))$('btnSet').onclick=function(){$('verLine').textContent='app v23 · sw v18 · '+SONGS.length+' أغنية · '+(window.CONCERTS||[]).length+' حفلة';openSheet('setSheet')};
if($('resetAll'))$('resetAll').onclick=function(){
  if(!confirm('هتمسح المفضلة والقوائم والعدادات وموضع التشغيل. متأكد؟'))return;
  ['uk_favs','uk_plays','uk_listen','uk_pls','uk_pos'].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});
  FAV={};PLAYS={};LISTEN=0;PLS=[];renderFavs();renderSongs();updateStats();toast('اتمسحت');
};

/* ================= أوفلاين + جودة تلقائية ================= */
var OFF=ls('uk_off',{})||{};
function netSlow(){
  var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  if(!c)return false;
  if(c.saveData)return true;
  return /(^|-)(slow-)?2g$|^3g$/.test(c.effectiveType||'');
}
function variant(s){
  if(!netSlow())return s;
  var cands=SONGS.filter(function(x){return norm(x.t)===norm(s.t)&&x.u!==s.u&&x.br&&s.br&&x.br<s.br});
  return cands.length?cands[0]:s;
}
function setSrc(s){
  var use=variant(s);
  if(OFF[use.u]&&window.caches){
    caches.open('uk-audio-v1').then(function(c){return c.match(use.u)}).then(function(r){return r?r.blob():null}).then(function(b){
      if(b){A.src=URL.createObjectURL(b)}else{A.src=use.u}
      A.play().catch(function(){});
    }).catch(function(){A.src=use.u;A.play().catch(function(){})});
  }else{A.src=use.u;A.play().catch(function(){})}
}
function dlSong(s){
  if(!window.caches){toast('المتصفح مش بيدعم التحميل');return}
  toast('بنحمّل «'+s._t+'»…');
  fetch(s.u,{mode:'cors'}).then(function(r){
    if(!r.ok)throw new Error('HTTP '+r.status);
    var cp=r.clone();
    return r.blob().then(function(b){return {b:b,cp:cp}});
  }).then(function(o){
    return caches.open('uk-audio-v1').then(function(c){return c.put(s.u,o.cp).then(function(){
      OFF[s.u]={t:s._t,size:o.b.size};ss('uk_off',OFF);renderOff();toast('اتحمّلت — تشتغل من غير نت');
    })});
  }).catch(function(e){toast('مش عارف أحمّلها: '+e.message)});
}
function delOff(url){
  caches.open('uk-audio-v1').then(function(c){return c.delete(url)}).then(function(){delete OFF[url];ss('uk_off',OFF);renderOff();toast('اتمسحت')});
}
function renderOff(){
  var w=$('offList'); if(!w)return;
  var ks=Object.keys(OFF);
  var tot=ks.reduce(function(a,k){return a+(OFF[k].size||0)},0);
  if($('offSize'))$('offSize').textContent=ks.length?(ks.length+' أغنية · '+(tot/1048576).toFixed(1)+' ميجا'):'مفيش حاجة محمّلة';
  w.innerHTML='';
  ks.forEach(function(k){
    var d=document.createElement('div'); d.className='set-row';
    d.innerHTML='<div><b>'+esc(OFF[k].t)+'</b><div class="set-h">'+((OFF[k].size||0)/1048576).toFixed(1)+' ميجا</div></div><button class="btn danger">مسح</button>';
    d.querySelector('button').onclick=function(){delOff(k)};
    w.appendChild(d);
  });
}
function renderNet(){
  var c=navigator.connection||{};
  if($('netState'))$('netState').textContent=(c.effectiveType||'—')+(c.saveData?' · توفير بيانات':'');
}
/* ================= كاريوكي ================= */
var karaSong=null;
function openKara(s){
  var e=lyrEntry(s); if(!e||!e.lines){toast('الكلمات ملك العام مش متاحة للأغنية دي');return}
  karaSong=s; s._lines=e.lines; s._tms=s._tms||buildTimings(s,e.lines.length);
  $('karaTitle').textContent=s._t; $('karaSrc').textContent=e.src||'';
  $('karaBox').innerHTML=e.lines.map(function(l,i){return '<div class="kara-line" data-i="'+i+'">'+esc(l)+'</div>'}).join('');
  $('kara').classList.add('show'); karaTick();
}
function karaTick(){
  if(!karaSong||!$('kara').classList.contains('show'))return;
  var t=A.currentTime+OFFSET,idx=-1,i;
  for(i=0;i<karaSong._tms.length;i++){if(t>=karaSong._tms[i])idx=i;else break}
  var els=$('karaBox').querySelectorAll('.kara-line');
  for(i=0;i<els.length;i++){els[i].classList.toggle('on',i===idx)}
  if(idx>=0&&els[idx]&&!els[idx]._s){els[idx]._s=true;try{els[idx].scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}}
  if(idx>0&&els[idx-1])els[idx-1]._s=false;
}
setInterval(karaTick,700);

if($('karaClose'))$('karaClose').onclick=function(){$('kara').classList.remove('show')};
if($('karaPlay'))$('karaPlay').onclick=function(){if(A.paused){wantPlay=true;A.play().catch(function(){})}else{wantPlay=false;A.pause()}};
if($('karaNext'))$('karaNext').onclick=function(){
  if(!karaSong||!karaSong._tms)return;
  var t=A.currentTime+OFFSET,idx=-1,i;
  for(i=0;i<karaSong._tms.length;i++){if(t>=karaSong._tms[i])idx=i;else break}
  var n=Math.min(karaSong._tms.length-1,idx+1);
  A.currentTime=Math.max(0,karaSong._tms[n]-OFFSET); karaTick();
};
if($('karaPrev'))$('karaPrev').onclick=function(){
  if(!karaSong||!karaSong._tms)return;
  var t=A.currentTime+OFFSET,idx=0,i;
  for(i=0;i<karaSong._tms.length;i++){if(t>=karaSong._tms[i])idx=i;else break}
  var n=Math.max(0,idx-1);
  A.currentTime=Math.max(0,karaSong._tms[n]-OFFSET); karaTick();
};

/* ================= لعبة مين غنّى ================= */
var Q={score:0,streak:0,best:ls('uk_best',0)||0,i:0};
function uniq(a){return a.filter(function(x,i){return x&&a.indexOf(x)===i})}
function qPool(key){return uniq(SONGS.map(function(s){return s[key]}))}
function newQ(){
  var types=['m','w','y','ma'].filter(function(t){return qPool(t).length>3});
  var t=types[Math.floor(Math.random()*types.length)];
  var withC=SONGS.filter(function(s){return s[t]});
  var s=withC[Math.floor(Math.random()*withC.length)];
  var label={m:'مين لحّن',w:'مين كتب كلمات',y:'سنة أول تقديم',ma:'مقام'}[t];
  var ans=String(s[t]);
  var pool=qPool(t).map(String).filter(function(x){return x!==ans});
  var opts=[ans];
  while(opts.length<4&&pool.length){opts.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])}
  opts.sort(function(){return Math.random()-.5});
  return {q:label+' «'+s._t+'»؟',opts:opts,ans:ans,song:s};
}
function renderQ(){
  var w=$('quizBox'); if(!w)return;
  if(!Q.cur)Q.cur=newQ();
  var c=Q.cur;
  w.innerHTML='<div class="quiz-head"><div><b id="qScore">'+Q.score+'</b> نقطة</div><div>سلسلة: <b id="qStreak">'+Q.streak+'</b></div><div>أحسن نتيجة: <b id="qBest">'+Q.best+'</b></div></div>'+
    '<div class="quiz-q">'+esc(c.q)+'</div><div class="quiz-opts" id="qopts"></div><div class="quiz-fb" id="qfb"></div>';
  var o=$('qopts');
  c.opts.forEach(function(op){
    var b=document.createElement('button'); b.className='qopt'; b.textContent=op;
    b.onclick=function(){
      if(b.disabled)return;
      o.querySelectorAll('.qopt').forEach(function(x){x.disabled=true});
      var ok=op===c.ans;
      b.classList.add(ok?'good':'bad');
      if(!ok){o.querySelectorAll('.qopt').forEach(function(x){if(x.textContent===c.ans)x.classList.add('good')})}
      if(ok){Q.score+=10;Q.streak++;if(Q.score>Q.best){Q.best=Q.score;ss('uk_best',Q.best)}}
      else{Q.streak=0}
      if($('qScore'))$('qScore').textContent=Q.score; if($('qStreak'))$('qStreak').textContent=Q.streak; if($('qBest'))$('qBest').textContent=Q.best;
      $('qfb').innerHTML=(ok?'<span style="color:#7bd88f">صح ✓</span>':'<span style="color:#ff8b9a">غلط — الصح: '+esc(c.ans)+'</span>')+' <button class="p-mini" id="qnext">السؤال اللي بعده</button>';
      $('qnext').onclick=function(){Q.cur=newQ();renderQ()};
    };
    o.appendChild(b);
  });
}
/* ================= التصنيف ================= */
function renderCats(){
  var w=$('catsBody'); if(!w)return;
  var groups=[['حسب القالب','q',['قصيدة','طقطوقة','مونولوج']],['حسب النوع','g',['عاطفي','وطني','ديني']],['حسب العقد','dec',['1930','1940','1950','1960','1970']]];
  var html='';
  groups.forEach(function(gr){
    html+='<div class="sec"><h2>'+gr[0]+'</h2><div class="grid">';
    gr[2].forEach(function(v){
      var n=SONGS.filter(function(s){return gr[1]==='dec'?(s.y&&Math.floor(s.y/10)*10===+v):(s[gr[1]]===v)}).length;
      if(!n)return;
      html+='<div class="card-song" data-cat="'+gr[1]+'" data-v="'+esc(v)+'"><div class="cs-t">'+esc(v)+'</div><div class="cs-d">'+n+' أغنية</div></div>';
    });
    html+='</div></div>';
  });
  w.innerHTML=html;
  w.querySelectorAll('[data-cat]').forEach(function(el){
    el.onclick=function(){
      activeChips={}; var k=el.dataset.v;
      if(el.dataset.cat==='dec'){k=k}else{}
      activeChips[k]=1;
      document.querySelector('.tab[data-v="songs"]').click();
      renderChips(); applyFilters();
    };
  });
}
/* ================= التنبيه اليومي ================= */
var REM=ls('uk_remind',{on:false,time:'21:00'})||{on:false,time:'21:00'};
function renderRem(){
  if($('remindTime'))$('remindTime').value=REM.time||'21:00';
  if($('remindState'))$('remindState').textContent=REM.on?('مفعّل يوميًا '+REM.time):'متوقف';
}
function scheduleRem(){
  clearTimeout(window.__remT);
  if(!REM.on)return;
  var p=(REM.time||'21:00').split(':'),now=new Date(),t=new Date();
  t.setHours(+p[0]||21,+p[1]||0,0,0);
  if(t<=now)t.setDate(t.getDate()+1);
  window.__remT=setTimeout(function(){fireRem();scheduleRem()},t-now);
}
function fireRem(){
  var body='وقت أم كلثوم — افتح التطبيق واسمع حاجة النهاردة';
  if('serviceWorker' in navigator&&navigator.serviceWorker.controller){
    navigator.serviceWorker.controller.postMessage({type:'notify',title:'ليالي أم كلثوم',body:body});
  }else if(window.Notification&&Notification.permission==='granted'){
    try{new Notification('ليالي أم كلثوم',{body:body,icon:'icon.png'})}catch(e){}
  }
}
if($('remindOn'))$('remindOn').onclick=function(){
  if(!('Notification' in window)){toast('المتصفح مش بيدعم التنبيهات');return}
  Notification.requestPermission().then(function(p){
    if(p!=='granted'){toast('لازم توافق على التنبيهات');return}
    REM.on=!REM.on;REM.time=$('remindTime').value||REM.time;ss('uk_remind',REM);renderRem();scheduleRem();
    toast(REM.on?'التنبيه اتفعّل':'التنبيه اتوقف');
  });
};
if($('remindTest'))$('remindTest').onclick=function(){fireRem();toast('بعتنا تنبيه تجربة')};
if($('remindTime'))$('remindTime').onchange=function(){REM.time=this.value;ss('uk_remind',REM);renderRem();scheduleRem()};
renderRem();scheduleRem();renderOff();renderNet();

/* ================= تشغيل ابتدائي ================= */
function deepLink(){
  var h=location.hash||'';
  var m=h.match(/#s=(.+)$/);
  if(m){var t=decodeURIComponent(m[1]);var i=SONGS.findIndex(function(s){return s.t===t||s._t===t});if(i>=0){play(i);return true}}
  var p=new URLSearchParams(location.search||'');
  if(p.get('v')){var tab=document.querySelector('.tab[data-v="'+p.get('v')+'"]');if(tab)tab.click()}
  if(p.get('radio')){radio=true;setRadioUI();play(Math.floor(Math.random()*SONGS.length))}
  return false;
}
renderSongs();renderConcerts();renderFavs();renderBio();renderFilms();renderChips();updateStats();renderCats();renderQ();
if(window.BIO&&$('verLine'))$('verLine').textContent='app v23 · sw v18 · '+SONGS.length+' أغنية';
if(!deepLink())resumeCard();
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){try{r.update()}catch(e){}}).catch(function(){})}
})();
