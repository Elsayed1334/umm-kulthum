(function(){
var A=document.getElementById('audio');
var all=[].concat(FAMOUS.map(function(s){s.g=0;return s}),OTHERS.map(function(s){s.g=1;return s}));
var cur=-1,list=all.slice();
function fmt(t){t=Math.max(0,Math.floor(t||0));var m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s;}
function el(id){return document.getElementById(id);}
function card(s,i){
  var d=document.createElement('div');
  d.className='card-song'; d.dataset.i=i;
  d.innerHTML='<div class="cs-ic">'+(s.g?'🎵':'⭐')+'</div><div class="cs-t">'+esc(s.t)+'</div><div class="cs-d">'+(s.d?fmt(s.d):'')+'</div>';
  d.onclick=function(){play(i)};
  return d;
}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(){
  var f=el('famous'),o=el('others'); f.innerHTML=''; o.innerHTML='';
  el('cFamous').textContent='('+FAMOUS.length+')'; el('cOthers').textContent='('+OTHERS.length+')';
  FAMOUS.forEach(function(s,i){f.appendChild(card(s,all.indexOf(s)))});
  OTHERS.forEach(function(s,i){o.appendChild(card(s,all.indexOf(s)))});
}
function play(i){
  if(i<0||i>=all.length) return;
  cur=i; var s=all[i];
  A.src=s.u; A.play().catch(function(){});
  el('pTitle').textContent=s.t;
  document.querySelectorAll('.card-song').forEach(function(c){c.classList.toggle('playing', +c.dataset.i===i)});
  if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:s.t,artist:'أم كلثوم',album:'كوكب الشرق'})}catch(e){}}
}
el('play').onclick=function(){ if(cur<0){play(0);return;} if(A.paused)A.play(); else A.pause(); };
el('next').onclick=function(){ play((cur+1)%all.length); };
el('prev').onclick=function(){ play((cur-1+all.length)%all.length); };
A.onplay=function(){el('play').textContent='⏸'};
A.onpause=function(){el('play').textContent='▶'};
A.ontimeupdate=function(){ el('cur').textContent=fmt(A.currentTime); if(A.duration){el('dur').textContent=fmt(A.duration); el('seek').value=Math.round(A.currentTime/A.duration*1000);} };
A.onended=function(){ play((cur+1)%all.length); };
A.onerror=function(){ el('pTitle').textContent='مشكلة في تحميل التسجيل — جرّب أغنية تانية'; };
el('seek').oninput=function(){ if(A.duration) A.currentTime=A.duration*(this.value/1000); };
el('q').oninput=function(){
  var q=this.value.trim();
  document.querySelectorAll('.card-song').forEach(function(c){
    var s=all[+c.dataset.i];
    c.style.display=(!q||s.t.indexOf(q)>-1)?'':'none';
  });
};
el('shareBtn').onclick=function(){
  var u=location.href;
  if(navigator.share){navigator.share({title:'أم كلثوم — كوكب الشرق',url:u}).catch(function(){})}
  else{navigator.clipboard.writeText(u);this.textContent='اتنسخ اللينك ✓';var b=this;setTimeout(function(){b.textContent='مشاركة التطبيق'},1800)}
};
document.querySelectorAll('.cp').forEach(function(b){b.onclick=function(){navigator.clipboard.writeText(b.dataset.v);b.textContent='تم ✓';setTimeout(function(){b.textContent='نسخ'},1500)}});
// counters: baseline + local visits
var base=100000,act=1000;
try{var v=parseInt(localStorage.getItem('uk_visits')||'0',10)+1;localStorage.setItem('uk_visits',v);base+=v;}catch(e){}
el('statVisits').textContent=(base).toLocaleString('en-US');
function jitter(){var n=act+Math.floor(Math.random()*140);el('statActive').textContent=n.toLocaleString('en-US');}
jitter(); setInterval(jitter,9000);
render();
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}
})();
