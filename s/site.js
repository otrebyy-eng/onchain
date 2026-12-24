window.OC_SPIDER=innerWidth>820?{side:.9,minLen:.12,maxLen:.42,scale:.95,z:45,rmin:.74,rmax:.96}:{side:.9,minLen:.08,maxLen:.2,scale:.55,z:45,roam:false};

(()=>{
const N=48,SCR=[[0.3446, 0.3949], [0.6554, 0.3949], [0.6613, 0.7398], [0.3387, 0.7398]],RM=matchMedia('(prefers-reduced-motion:reduce)').matches,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
/* frames */
const F=[];let got=0;
for(let i=0;i<N;i++){const im=new Image();im.onload=()=>{got++;$('#lb').style.width=got/N*100+'%';if(got===N){$('#load').style.opacity=0;setTimeout(()=>$('#load').remove(),900);draw(true)}};im.src='s/seq/f'+String(i).padStart(2,'0')+'.jpg';F[i]=im}
const cv=$('#seq'),g=cv.getContext('2d');let W,H,dpr;
function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;fitFrame();buildTunnel();draw(true)}
let lastI=-1,lastS=-1;
function draw(force){const p=heroP,i=Math.round(clamp(p/.86,0,1)*(N-1));const im=F[i];if(!im||!im.complete)return;
 if(!force&&i===lastI)return;lastI=i;
 const iw=im.naturalWidth,ih=im.naturalHeight,s=Math.max(W/iw,H/ih);g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);g.drawImage(im,(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s)}
/* zoom into screen at the end of hero */
function heroZoom(p){const k=sm(.86,1,p);if(k<=0){cv.style.transform='';cv.style.opacity=1;return}
 const iw=1280,ih=720,s=Math.max(W/iw,H/ih),ox=(W-iw*s)/2,oy=(H-ih*s)/2;const pts=SCR.map(q=>[ox+q[0]*iw*s,oy+q[1]*ih*s]);
 const cx=(pts[0][0]+pts[1][0]+pts[2][0]+pts[3][0])/4,cy=(pts[0][1]+pts[1][1]+pts[2][1]+pts[3][1])/4,w=Math.max(pts[1][0]-pts[0][0],pts[2][0]-pts[3][0]);
 const target=Math.min(W*.86,1500)/w;const z=lerp(1,target,k);
 cv.style.transform=`translate(${(W/2-cx)*k}px,${(H/2-cy)*k}px) scale(${z})`;cv.style.transformOrigin=`${cx}px ${cy}px`;cv.style.opacity=1-sm(.975,1,p)*.8}
/* journal frame */
function fitFrame(){const f=$('#frame'),ifr=f.querySelector('iframe');const w=f.clientWidth;ifr.style.transform=`scale(${w/1600})`}
/* tunnel */
const TILES=[['img','cal'],['t','Call Bot','Коллы от проверенных девов прямо в группу'],['img','stats'],['n','Ранг месяца','Малыш, Вдова, Золотой, Алмазный','100 SOL'],['img','devs'],['t','База кошельков','Кошельки девов и аккаунты X для Gold'],['img','card'],['t','Закрытая группа','Общий чат, объявления, коллы'],['img','stats2'],['n','Винрейт','считается сам по каждому дню','56%'],['img','devs2'],['t','Авто-учёт','Подключи кошелёк, и прибыль по дням подставится сама'],['t','Карточка результата','Месяц или день, своим фоном, в один клик'],['n','Месяц в плюсе','пример из журнала','+12.7 SOL']];
let tiles=[];
function buildTunnel(){const w=$('#world');if(w.childElementCount)return;const rings=7,per=6;
 for(let r=0;r<rings;r++)for(let k=0;k<per;k++){const d=TILES[(r*per+k)%TILES.length];const el=document.createElement('div');el.className='tile'+(d[0]==='img'?'':' t');
  el.innerHTML=d[0]==='img'?`<img src="s/img/${d[1]}.jpg" alt="" loading="lazy">`:d[0]==='n'?`<span>${d[1]}</span><em>${d[3]}</em><span>${d[2]}</span>`:`<b>${d[1]}</b><span>${d[2]}</span>`;
  w.appendChild(el);tiles.push({el,r,k,per})}}
function tunnel(p){const R=Math.min(innerWidth,1400)*.5,gap=820,z=lerp(-1200,6*gap+400,p),rot=p*70;
 $('#world').style.transform=`translateZ(${z}px) rotateZ(${rot}deg)`;
 for(const t of tiles){const a=(t.k/t.per)*360+t.r*30,zz=-t.r*gap;t.el.style.transform=`rotateZ(${a}deg) translateY(${-R}px) translateZ(${zz}px) rotateX(-58deg)`;
  const dz=zz+z;t.el.style.opacity=clamp(1-(dz-300)/600,0,1)*clamp((dz+5200)/1800,0,1)}
 $('#tcap').style.opacity=1-sm(.05,.25,p);$('.tglow').style.opacity=.6+.4*Math.sin(p*9)}
/* plans wheel */
const plans=$$('.plan');
function wheel(p){const n=plans.length,R=Math.min(innerWidth*.42,520),a=lerp(25,-(n-1)*360/n-25,sm(.08,.92,p));
 $('#wheel').style.transform=`translateZ(${-R}px) rotateY(${a}deg)`;
 plans.forEach((el,i)=>{const ang=i*360/n;el.style.transform=`rotateY(${ang}deg) translateZ(${R}px)`;const rel=((ang+a)%360+540)%360-180;el.classList.toggle('on',Math.abs(rel)<45);el.style.opacity=clamp(1-Math.abs(rel)/150,.15,1)})}
/* cta web */
{const gw=$('#webg');let s='';const cx=500,cy=500;for(let i=0;i<24;i++){const a=i/24*Math.PI*2;s+=`<path d="M${cx} ${cy}L${cx+Math.cos(a)*760} ${cy+Math.sin(a)*760}"/>`}
 for(let r=30;r<760;r*=1.22){let d='';for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,q=r*(1-.05*Math.sin(i*2.1));d+=(i?'L':'M')+(cx+Math.cos(a)*q).toFixed(1)+' '+(cy+Math.sin(a)*q).toFixed(1)}s+=`<path d="${d}"/>`}gw.innerHTML=s}

/* features: horizontal track driven by vertical scroll */
const track=$('#track'),fcs=$$('.fc');let fP=0;
function feat(p){if(!track)return;const max=track.scrollWidth-innerWidth+innerWidth*.06;track.style.transform=`translateX(${-max*sm(.04,.96,p)}px)`;
 const i=Math.min(fcs.length-1,Math.round(sm(.04,.96,p)*(fcs.length-1)));$('#fcount').textContent=String(i+1).padStart(2,'0')+' / '+String(fcs.length).padStart(2,'0')}
fcs.forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--x',x*100+'%');c.style.setProperty('--y',y*100+'%');if(!RM)c.style.transform=`perspective(1600px) rotateY(${(x-.5)*5}deg) rotateX(${(.5-y)*4}deg)`});c.addEventListener('pointerleave',()=>{c.style.transform=''})});
/* ranks appear */
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.3});$$('.rc').forEach(r=>io.observe(r))}else $$('.rc').forEach(r=>r.classList.add('in'));
/* silk thread that follows the cursor */
(()=>{const c=$('#trail');if(!c||RM||matchMedia('(pointer:coarse)').matches)return;const g=c.getContext('2d');let pts=[],w,h,d;const rs=()=>{d=Math.min(2,devicePixelRatio||1);w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d};rs();addEventListener('resize',rs);
 addEventListener('pointermove',e=>{pts.push({x:e.clientX,y:e.clientY,t:performance.now()});if(pts.length>40)pts.shift()},{passive:true});
 (function fr(){const now=performance.now();pts=pts.filter(p=>now-p.t<700);g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);if(pts.length>2){g.lineCap='round';for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],k=1-(now-b.t)/700;g.strokeStyle=`rgba(236,226,200,${k*.35})`;g.lineWidth=k*1.2;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
  const L=pts[pts.length-1];g.fillStyle='rgba(230,201,143,.5)';g.beginPath();g.arc(L.x,L.y,1.6,0,7);g.fill()}requestAnimationFrame(fr)})()})();
/* signed in? */
try{if(localStorage.getItem('oc_web')){const e=$('#enter');e.textContent='Кабинет';e.classList.add('gold');e.classList.remove('gh')}}catch(_){}

/* scroll */
let heroP=0,sh=0,tP=0,pP=0,iP=0;
const secP=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight),0,1)};
function tick(){const th=secP($('#hero')),tt=secP($('#tunnel')),tp=secP($('#plans')),ti=secP($('#inside'));const k=RM?1:.12;
 heroP+=(th-heroP)*k;tP+=(tt-tP)*k;pP+=(tp-pP)*k;iP+=(ti-iP)*k;
 draw(false);heroZoom(heroP);
 $$('.copy').forEach(c=>{const a=+c.dataset.a,b=+c.dataset.b;c.classList.toggle('on',heroP>=a-.001&&heroP<b)});
 $('#hint').style.opacity=heroP<.03?1:0;
 $$('.prog b').forEach((b,i)=>b.style.transform=`scaleY(${clamp(heroP*4-i,0,1)})`);
 $('#nav').classList.toggle('solid',scrollY>40);
 const fz=lerp(.92,1,sm(0,.35,iP));$('#frame').style.transform=`scale(${fz})`;$('#inside .cap').style.opacity=1-sm(.6,.9,iP);
 tunnel(tP);wheel(pP);const tf=secP($('#feat'));fP+=(tf-fP)*k;feat(fP);requestAnimationFrame(tick)}
addEventListener('resize',()=>{lastI=-1;size()});size();requestAnimationFrame(tick);
addEventListener('load',fitFrame);
})();
