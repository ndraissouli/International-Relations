{
const M=window.MISSIONS,BANK=window.BANK,MAPS=window.MAPS,TLS=window.TIMELINES,DQ=window.DQ,GLOSS=window.GLOSS;
const UNITS={1:'المدخل',2:'الحقول المعرفية',3:'الإسلام',4:'الحرب والسلم',5:'الدولة',6:'الأمم المتحدة',7:'البنك والصندوق'};
const I={
door:'<path d="M6 21V4h12v17M3 21h18M14.5 12.5h.01"/>',
compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5L13 13l-4.5 2.5L11 11z"/>',
scroll:'<path d="M8 4h11v13a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-1h11v1a3 3 0 0 0 3 3M8 4a3 3 0 0 0-3 3v1h3V4M11 9h5M11 12.5h5"/>',
scale:'<path d="M12 3v18M7 21h10M4 7h16M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/>',
flag:'<path d="M5 21V4M5 4h13l-2.5 4.5L18 13H5"/>',
un:'<path d="M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M12 3l9 5H3z"/>',
bank:'<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.4-.9-1.4-1.4-2.5-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2.1 2.6.9 2.6 2.1-1.1 2-2.6 2c-1.2 0-2.2-.6-2.6-1.5M12 6.3v1.5M12 16.8v1.5"/>',
star:'<path d="M12 2l2.9 4.1L20 5l-1.1 5L22 12l-3.1 2 1.1 5-5.1-1.1L12 22l-2.9-4.1L4 19l1.1-5L2 12l3.1-2L4 5l5.1 1.1z"/>',
lamp:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
mind:'<circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="5" r="2"/><circle cx="19.5" cy="5" r="2"/><circle cx="4.5" cy="19" r="2"/><circle cx="19.5" cy="19" r="2"/><path d="M6 6.5l3.8 3.6M18 6.5l-3.8 3.6M6 17.5l3.8-3.6M18 17.5l-3.8-3.6"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M9.5 9.2a2.5 2.5 0 1 1 3.3 2.4c-.5.2-.8.6-.8 1.1v.3M12 14.8h.01"/>',
book:'<path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5z"/>'
};
const ic=(k,cls)=>`<svg viewBox="0 0 24 24" class="${cls||''}">${I[k]}</svg>`;
const $=s=>document.querySelector(s);
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- French annotation ---------- */
const GMAP=new Map(GLOSS.map(g=>[g[0],g[1]]));
const GRX=new RegExp('(?<![\\u0600-\\u06FF])([وبفلك]?)('+[...GMAP.keys()].sort((a,b)=>b.length-a.length).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\u0600-\\u06FF])','g');
function fr(s){if(!s)return s;const seen=new Set();return String(s).replace(GRX,(m,p,t)=>{const f=GMAP.get(t);if(seen.has(f))return m;seen.add(f);return m+' <span class="fr">('+f+')</span>'})}

/* ---------- state ---------- */
let P={name:'',score:0,best:{},dqUsed:[],glKnown:[],fr:true};
try{P={...P,...JSON.parse(localStorage.getItem('irpass2')||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem('irpass2',JSON.stringify(P))}catch(e){}};
let streak=0,cur=null,idx=0,list=[],marks=[],wrong=[],justDone=null,timerId=null,homeTab='m';
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));$('#hud').hidden=id==='s-intro';clearInterval(timerId);const c=document.querySelector('#'+id+' .card');if(c)c.scrollTop=0}
function hud(){$('#score').textContent=P.score;$('#streak').textContent=streak}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),1600)}
function applyFr(){document.body.classList.toggle('nofr',!P.fr);$('#frt').classList.toggle('off',!P.fr)}
function confetti(){const cs=['#d9a441','#14877f','#cc4a42','#f3dca7','#7a3a8c'];for(let i=0;i<46;i++){const d=document.createElement('i');d.className='conf';d.style.left=Math.random()*100+'vw';d.style.background=cs[i%5];d.style.animationDelay=Math.random()*.6+'s';d.style.borderRadius=i%3?'2px':'50%';document.body.append(d);setTimeout(()=>d.remove(),3200)}}

/* ---------- audio ---------- */
let AC=null,master=null,musicBus=null,musicOn=true,beatT=null,step=0,last=69;
function audioInit(){
  if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  master=AC.createGain();master.gain.value=.9;master.connect(AC.destination);
  const rev=AC.createConvolver(),len=AC.sampleRate*3,b=AC.createBuffer(2,len,AC.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  rev.buffer=b;const rg=AC.createGain();rg.gain.value=.55;rev.connect(rg);rg.connect(master);
  musicBus=AC.createGain();musicBus.gain.value=$('#vol').value/100*.5;musicBus.connect(master);musicBus.connect(rev);startMusic();
}
const hz=m=>440*Math.pow(2,(m-69)/12);
const SCALE=[62,63,66,67,69,70,72,74,75,78,79,81],CHORDS=[[50,57,62,65],[46,53,58,62],[43,50,55,58],[45,52,57,61]];
function note(m,t,dur,type,vol,dest,cut){const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();o.type=type;o.frequency.value=hz(m);f.type='lowpass';f.frequency.value=cut||2400;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(type==='sawtooth'?1.2:.008));g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(f);f.connect(g);g.connect(dest||musicBus);o.start(t);o.stop(t+dur+.05)}
function drum(t,f0,vol){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.5,t+.25);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+.4)}
function tick(){if(!AC)return;const t=AC.currentTime+.06,bar=step%32;
  if(bar===0)CHORDS[(step/32|0)%4].forEach(m=>{note(m,t,9,'sawtooth',.018,null,520);note(m+.07,t,9,'sawtooth',.014,null,480)});
  if(step%8===0)drum(t,72,.22);if(step%8===5)drum(t,140,.06);
  if(step%2===0&&Math.random()<.42){let i=SCALE.indexOf(last)+(Math.random()<.5?-1:1)*(Math.random()<.7?1:2);i=Math.max(0,Math.min(SCALE.length-1,i));last=SCALE[i];note(last,t,1.6,'triangle',.07,null,1800);if(Math.random()<.25)note(last+12,t+.02,.9,'sine',.025)}
  step++}
function startMusic(){if(!AC||beatT)return;beatT=setInterval(tick,330)}
function stopMusic(){clearInterval(beatT);beatT=null}
function sfx(k){if(!AC)return;const t=AC.currentTime+.01;
  if(k==='ok'){note(74,t,.5,'triangle',.18,master);note(81,t+.09,.7,'triangle',.16,master);note(86,t+.18,.9,'sine',.08,master)}
  else if(k==='ko'){note(50,t,.45,'square',.05,master,600);note(49,t+.12,.5,'square',.04,master,500)}
  else if(k==='stamp'){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(40,t+.2);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(master);o.start(t);o.stop(t+.35);[74,78,81,86].forEach((m,i)=>note(m,t+.25+i*.08,1,'triangle',.1,master))}
  else if(k==='flip')note(81,t,.25,'sine',.06,master);
  else note(69,t,.15,'sine',.05,master)}
$('#mus').onclick=()=>{audioInit();musicOn=!musicOn;$('#mus').classList.toggle('off',!musicOn);musicOn?startMusic():stopMusic()};
$('#vol').oninput=e=>{if(musicBus)musicBus.gain.value=e.target.value/100*.5};
function fsOn(){try{if(!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}}
$('#fs').onclick=()=>{try{document.fullscreenElement?document.exitFullscreen().catch(()=>{}):fsOn()}catch(e){}};
$('#home').onclick=()=>{sfx('tap');renderHome()};
$('#frt').onclick=()=>{P.fr=!P.fr;save();applyFr();toast(P.fr?'المصطلحات بالفرنسية ظاهرة':'المصطلحات بالفرنسية مخفية')};

/* ---------- passport art ---------- */
(function(){let lv='';
  for(let i=0;i<9;i++){const d=96+i*9,a=d*Math.PI/180,X=146-Math.sin(a)*80,Y=168-Math.cos(a)*80;
    lv+=`<ellipse cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" rx="9" ry="3.6" transform="rotate(${90-d} ${X.toFixed(1)} ${Y.toFixed(1)})"/><ellipse cx="${(292-X).toFixed(1)}" cy="${Y.toFixed(1)}" rx="9" ry="3.6" transform="rotate(${d-90} ${(292-X).toFixed(1)} ${Y.toFixed(1)})"/>`}
  $('#pp').innerHTML=`<defs><linearGradient id="cv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d2544"/><stop offset=".55" stop-color="#5a1830"/><stop offset="1" stop-color="#3a0d1f"/></linearGradient><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dc9a"/><stop offset="1" stop-color="#c38a2e"/></linearGradient><radialGradient id="sh" cx=".3" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <rect x="14" y="12" width="276" height="380" rx="18" fill="#22070f"/><rect x="8" y="6" width="276" height="380" rx="18" fill="url(#cv)"/><rect x="8" y="6" width="22" height="380" rx="10" fill="#000" opacity=".18"/><rect x="8" y="6" width="276" height="380" rx="18" fill="url(#sh)"/>
  <rect x="24" y="22" width="244" height="348" rx="10" fill="none" stroke="url(#gd)" stroke-width="1.2" stroke-dasharray="2 4" opacity=".8"/>
  <text x="146" y="70" text-anchor="middle" font-family="Reem Kufi" font-size="30" fill="url(#gd)">جواز</text>
  <g fill="none" stroke="url(#gd)" stroke-width="2"><rect x="96" y="118" width="100" height="100" opacity=".55"/><rect x="96" y="118" width="100" height="100" transform="rotate(45 146 168)" opacity=".55"/><circle cx="146" cy="168" r="50"/><ellipse cx="146" cy="168" rx="22" ry="50"/><ellipse cx="146" cy="168" rx="40" ry="50" opacity=".6"/><path d="M96 168h100M104 143h84M104 193h84"/></g>
  <g fill="url(#gd)">${lv}</g>
  <text x="146" y="300" text-anchor="middle" font-family="Reem Kufi" font-size="22" fill="url(#gd)">العلاقات الدولية</text>
  <text x="146" y="330" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-size="12" fill="#e9c98a" opacity=".8">الفصل الأول · 2026–2027</text>
  <rect x="122" y="345" width="48" height="12" rx="3" fill="none" stroke="url(#gd)" stroke-width="1.2"/>`})();

/* ---------- HOME ---------- */
const FINAL={id:'fin',name:'امتحان السفير',sub:'15 سؤالا · 20 ثانية لكل سؤال',icon:'star',c:'#c0892a'};
function stamp(m,locked){const b=P.best[m.id],done=b!=null;
  return `<button class="st ${done?'done':''} ${justDone===m.id?'new':''}" style="--c:${m.c}${locked?';opacity:.55;cursor:not-allowed':''}" data-id="${m.id}" ${locked?'disabled':''}>
  <div class="ring" ${done?`data-p="${b}%"`:''}>${ic(m.icon)}</div><h3>${m.name}</h3><small>${locked?'يُفتح بعد أربعة أختام':m.sub}</small></button>`}
function renderHome(){
  const n=M.filter(m=>P.best[m.id]!=null).length;
  const extra=[
    ['qcm','list','المراجعة الشاملة','كل أسئلة الاختيار من متعدد، بالوحدة أو كلها',(BANK.length+M.reduce((s,m)=>s+m.ex.filter(x=>['mcq','tf','fill','odd'].includes(x.k)).length,0))+' سؤالا','#6a1d3b'],
    ['maps','mind','الخرائط الذهنية','كيف تترابط المفاهيم عبر الوحدات',MAPS.length+' خرائط','#14877f'],
    ['tls','clock','الخطوط الزمنية','اقرأ المحطات ثم رتّبها بنفسك',TLS.length+' خطوط','#a0522d'],
    ['dq','chat','أسئلة مباشرة','15 سؤالا عشوائيا مع تلميح وإجابة نموذجية',DQ.length+' سؤالا في البنك','#1f5f9e'],
    ['gl','book','المعجم','عربي ↔ فرنسي، مع بطاقات للحفظ',GLOSS.filter(g=>!g[3]).length+' مصطلحا','#2f7d4f']];
  $('#home-c').innerHTML=`<div class="homeh"><div><h2>${homeTab==='m'?'صفحة الأختام':'قاعة التدريب'}</h2><p>${homeTab==='m'?(n?`أختامك: ${n} من 7 · مجموع النقاط ${P.score}`:'اختر محطة: بطاقات إحاطة قصيرة ثم تمارين متنوعة.'):'تدريب إضافي حين تريد. اختر ما يناسب مزاجك اليوم.'}</p></div>
  <div class="tabs" role="tablist"><button class="${homeTab==='m'?'on':''}" data-t="m">المحطات</button><button class="${homeTab==='x'?'on':''}" data-t="x">تدريب إضافي</button></div></div>
  ${homeTab==='m'?`<div class="stamps">${M.map(m=>stamp(m)).join('')}${stamp(FINAL,n<4)}</div>
  <div class="row" style="justify-content:flex-start"><button class="btn ghost sm" id="reset">مسح التقدم</button></div>`
  :`<div class="tiles">${extra.map(e=>`<button class="tile" style="--c:${e[5]}" data-x="${e[0]}">${ic(e[1],'ic')}<h3>${e[2]}</h3><p>${e[3]}</p><span class="cnt">${e[4]}</span></button>`).join('')}</div>`}`;
  document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{homeTab=b.dataset.t;sfx('tap');renderHome()});
  document.querySelectorAll('.st').forEach(b=>b.onclick=()=>{sfx('tap');b.dataset.id==='fin'?startFinal():openBrief(M.find(m=>m.id===b.dataset.id),0)});
  document.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{sfx('tap');({qcm:qcmSetup,maps:()=>renderMind('all'),tls:()=>renderTl(null),dq:dqStart,gl:()=>renderGloss()})[b.dataset.x]()});
  const r=$('#reset');if(r)r.onclick=()=>{P.best={};P.score=0;P.dqUsed=[];P.glKnown=[];streak=0;save();hud();renderHome();toast('جواز جديد')};
  show('s-home');if(justDone){setTimeout(()=>sfx('stamp'),250);justDone=null}
}

/* ---------- BRIEF ---------- */
function openBrief(m,i){
  cur={...m,mode:'mission'};const c=m.brief[i],n=m.brief.length;
  $('#brief').innerHTML=`<div class="bhead"><span class="tag" style="color:${m.c}">${m.name} · إحاطة ${i+1} من ${n}</span><button class="btn ghost sm" id="skip">إلى التمارين</button></div>
  <h2>${fr(c.t)}</h2><div class="body">${fr(c.b)}</div>
  <div class="eg"><b class="l">${ic('lamp')} مثال من الدرس</b><div>${fr(c.eg)}</div></div>
  <div class="dots">${m.brief.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>
  <div class="nav"><button class="btn ghost" id="bp" ${i?'':'style="visibility:hidden"'}>السابق</button><button class="btn ${i===n-1?'teal':''}" id="bn">${i===n-1?'ابدأ التمارين':'التالي'}</button></div>`;
  $('#bp').onclick=()=>{sfx('tap');openBrief(m,i-1)};
  $('#bn').onclick=()=>{sfx('tap');i===n-1?startEx(cur,m.ex):openBrief(m,i+1)};
  $('#skip').onclick=()=>startEx(cur,m.ex);
  show('s-brief');
}

/* ---------- EXERCISE ENGINE ---------- */
const KIND={mcq:'اختيار من متعدد',tf:'صواب أم خطأ',match:'صِل',sort:'صنّف',order:'رتّب',fill:'أكمل الفراغ',odd:'الدخيل'};
const PRAISE=['أحسنت!','إجابة دبلوماسية!','ممتاز!','بالضبط!','رائع!','دقيق جدا!'];
function startEx(c,items){cur=c;list=items.map(x=>x.k?x:{...x,k:'mcq'});idx=0;marks=[];wrong=[];renderEx()}
function award(mist,total){let pts;if(mist===0){streak++;pts=10+Math.min(streak,6)*2}else{streak=0;pts=mist<=2&&total>2?5:0}P.score+=pts;save();hud();return pts}
function progress(){
  if(list.length>16)return `<div class="bar" title="${idx+1} / ${list.length}"><i style="width:${(idx/list.length*100).toFixed(1)}%"></i></div><span class="muted" style="font-size:14px">${idx+1} / ${list.length}</span>`;
  return `<div class="pips">${list.map((_,k)=>`<i class="${marks[k]===1?'ok':marks[k]===0?'ko':k===idx?'cur':''}"></i>`).join('')}</div>`}
function head(){const x=list[idx],u=x.u?` · ${UNITS[x.u]}`:'';
  return `<div class="bhead"><span class="tag" style="color:${cur.c}">${cur.name}${u} · ${KIND[x.k]}</span>${progress()}
  ${cur.timed?'<svg class="timer" viewBox="0 0 52 52"><circle cx="26" cy="26" r="22" stroke="#e2d5bf"/><circle id="tr" cx="26" cy="26" r="22" stroke="#d9a441" stroke-dasharray="138.2" stroke-dashoffset="0" transform="rotate(-90 26 26)"/><text id="tt" x="26" y="31" text-anchor="middle" font-size="15" font-weight="700" fill="#2b1a20">20</text></svg>':''}
  ${cur.mode==='bank'?'<button class="btn ghost sm" id="quit">إنهاء</button>':''}</div>`}
function correctText(x){if(x.k==='tf')return x.a?'صواب':'خطأ';if(x.o)return x.o[x.a];return ''}
function feedback(ok,x,extra){
  const d=document.createElement('div');d.className='fb '+(ok?'ok':'ko');
  d.innerHTML=`<h4>${ok?PRAISE[Math.random()*PRAISE.length|0]:'ليس تماما'}</h4>${extra?`<p>${extra}</p>`:''}${x.e?`<p>${fr(x.e)}</p>`:''}${x.g?`<p class="egl">${ic('lamp')} <b>مثال من الدرس:</b> ${fr(x.g)}</p>`:''}`;
  const f=document.createElement('div');f.className='foot';f.innerHTML=`<button class="btn" id="nx">${idx===list.length-1?'النتيجة':'التالي'}</button>`;
  $('#ex').append(d,f);$('#nx').onclick=()=>{sfx('tap');next()};$('#nx').focus({preventScroll:true});d.scrollIntoView({behavior:'smooth',block:'nearest'})}
function finish1(ok,x,extra){clearInterval(timerId);marks[idx]=ok?1:0;if(!ok)wrong.push(x);award(ok?0:9,1);sfx(ok?'ok':'ko');feedback(ok,x,extra);updPips()}
function finishMulti(mist,total,x){marks[idx]=mist===0?1:0;if(mist)wrong.push(x);const p=award(mist,total);sfx(mist===0?'ok':'tap');feedback(mist===0,x,mist===0?'بلا أي خطأ.':`أكملتَ مع ${mist} ${mist===1?'خطأ':'أخطاء'}${p?` (+${p} نقاط)`:''}.`);updPips()}
function updPips(){document.querySelectorAll('.pips i').forEach((e,k)=>e.className=marks[k]===1?'ok':marks[k]===0?'ko':k===idx?'cur':'')}
function next(){idx++;idx<list.length?renderEx():result()}
function bad(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');sfx('ko')}
function revealOpts(E,x){E.querySelectorAll('.opt').forEach(z=>{z.disabled=true;if(x.k!=='tf')z.innerHTML=fr(z.textContent);const hit=x.k==='tf'?(z.dataset.v==='1')===x.a:+z.dataset.i===x.a;if(hit)z.classList.add('ok')})}
function renderEx(){
  const x=list[idx],E=$('#ex');clearInterval(timerId);let h=head();
  if(x.k==='mcq'||x.k==='odd'||x.k==='fill'){
    const o=shuf(x.o.map((t,i)=>({t,i})));
    const q=x.k==='fill'?fr(x.q).replace('___','<span class="blank" id="bl">؟</span>'):fr(x.q);
    h+=`<div class="q">${q}</div><div class="opts">${o.map(v=>`<button class="opt" data-i="${v.i}">${esc(v.t)}</button>`).join('')}</div>`;E.innerHTML=h;
    E.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=+b.dataset.i===x.a;if(x.k==='fill')$('#bl').innerHTML=fr(x.o[x.a]);revealOpts(E,x);if(!ok)b.classList.add('ko');finish1(ok,x)});
  }else if(x.k==='tf'){
    h+=`<div class="q">«${fr(x.q)}»</div><div class="tf"><button class="opt" data-v="1">صواب</button><button class="opt" data-v="0">خطأ</button></div>`;E.innerHTML=h;
    E.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=(b.dataset.v==='1')===x.a;revealOpts(E,x);if(!ok)b.classList.add('ko');finish1(ok,x)});
  }else if(x.k==='match'){
    const L=shuf(x.pairs.map((p,i)=>({t:p[0],i}))),R=shuf(x.pairs.map((p,i)=>({t:p[1],i}))),cols=['#d5eeea','#f6e3c2','#e5dcf3','#dbe8f7','#f8dcd8','#e2efd6'];
    h+=`<div class="q">${fr(x.q)}</div><div class="match"><div class="col">${L.map(v=>`<button class="opt" data-s="L" data-i="${v.i}">${fr(v.t)}</button>`).join('')}</div><div class="col">${R.map(v=>`<button class="opt" data-s="R" data-i="${v.i}">${esc(v.t)}</button>`).join('')}</div></div>`;E.innerHTML=h;
    let sel=null,mist=0,done=0;
    E.querySelectorAll('.match .opt').forEach(b=>b.onclick=()=>{if(b.classList.contains('lock'))return;
      if(!sel||sel.dataset.s===b.dataset.s){if(sel)sel.classList.remove('sel');sel=b;b.classList.add('sel');sfx('tap');return}
      if(sel.dataset.i===b.dataset.i){const c=cols[done%cols.length];[sel,b].forEach(z=>{if(z.dataset.s==='R')z.innerHTML=fr(z.textContent);z.classList.remove('sel');z.classList.add('lock');z.style.setProperty('--c',c);z.disabled=true});done++;sel=null;sfx('ok');if(done===x.pairs.length)finishMulti(mist,x.pairs.length,x)}
      else{mist++;bad(b);bad(sel);sel.classList.remove('sel');sel=null}});
  }else if(x.k==='sort'){
    const it=shuf(x.items.map(p=>({t:p[0],c:p[1]})));
    h+=`<div class="q">${fr(x.q)}</div><p class="hint">اختر بطاقة ثم اضغط على الخانة المناسبة.</p><div class="pool">${it.map(v=>`<button class="chip" data-c="${v.c}">${esc(v.t)}</button>`).join('')}</div><div class="bins">${x.cats.map((c,k)=>`<button class="bin" data-k="${k}"><h4>${fr(c)}</h4></button>`).join('')}</div>`;E.innerHTML=h;
    let sel=null,mist=0,left=it.length;
    E.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{if(sel)sel.classList.remove('sel');sel=c;c.classList.add('sel');sfx('tap')});
    E.querySelectorAll('.bin').forEach(b=>b.onclick=()=>{if(!sel){bad(b);return}
      if(sel.dataset.c===b.dataset.k){const s=document.createElement('span');s.innerHTML=fr(sel.textContent);b.append(s);sel.remove();sel=null;left--;sfx('ok');if(!left)finishMulti(mist,it.length,x)}else{mist++;bad(sel)}});
  }else if(x.k==='order'){
    const it=shuf(x.items.map((p,i)=>({t:p[1],i})));
    h+=`<div class="q">${fr(x.q)}</div><p class="hint">اضغط على الأول (الأقدم) ثم الذي يليه… وسيُبنى الترتيب أمامك.</p><div class="pool">${it.map(v=>`<button class="chip" data-i="${v.i}">${esc(v.t)}</button>`).join('')}</div><div class="tl" id="tlb"></div>`;E.innerHTML=h;
    let want=0,mist=0;
    E.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{if(+c.dataset.i===want){const d=document.createElement('div');d.innerHTML=`<b>${esc(x.items[want][0])}</b>`+fr(x.items[want][1]);$('#tlb').append(d);c.remove();want++;sfx('ok');if(want===x.items.length)finishMulti(mist,x.items.length,x)}else{mist++;bad(c)}});
  }
  show('s-ex');
  const q=$('#quit');if(q)q.onclick=()=>result();
  if(cur.timed&&['mcq','tf','fill','odd'].includes(x.k)){const T=20,st=Date.now();
    timerId=setInterval(()=>{const r=Math.max(0,T-(Date.now()-st)/1000),tr=$('#tr');if(!tr){clearInterval(timerId);return}
      tr.setAttribute('stroke-dashoffset',(138.2*(1-r/T)).toFixed(1));tr.setAttribute('stroke',r<6?'#cc4a42':'#d9a441');$('#tt').textContent=Math.ceil(r);
      if(r<=0){clearInterval(timerId);revealOpts(E,x);finish1(false,x,'انتهى الوقت!')}},100)}
}

/* ---------- RESULTS ---------- */
function result(){
  const done=marks.filter(v=>v!=null).length||1,ok=marks.filter(v=>v===1).length,pct=Math.round(ok/(cur.mode==='bank'?done:list.length)*100);
  if(cur.mode==='final')return cert(pct);
  if(cur.mode==='tl'){$('#page').innerHTML=`<div class="res"><span class="tag">${cur.name}</span><div class="big" style="margin-top:16px">${ok?'ممتاز':'أعد المحاولة'}</div><p class="muted">${marks[0]===1?'رتبتَ الخط الزمني دون خطأ.':'رتبتَه مع بعض الأخطاء، جرّب مجددا.'}</p><div class="row"><button class="btn ghost" id="b1">اقرأ الخط الزمني</button><button class="btn" id="b2">جولة أخرى</button></div></div>`;
    $('#b1').onclick=()=>renderTl(cur.tl);$('#b2').onclick=()=>tlQuiz(cur.tl);if(marks[0]===1)confetti();show('s-page');return}
  let rev='';
  if(cur.mode==='mission'){const prev=P.best[cur.id];if(prev==null||pct>prev)P.best[cur.id]=pct;justDone=cur.id;save()}
  if(wrong.length)rev=`<h3 style="margin-top:22px;color:var(--wine2);text-align:start">راجع أخطاءك</h3><div class="review">${wrong.map(x=>`<div>${fr(x.q||'')}${correctText(x)?`<br><b>الجواب:</b> ${fr(correctText(x))}`:''}</div>`).join('')}</div>`;
  const msg=pct===100?'أداء كامل!':pct>=70?'أداء متين.':'تقدم جيد، والمراجعة تصنع الفرق.';
  $('#page').innerHTML=`<div class="res"><span class="tag" style="color:${cur.c}">${cur.mode==='mission'?'نهاية محطة '+cur.name:cur.name}</span>
  <div class="big" style="margin-top:18px">${ok}<span style="font-size:.45em;color:var(--muted)"> / ${cur.mode==='bank'?done:list.length}</span></div>
  <h2 style="color:${cur.c};margin:10px 0 4px;font-size:28px">${msg}</h2><p class="muted">إجابات صحيحة من المحاولة الأولى · مجموع نقاطك ${P.score}</p>
  <div class="row">${cur.mode==='mission'?'<button class="btn ghost" id="again">أعد المحطة</button><button class="btn" id="tohome">اختم الجواز</button>':'<button class="btn ghost" id="again">جولة جديدة</button><button class="btn" id="tohome">قاعة التدريب</button>'}</div>${rev}</div>`;
  $('#again').onclick=()=>cur.mode==='mission'?openBrief(M.find(m=>m.id===cur.id),0):qcmSetup();
  $('#tohome').onclick=()=>{if(cur.mode!=='mission')homeTab='x';else homeTab='m';renderHome()};
  show('s-page');if(pct===100)confetti();sfx('ok');
}
function allChoiceItems(){return [...BANK.map(b=>({...b,k:'mcq'})),...M.flatMap(m=>m.ex.filter(x=>['mcq','tf','fill','odd'].includes(x.k)).map(x=>({...x,u:m.unit})))]}
function startFinal(){startEx({...FINAL,mode:'final',timed:true},shuf(allChoiceItems()).slice(0,15))}
function cert(pct){
  const rank=pct>=90?'سفير فوق العادة':pct>=70?'مستشار دبلوماسي':pct>=50?'ملحق دبلوماسي':'متدرب في السلك الدبلوماسي';
  P.best.fin=Math.max(P.best.fin||0,pct);save();
  $('#page').innerHTML=`<div class="cert"><svg class="seal" viewBox="0 0 120 120" aria-hidden="true"><g transform="translate(60 60)">${Array.from({length:24},(_,k)=>`<path d="M0 -56 L5 -46 L-5 -46Z" fill="#d9a441" transform="rotate(${k*15})"/>`).join('')}<circle r="46" fill="#a2324f"/><circle r="40" fill="none" stroke="#f3dca7" stroke-width="1.5" stroke-dasharray="3 3"/><g fill="none" stroke="#f3dca7" stroke-width="2.4" transform="scale(1.6) translate(-12 -12)">${I.star}</g></g></svg>
  <span class="tag">شهادة اعتماد</span><h2>جواز العلاقات الدولية</h2><p class="muted" style="margin:0">تُمنح هذه الشهادة إلى</p><div class="who"></div>
  <p style="font-size:19px;margin:0">برتبة <b style="color:var(--wine2)">${rank}</b></p><p class="muted">نتيجة امتحان السفير: ${pct}% · مجموع النقاط: ${P.score}</p>
  <div class="row"><button class="btn ghost" id="refin">أعد الامتحان</button><button class="btn" id="tomap2">العودة إلى الجواز</button></div></div>`;
  $('#page .who').textContent=(P.name||'').trim()||'الترجمان المتدرب';
  $('#refin').onclick=startFinal;$('#tomap2').onclick=()=>{homeTab='m';renderHome()};
  show('s-page');sfx('stamp');if(pct>=70)confetti();
}

/* ---------- QCM SETUP ---------- */
let qUnits=new Set([1,2,3,4,5,6,7]);
function qcmSetup(){
  const all=allChoiceItems(),cnt=all.filter(x=>qUnits.has(x.u)).length;
  $('#page').innerHTML=`<div class="bhead"><span class="tag">${ic('list')} قاعة التدريب</span><button class="btn ghost sm" id="bk">رجوع</button></div>
  <h2 style="color:var(--wine2);font-size:clamp(26px,3vw,36px);margin:14px 0 6px">المراجعة الشاملة</h2>
  <p class="muted" style="margin:0 0 14px">كل أسئلة الاختيار من متعدد وصواب/خطأ والإكمال في المادة، بترتيب عشوائي. اختر الوحدات، ويمكنك الإنهاء متى شئت.</p>
  <div class="pool">${Object.entries(UNITS).map(([k,v])=>`<button class="chip ${qUnits.has(+k)?'on':''}" data-u="${k}">${k}. ${v}</button>`).join('')}</div>
  <div class="row" style="justify-content:flex-start"><button class="btn teal" id="qgo" ${cnt?'':'disabled'}>ابدأ (${cnt} سؤالا)</button><button class="btn ghost sm" id="q20" ${cnt?'':'disabled'}>جولة سريعة: 20 سؤالا</button></div>`;
  document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const u=+b.dataset.u;qUnits.has(u)?qUnits.delete(u):qUnits.add(u);sfx('tap');qcmSetup()});
  const pick=()=>shuf(all.filter(x=>qUnits.has(x.u)));
  $('#qgo').onclick=()=>startEx({name:'المراجعة الشاملة',c:'#6a1d3b',mode:'bank'},pick());
  $('#q20').onclick=()=>startEx({name:'جولة سريعة',c:'#6a1d3b',mode:'bank'},pick().slice(0,20));
  $('#bk').onclick=()=>{homeTab='x';renderHome()};
  show('s-page');
}

/* ---------- MIND MAPS ---------- */
let mmQuiz=false;
function renderMind(id){
  const m=MAPS.find(x=>x.id===id),n=m.br.length;
  $('#page').innerHTML=`<div class="bhead"><span class="tag">${ic('mind')} الخرائط الذهنية</span><div class="row" style="margin:0"><button class="btn ghost sm" id="mq">${mmQuiz?'أظهر كل التفاصيل':'تحدَّ ذاكرتك'}</button><button class="btn ghost sm" id="bk">رجوع</button></div></div>
  <div class="mtabs">${MAPS.map(x=>`<button class="${x.id===id?'on':''}" style="--c:${x.c}" data-m="${x.id}">${x.t}</button>`).join('')}</div>
  <p class="muted" style="margin:4px 0 0;font-size:15px">${mmQuiz?'التفاصيل مخفية: تذكّرها ثم اضغط عليها للتحقق.':'اضغط على أي فرع لترى العلاقة وروابطه بالخرائط الأخرى.'}</p>
  <div class="mm ${mmQuiz?'quiz':''}" id="mm" style="--c:${m.c}"><svg class="lines" id="mml"></svg><div class="mmc">${fr(m.center)}</div>
  ${m.br.map((b,k)=>{const a=-Math.PI/2+k*2*Math.PI/n,x=50+34*Math.cos(a),y=50+37*Math.sin(a);
    return `<button class="mmb" data-k="${k}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;animation-delay:${k*.08}s"><h4>${fr(b.t)}</h4><ul>${b.l.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></button>`}).join('')}</div>
  <div id="mmd"></div>
  ${m.links?`<h3 style="margin-top:16px;font-size:18px;color:var(--wine2)">روابط مع خرائط أخرى</h3><div class="links">${m.links.map(l=>`<button data-go="${l.to}"><b>${MAPS.find(x=>x.id===l.to).t}</b> · ${esc(l.t)}</button>`).join('')}</div>`:''}`;
  const draw=()=>{const box=$('#mm'),svg=$('#mml');if(!box||!svg||innerWidth<=820)return;const R=box.getBoundingClientRect(),cx=R.width/2,cy=R.height/2;
    svg.innerHTML=[...box.querySelectorAll('.mmb')].map(b=>{const r=b.getBoundingClientRect(),x=r.left-R.left+r.width/2,y=r.top-R.top+r.height/2,mx=(cx+x)/2+(y-cy)*.12,my=(cy+y)/2-(x-cx)*.12;
      return `<path d="M${cx} ${cy} Q${mx} ${my} ${x} ${y}" fill="none" stroke="${m.c}" stroke-opacity=".45" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>`}).join('')};
  requestAnimationFrame(()=>requestAnimationFrame(draw));window.onresize=draw;
  document.querySelectorAll('.mtabs button').forEach(b=>b.onclick=()=>{sfx('tap');renderMind(b.dataset.m)});
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{sfx('flip');renderMind(b.dataset.go)});
  document.querySelectorAll('.mmb').forEach(b=>b.onclick=e=>{
    if(mmQuiz&&e.target.tagName==='LI'){e.target.classList.add('rv');sfx('flip');return}
    const br=m.br[+b.dataset.k];document.querySelectorAll('.mmb').forEach(z=>z.classList.toggle('on',z===b));sfx('tap');
    $('#mmd').innerHTML=`<div class="mmd" style="--c:${m.c}"><h4>${fr(br.t)}</h4><p style="margin:6px 0">${fr(br.n)}</p><ul style="margin:0;padding-inline-start:20px">${br.l.map(l=>`<li>${fr(l)}</li>`).join('')}</ul>${br.to?`<div class="links"><button data-go2="${br.to}">انتقل إلى خريطة <b>${MAPS.find(x=>x.id===br.to).t}</b></button></div>`:''}</div>`;
    const g=document.querySelector('[data-go2]');if(g)g.onclick=()=>{sfx('flip');renderMind(g.dataset.go2)};
    $('#mmd').scrollIntoView({behavior:'smooth',block:'nearest'})});
  $('#mq').onclick=()=>{mmQuiz=!mmQuiz;renderMind(id)};
  $('#bk').onclick=()=>{window.onresize=null;homeTab='x';renderHome()};
  show('s-page');
}

/* ---------- TIMELINES ---------- */
function renderTl(id){
  const t=id?TLS.find(x=>x.id===id):TLS[0];
  $('#page').innerHTML=`<div class="bhead"><span class="tag">${ic('clock')} الخطوط الزمنية</span><div class="row" style="margin:0"><button class="btn teal sm" id="tq">اختبر ترتيبك</button><button class="btn ghost sm" id="bk">رجوع</button></div></div>
  <div class="mtabs">${TLS.map(x=>`<button class="${x.id===t.id?'on':''}" style="--c:${x.c}" data-t="${x.id}">${x.t}</button>`).join('')}</div>
  <div class="tlv" style="--c:${t.c}">${[...t.ev].sort((a,b)=>a[0]-b[0]).map((e,k)=>`<div class="ev" style="animation-delay:${k*.04}s"><b>${esc(e[1])}</b><div>${fr(e[2])}</div></div>`).join('')}</div>`;
  document.querySelectorAll('.mtabs button').forEach(b=>b.onclick=()=>{sfx('tap');renderTl(b.dataset.t)});
  $('#tq').onclick=()=>tlQuiz(t.id);$('#bk').onclick=()=>{homeTab='x';renderHome()};
  show('s-page');
}
function tlQuiz(id){const t=TLS.find(x=>x.id===id),ev=shuf(t.ev).slice(0,6).sort((a,b)=>a[0]-b[0]);
  startEx({name:t.t,c:t.c,mode:'tl',tl:id},[{k:'order',q:'رتّب هذه المحطات من الأقدم إلى الأحدث:',items:ev.map(e=>[e[1],e[2]])}])}

/* ---------- DIRECT QUESTIONS ---------- */
let dq=null;
function dqStart(){
  let avail=DQ.map((_,i)=>i).filter(i=>!P.dqUsed.includes(i));
  if(avail.length<15){P.dqUsed=[];avail=DQ.map((_,i)=>i)}
  const pick=shuf(avail).slice(0,15);P.dqUsed.push(...pick);save();
  dq={ids:pick,i:0,pts:0};dqRender();
}
function dqRender(){
  const it=DQ[dq.ids[dq.i]];
  $('#page').innerHTML=`<div class="bhead"><span class="tag" style="color:#1f5f9e">${ic('chat')} أسئلة مباشرة · ${UNITS[it.u]}</span><span class="muted">سؤال ${dq.i+1} من ${dq.ids.length} · ${dq.pts} نقطة</span><button class="btn ghost sm" id="bk">إنهاء</button></div>
  <div class="q">${fr(it.q)}</div><div id="hb"></div>
  <textarea id="ans" placeholder="اكتب إجابتك هنا بكلماتك… (يمكنك الكتابة بالعربية أو الفرنسية)"></textarea>
  <div class="foot" style="justify-content:space-between"><button class="btn ghost sm" id="hint">${ic('lamp')} تلميح</button><button class="btn teal" id="cmp" disabled>قارن بالإجابة النموذجية</button></div><div id="mdl"></div>`;
  const a=$('#ans'),c=$('#cmp');a.oninput=()=>c.disabled=a.value.trim().length<3;a.focus({preventScroll:true});
  $('#hint').onclick=()=>{$('#hb').innerHTML=`<div class="hintbox"><b>تلميح:</b> ${esc(it.h)}</div>`;$('#hint').disabled=true;sfx('flip')};
  c.onclick=()=>{a.disabled=true;c.disabled=true;$('#hint').disabled=true;sfx('flip');
    $('#mdl').innerHTML=`<div class="yours"><b>إجابتك:</b>\n${esc(a.value.trim())}</div><div class="dqm"><h4>${ic('lamp')} الإجابة النموذجية</h4>${fr(it.a)}</div>
    <p class="muted" style="margin:14px 0 0">قيّم إجابتك بصدق:</p><div class="grade"><button data-g="10">أصبت ✓</button><button data-g="5">جزئيا</button><button data-g="0">فاتني الكثير</button></div>`;
    a.style.display='none';
    document.querySelectorAll('.grade button').forEach(b=>b.onclick=()=>{const g=+b.dataset.g;dq.pts+=g;P.score+=g;save();hud();sfx(g?'ok':'tap');dq.i++;dq.i<dq.ids.length?dqRender():dqEnd()});
    $('#mdl').scrollIntoView({behavior:'smooth',block:'start'})};
  $('#bk').onclick=dqEnd;show('s-page');
}
function dqEnd(){const n=dq.i||0;
  $('#page').innerHTML=`<div class="res"><span class="tag" style="color:#1f5f9e">أسئلة مباشرة</span><div class="big" style="margin-top:18px">${dq.pts}</div><p class="muted">نقطة في ${n} ${n===1?'سؤال':'أسئلة'} · كل جولة تختار 15 سؤالا لم تظهر بعد حتى ينتهي البنك (${DQ.length} سؤالا).</p>
  <div class="row"><button class="btn" id="nw">جولة جديدة من 15</button><button class="btn ghost" id="hm">قاعة التدريب</button></div></div>`;
  if(dq.pts>=n*8&&n)confetti();
  $('#nw').onclick=dqStart;$('#hm').onclick=()=>{homeTab='x';renderHome()};show('s-page')}

/* ---------- GLOSSARY ---------- */
let gU=0,gQ='',gMode='list',gDeck=[],gI=0;
function renderGloss(){
  const items=GLOSS.filter(g=>!g[3]&&(!gU||g[2]===gU)&&(!gQ||g[0].includes(gQ)||g[1].toLowerCase().includes(gQ.toLowerCase())));
  $('#page').innerHTML=`<div class="bhead"><span class="tag" style="color:#2f7d4f">${ic('book')} المعجم · عربي ↔ فرنسي</span><div class="row" style="margin:0"><button class="btn ${gMode==='list'?'teal':'ghost'} sm" id="ml">قائمة</button><button class="btn ${gMode==='cards'?'teal':'ghost'} sm" id="mc">بطاقات الحفظ</button><button class="btn ghost sm" id="bk">رجوع</button></div></div>
  <div class="gtools">${gMode==='list'?`<input id="gq" placeholder="ابحث بالعربية أو بالفرنسية…" value="${esc(gQ)}">`:''}</div>
  <div class="pool"><button class="chip ${!gU?'on':''}" data-gu="0">الكل</button>${Object.entries(UNITS).map(([k,v])=>`<button class="chip ${gU===+k?'on':''}" data-gu="${k}">${v}</button>`).join('')}</div>
  <div id="gbody"></div>`;
  document.querySelectorAll('[data-gu]').forEach(b=>b.onclick=()=>{gU=+b.dataset.gu;sfx('tap');gDeck=[];renderGloss()});
  $('#ml').onclick=()=>{gMode='list';renderGloss()};$('#mc').onclick=()=>{gMode='cards';gDeck=[];renderGloss()};
  $('#bk').onclick=()=>{homeTab='x';renderHome()};
  if(gMode==='list'){
    const body=()=>{const its=GLOSS.filter(g=>!g[3]&&(!gU||g[2]===gU)&&(!gQ||g[0].includes(gQ)||g[1].toLowerCase().includes(gQ.toLowerCase())));
      $('#gbody').innerHTML=its.length?`<p class="muted" style="margin:0 0 8px;font-size:14px">${its.length} مصطلحا</p><div class="glist">${its.map(g=>`<div class="gi"><span class="ar">${esc(g[0])}</span><span class="frw">${esc(g[1])}</span></div>`).join('')}</div>`:'<p class="muted">لا نتيجة. جرّب كلمة أقصر.</p>'};
    body();const q=$('#gq');q.oninput=()=>{gQ=q.value.trim();body()};
  }else{
    if(!gDeck.length){const unk=items.filter(g=>!P.glKnown.includes(g[0])),kn=items.filter(g=>P.glKnown.includes(g[0]));gDeck=[...shuf(unk),...shuf(kn)];gI=0}
    const g=gDeck[gI%gDeck.length],known=items.filter(x=>P.glKnown.includes(x[0])).length;
    $('#gbody').innerHTML=`<p class="muted" style="text-align:center;margin:0">اضغط البطاقة لقلبها · تعرف ${known} من ${items.length}</p>
    <div class="flash" id="fc"><div class="in"><div class="face front"><div>${esc(g[0])}<small>${UNITS[g[2]]}</small></div></div><div class="face back"><div>${esc(g[1])}</div></div></div></div>
    <div class="row"><button class="btn ghost" id="rv">أراجعها لاحقا</button><button class="btn teal" id="kn">أعرفها ✓</button></div>`;
    $('#fc').onclick=()=>{$('#fc').classList.toggle('fl');sfx('flip')};
    const nx=k=>{if(k&&!P.glKnown.includes(g[0]))P.glKnown.push(g[0]);if(!k)P.glKnown=P.glKnown.filter(x=>x!==g[0]);save();gI++;sfx(k?'ok':'tap');renderGloss()};
    $('#kn').onclick=()=>nx(true);$('#rv').onclick=()=>nx(false);
  }
  show('s-page');
}

/* ---------- START ---------- */
$('#nm').value=P.name||'';
$('#go').onclick=()=>{P.name=$('#nm').value.trim();save();audioInit();fsOn();hud();renderHome()};
$('#nm').onkeydown=e=>{if(e.key==='Enter')$('#go').click()};
document.addEventListener('keydown',e=>{
  if($('#s-brief').classList.contains('on')){if(e.key==='ArrowLeft')$('#bn')?.click();if(e.key==='ArrowRight')$('#bp')?.click()}
  if(e.key==='Enter'&&$('#nx')&&document.activeElement!==$('#nx')&&$('#s-ex').classList.contains('on'))$('#nx').click()});
hud();applyFr();
}
