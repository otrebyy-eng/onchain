/* ONCHAIN: листание по шагам, точки-навигация, свет за мышкой, кликабельные блоки */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ---------- шаги ---------- */
const PLAN={intro:{l:'ONCHAIN'},hero:{l:'Начало',p:[0,.42,.76]},inside:{l:'Журнал',p:[.42]},tunnel:{l:'Внутри',p:[.06,.6]},
 feat:{l:'Возможности',p:[0,1,2,3,4,5,6].map(i=>.04+.92*i/6)},ranks:{l:'Ранги'},plans:{l:'Тарифы',p:[0,1,2,3].map(i=>.08+.84*i/3)},faq:{l:'Вопросы'},cta:{l:'Заходи'}};
let ST=[],cur=0,anim=null;
function build(){ST=[];const vh=innerHeight,max=document.documentElement.scrollHeight-vh;
 for(const id in PLAN){const el=document.getElementById(id);if(!el)continue;const top=el.offsetTop,h=el.offsetHeight,P=PLAN[id];
  if(P.p){const len=h-vh;P.p.forEach((p,i)=>ST.push({y:top+len*p,id,i}))}
  else if(h<=vh*1.05)ST.push({y:top-(vh-h)/2,id,i:0});
  else{let i=0;for(let y=top;y<top+h-vh*.6;y+=vh*.8)ST.push({y,id,i:i++})}}
 const f=$('.foot');if(f)ST.push({y:max,id:'foot',i:0});
 ST.forEach(s=>s.y=Math.round(clamp(s.y,0,max)));ST=ST.filter((s,i)=>!i||s.y-ST[i-1].y>8);
 cur=nearest();dots()}
function nearest(){let b=0,bd=1e9;ST.forEach((s,i)=>{const d=Math.abs(s.y-scrollY);if(d<bd){bd=d;b=i}});return b}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function go(i,instant){i=clamp(i,0,ST.length-1);cur=i;paintDots();const y0=scrollY,y1=ST[i].y,dist=Math.abs(y1-y0);
 if(anim)cancelAnimationFrame(anim.r);if(RM||instant||dist<2){scrollTo(0,y1);anim=null;return}
 const dur=clamp(650+dist/innerHeight*260,750,1500),t0=performance.now();anim={r:0,end:t0+dur};
 const f=t=>{const k=clamp((t-t0)/dur,0,1);scrollTo(0,y0+(y1-y0)*ease(k));if(k<1)anim.r=requestAnimationFrame(f);else anim=null};anim.r=requestAnimationFrame(f)}
const next=d=>go(cur+d);
/* колесо: одно движение = один шаг, инерцию тачпада гасим */
let lastW=0,locked=false;
function canScrollInside(el,dy){for(;el&&el!==document.body;el=el.parentElement){const cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+2){if(dy>0?el.scrollTop+el.clientHeight<el.scrollHeight-1:el.scrollTop>0)return true}}return false}
function onWheel(e,fromFrame){if(e.ctrlKey)return;if(!fromFrame&&canScrollInside(e.target,e.deltaY))return;e.preventDefault();
 const now=performance.now(),gap=now-lastW;lastW=now;if(locked&&!anim&&gap>200)locked=false;
 const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:0;if(locked||Math.abs(d)<3)return;locked=true;next(d>0?1:-1)}
addEventListener('wheel',e=>onWheel(e,false),{passive:false});
/* колесо внутри демо-журнала тоже листает страницу */
const ifr=$('#frame iframe');if(ifr)ifr.addEventListener('load',()=>{try{ifr.contentWindow.addEventListener('wheel',e=>{const w=ifr.contentWindow;let el=e.target;for(;el&&el.nodeType===1;el=el.parentElement){const cs=w.getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+2&&(e.deltaY>0?el.scrollTop+el.clientHeight<el.scrollHeight-1:el.scrollTop>0))return}onWheel(e,true)},{passive:false})}catch(_){}});
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))return;const k=e.key;
 if(k==='ArrowDown'||k==='PageDown'||(k===' '&&!e.shiftKey)){e.preventDefault();next(1)}else if(k==='ArrowUp'||k==='PageUp'||(k===' '&&e.shiftKey)){e.preventDefault();next(-1)}
 else if(k==='Home'){e.preventDefault();go(0)}else if(k==='End'){e.preventDefault();go(ST.length-1)}});
/* свайп на телефоне */
let ty=null,tx=null,tt=0;addEventListener('touchstart',e=>{const t=e.touches[0];ty=t.clientY;tx=t.clientX;tt=performance.now()},{passive:true});
addEventListener('touchmove',e=>{if(ty!==null&&!canScrollInside(e.target,ty-e.touches[0].clientY))e.preventDefault()},{passive:false});
addEventListener('touchend',e=>{if(ty===null)return;const t=e.changedTouches[0],dy=ty-t.clientY,dx=tx-t.clientX;ty=null;if(Math.abs(dy)>36&&Math.abs(dy)>Math.abs(dx)&&!canScrollInside(e.target,dy))next(dy>0?1:-1)},{passive:true});
/* если человек тащит полосу прокрутки — доводим до ближайшего шага */
let sT=0;addEventListener('scroll',()=>{if(anim)return;clearTimeout(sT);sT=setTimeout(()=>{if(anim)return;const n=nearest();cur=n;paintDots();if(Math.abs(ST[n].y-scrollY)>4&&performance.now()-lastW>300)go(n)},160)},{passive:true});
/* ссылки-якоря ведут на первый шаг раздела */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1),i=ST.findIndex(s=>s.id===id);if(i<0)return;e.preventDefault();go(i)});
/* ---------- точки справа ---------- */
const nav=document.createElement('nav');nav.className='dots';nav.setAttribute('aria-label','Шаги');document.body.appendChild(nav);
function dots(){let h='',prev='';ST.forEach((s,i)=>{const P=PLAN[s.id],l=P?P.l:'Конец';if(s.id!==prev&&prev)h+='<i class="gap"></i>';
  h+=`<button type="button" data-i="${i}" aria-label="${l}${s.i?' · '+(s.i+1):''}"><span>${s.i===0?l:''}</span></button>`;prev=s.id});
 nav.innerHTML=h;paintDots()}
function paintDots(){const id=ST[cur]&&ST[cur].id;$$('.dots button').forEach((b,i)=>{b.classList.toggle('on',i===cur);b.classList.toggle('grp',ST[i].id===id)})}
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)});
/* ---------- свет и наклон за мышкой на первом экране ---------- */
const hero=$('#hero .stick'),seq=$('#seq'),glare=$('#glare');let pmx=0,pmy=0,qx=0,qy=0;
if(!matchMedia('(pointer:coarse)').matches&&!RM){addEventListener('pointermove',e=>{pmx=e.clientX/innerWidth-.5;pmy=e.clientY/innerHeight-.5;if(glare){glare.style.setProperty('--mx',e.clientX+'px');glare.style.setProperty('--my',e.clientY+'px')}},{passive:true});
 (function f(){qx+=(pmx-qx)*.06;qy+=(pmy-qy)*.06;const w=$('#par');if(w)w.style.transform=`translate3d(${(-qx*22).toFixed(2)}px,${(-qy*14).toFixed(2)}px,0) scale(1.04) rotateY(${(qx*1.6).toFixed(3)}deg) rotateX(${(-qy*1.2).toFixed(3)}deg)`;requestAnimationFrame(f)})()}
/* ---------- кликабельные блоки ---------- */
const CAB='cabinet.html';
const FEAT=['journal','journal','journal','base','wallets','calls','journal'];
$$('.fc').forEach((c,i)=>{c.tabIndex=0;c.setAttribute('role','link');c.insertAdjacentHTML('beforeend','<span class="open">Открыть в кабинете</span>');
 const act=()=>{const k=ST.findIndex(s=>s.id==='feat'&&s.i===i);if(k>=0&&k!==cur){go(k);return}location.href=CAB+'#'+FEAT[i]};
 c.addEventListener('click',act);c.addEventListener('keydown',e=>{if(e.key==='Enter')act()})});
$$('.rc').forEach(c=>{c.tabIndex=0;c.setAttribute('role','link');const a=()=>location.href=CAB+'#journal';c.addEventListener('click',a);c.addEventListener('keydown',e=>{if(e.key==='Enter')a()})});
const PL=['journal','silver','gold','diamond'];
$$('.plan').forEach((c,i)=>{c.tabIndex=0;c.setAttribute('role','link');if(!c.querySelector('.btn'))c.insertAdjacentHTML('beforeend','<span class="btn gold buy">Оформить '+c.querySelector('h3').textContent+'</span>');
 const a=()=>{const k=ST.findIndex(s=>s.id==='plans'&&s.i===i);if(k>=0&&k!==cur){go(k);return}location.href=CAB+'#pay-'+PL[i]};c.addEventListener('click',a);c.addEventListener('keydown',e=>{if(e.key==='Enter')a()})});
$$('#tunnel .tile').forEach(t=>t.style.cursor='default');
addEventListener('resize',()=>{clearTimeout(build.t);build.t=setTimeout(()=>{build();go(cur,true)},150)});
addEventListener('load',()=>{build()});build();
})();
