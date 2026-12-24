/* ONCHAIN v3: нити паутины между блоками, свет в стекле, паук за мышкой */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
/* вход / кабинет */
try{if(localStorage.getItem('oc_web')){const e=$('#enter');e.textContent='Кабинет'}}catch(_){}
/* окно журнала: масштаб iframe под ширину */
const win=$('#win'),ifr=win.querySelector('iframe');
function fit(){const w=win.querySelector('.scr').clientWidth;ifr.style.transform='scale('+w/1600+')'}
fit();addEventListener('resize',fit);
/* свет в стеклянных карточках */
$$('.gc,.shot').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--x',(e.clientX-r.left)+'px');c.style.setProperty('--y',(e.clientY-r.top)+'px')}));
/* паук: за мышкой и дыхание */
const sp=$('#hv'),hi=$('#heroi'),cr=$('#crawl'),fr=$$('#crawl img');let fcur=0;let mx=0,my=0,qx=0,qy=0,t0=performance.now();
if(!touch&&!RM)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
/* нити */
const cv=$('#threads'),g=cv.getContext('2d');let W,H,D,E=[],N=[],F=[],mouse={x:-1e4,y:-1e4},docH=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
document.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-1e4});
function rect(el){const r=el.getBoundingClientRect();return{l:r.left,r:r.right,t:r.top+scrollY,b:r.bottom+scrollY}}
function edge(a,b,sag){E.push({a,b,sag:sag==null?rnd(.05,.14):sag,ox:0,oy:0,vx:0,vy:0})}
function build(){D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;docH=document.documentElement.scrollHeight;
 E=[];N=[];F=[];const node=(x,y)=>{const n={x,y};N.push(n);return n};
 const groups=[['.grid3 .gc'],['.grid4:not(.plans) .gc'],['.plans .gc']];
 for(const [sel] of groups){const cs=$$(sel).map(rect);if(!cs.length)continue;
  const rows=[];cs.forEach(c=>{let r=rows.find(r=>Math.abs(r[0].t-c.t)<8);if(r)r.push(c);else rows.push([c])});
  const grid=rows.map(r=>r.sort((a,b)=>a.l-b.l).map(c=>({tl:node(c.l,c.t),tr:node(c.r,c.t),bl:node(c.l,c.b),br:node(c.r,c.b),c})));
  grid.forEach((row,ri)=>{row.forEach((c,ci)=>{
    if(row[ci+1]){edge(c.tr,row[ci+1].tl);edge(c.br,row[ci+1].bl)}
    if(grid[ri+1]&&grid[ri+1][ci])edge(c.bl,grid[ri+1][ci].tl,.03),edge(c.br,grid[ri+1][ci].tr,.03)});
   const f=row[0],l=row[row.length-1];
   edge(node(-20,f.tl.y-rnd(60,150)),f.tl,.08);edge(node(-20,f.bl.y+rnd(40,120)),f.bl,.08);
   edge(node(W+20,l.tr.y-rnd(60,150)),l.tr,.08);edge(node(W+20,l.br.y+rnd(40,120)),l.br,.08)})}
 /* галерея и окно журнала */
 const sh=$$('.shot').map(rect);sh.forEach((c,i)=>{const a=node(c.l,c.t),b=node(c.r,c.b);edge(node(i%2?W+20:-20,c.t-rnd(50,110)),i%2?node(c.r,c.t):a,.08)});
 const w=rect(win);const wl=node(w.l,w.t+34),wr=node(w.r,w.t+34);edge(node(-20,w.t-40),wl,.08);edge(node(W+20,w.t-60),wr,.08);
 /* заголовки секций тянутся к краю */
 $$('.sec h2').forEach((h,i)=>{const r=rect(h);edge(node(i%2?W+20:-20,r.t-rnd(30,90)),node(i%2?r.r+16:r.l-16,r.b-rnd(0,20)),.1)});
 /* уголки-паутинки на краях */
 $$('.sec').forEach((s,i)=>{const r=rect(s);F.push({x:i%2?W:0,y:r.t+rnd(60,200),dir:i%2?-1:1,s:rnd(150,230)})});
 F.push({x:W,y:rect($('.hero')).t+120,dir:-1,s:200})}
function drawFan(f){g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=.8;const sp=7,a0=0,a1=Math.PI/2;
 for(let i=0;i<sp;i++){const a=a0+(a1-a0)*i/(sp-1);g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.x+f.dir*Math.cos(a)*f.s,f.y+Math.sin(a)*f.s);g.stroke()}
 for(let r=.28;r<=1.01;r+=.24){g.beginPath();for(let i=0;i<sp;i++){const a=a0+(a1-a0)*i/(sp-1);const px=f.x+f.dir*Math.cos(a)*f.s*r,py=f.y+Math.sin(a)*f.s*r;
  if(i){const am=a-(a1-a0)/(sp-1)/2;g.quadraticCurveTo(f.x+f.dir*Math.cos(am)*f.s*r*.93,f.y+Math.sin(am)*f.s*r*.93,px,py)}else g.moveTo(px,py)}g.stroke()}}
let last=performance.now();
function frame(t){requestAnimationFrame(frame);const sy=scrollY,dt=Math.min(.04,(t-last)/1000);last=t;
 /* паук */
 qx+=(mx-qx)*.06;qy+=(my-qy)*.06;const T=Math.max(0,(t-t0)/1000);
 if(cr&&!RM){/* паук ходит по паутине: вперёд, разворот, назад */
  const P=16,u=(T%P),ez=x=>x<0?0:x>1?1:x*x*(3-2*x);let dist=0,rot=0;
  const seg=(a,b)=>ez((u-a)/(b-a));
  const w1=seg(0,4.5),w2=seg(8,12.5);dist=w1-w2;rot=180*(seg(5.5,7.2)-seg(13.3,15));
  const L=hi.offsetWidth*.075*dist;
  let f=0;const moving=(u<4.6)||(u>8&&u<12.6)||(u>5.5&&u<7.2)||(u>13.3&&u<15);
  if(moving)f=Math.floor(T*7)%8;
  if(f!==fcur){fr[fcur].classList.remove('on');fr[f].classList.add('on');fcur=f}
  cr.style.transform=`translate(0,${(-L).toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(.5)`;
 }else if(cr){cr.style.transform='scale(.5)'}
 sp.style.transform=`translate3d(${(qx*-26).toFixed(1)}px,${(qy*-18+Math.sin(T*.9)*5).toFixed(1)}px,0) rotate(${(qx*3.2+Math.sin(T*.5)*.6).toFixed(2)}deg) scale(1.02)`;
 /* нити */
 g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
 for(const f of F){if(f.y<sy-300||f.y>sy+H+300)continue;g.save();g.translate(0,-sy);drawFan(f);g.restore()}
 g.lineWidth=1;
 for(const e of E){const ax=e.a.x,ay=e.a.y-sy,bx=e.b.x,by=e.b.y-sy;if(Math.max(ay,by)<-40||Math.min(ay,by)>H+40)continue;
  const mxp=(ax+bx)/2,myp=(ay+by)/2,len=Math.hypot(bx-ax,by-ay),sag=len*e.sag;
  const cx=mxp+e.ox,cy=myp+sag+e.oy;
  /* пружина: мышь рядом толкает нить */
  const qxm=.25*ax+.5*cx+.25*bx,qym=.25*ay+.5*cy+.25*by,dx=qxm-mouse.x,dy=qym-mouse.y,d=Math.hypot(dx,dy);
  let near=0;if(d<190){near=1-d/190;e.vx+=dx/(d||1)*near*.9;e.vy+=dy/(d||1)*near*.9}
  e.vx+=-e.ox*.06;e.vy+=-e.oy*.06;e.vx*=.88;e.vy*=.88;e.ox+=e.vx;e.oy+=e.vy;
  const al=.2+near*near*.5+.035*Math.sin(T*.7+e.sag*30);
  g.strokeStyle=`rgba(236,236,242,${al.toFixed(3)})`;g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(cx,cy,bx,by);g.stroke()}
 for(const n of N){const y=n.y-sy;if(y<-20||y>H+20)continue;const d=Math.hypot(n.x-mouse.x,y-mouse.y),k=d<150?1-d/150:0;
  g.fillStyle=`rgba(255,255,255,${(.5+k*.5).toFixed(2)})`;g.beginPath();g.arc(n.x,y,2+k*2.2,0,6.283);g.fill();
  if(k>.05){const gr=g.createRadialGradient(n.x,y,0,n.x,y,26);gr.addColorStop(0,`rgba(255,255,255,${(k*.35).toFixed(2)})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(n.x-26,y-26,52,52)}}
}
let bt;const lay=()=>{clearTimeout(bt);bt=setTimeout(build,120)};
addEventListener('resize',lay);addEventListener('load',()=>{build();setTimeout(build,600)});
if('ResizeObserver'in window)new ResizeObserver(lay).observe(document.body);
build();requestAnimationFrame(frame);
})();
