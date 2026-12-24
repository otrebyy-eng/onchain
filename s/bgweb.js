/* ONCHAIN: живая паутина на фоне. Нити тянутся к курсору, клик дёргает паутину волной. */
(()=>{
const cv=document.getElementById('webcv');if(!cv)return;
const g=cv.getContext('2d'),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const cfg=Object.assign({cx:.5,cy:.42,spokes:30,alpha:.075,reach:230,pull:.34},window.OC_WEB||{});
let W,H,D,N=[],S=0,R=0,mx=-1e4,my=-1e4,tmx=-1e4,tmy=-1e4,on=false,energy=1,scrollRot=0,ripples=[];
function build(){D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;
 const cx=W*cfg.cx,cy=H*cfg.cy,maxR=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))*1.08;S=cfg.spokes;N=[];
 const radii=[];for(let r=26;r<maxR;r*=1.16)radii.push(r);R=radii.length;
 for(let j=0;j<R;j++)for(let i=0;i<S;i++){const a=i/S*Math.PI*2+(j%2)*.012,q=radii[j]*(1-.045*Math.sin(i*2.3+j*.7));
  const x=cx+Math.cos(a)*q,y=cy+Math.sin(a)*q;N.push({ox:x,oy:y,x,y,vx:0,vy:0,a,q})}
 N.cx=cx;N.cy=cy;energy=1}
function step(){
 mx+=(tmx-mx)*.25;my+=(tmy-my)*.25;const reach=cfg.reach,r2=reach*reach;let e=0;const now=performance.now();
 for(const n of N){let tx=n.ox,ty=n.oy;
  if(on){const dx=mx-n.ox,dy=my-n.oy,d2=dx*dx+dy*dy;if(d2<r2){const f=(1-Math.sqrt(d2)/reach);const k=f*f*cfg.pull;tx+=dx*k;ty+=dy*k}}
  for(const rp of ripples){const t=(now-rp.t)/1000,dx=n.ox-rp.x,dy=n.oy-rp.y,d=Math.hypot(dx,dy)||1,front=t*900,w=d-front;
   if(Math.abs(w)<120){const amp=Math.cos(w/120*Math.PI/2)*14*Math.max(0,1-t/1.6);tx+=dx/d*amp;ty+=dy/d*amp}}
  n.vx=(n.vx+(tx-n.x)*.09)*.82;n.vy=(n.vy+(ty-n.y)*.09)*.82;n.x+=n.vx;n.y+=n.vy;e+=Math.abs(n.vx)+Math.abs(n.vy)}
 ripples=ripples.filter(r=>now-r.t<1700);return e}
function draw(){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);g.lineWidth=.7;
 const base=cfg.alpha,reach=cfg.reach*1.6;
 const lit=(x,y)=>{if(!on)return base;const d=Math.hypot(x-mx,y-my);return d<reach?base+(1-d/reach)**2*.5:base};
 const seg=(a,b)=>{const al=lit((a.x+b.x)/2,(a.y+b.y)/2);g.strokeStyle=`rgba(214,180,112,${al.toFixed(3)})`;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()};
 const c={x:N.cx,y:N.cy};
 for(let i=0;i<S;i++){seg(c,N[i]);for(let j=1;j<R;j++)seg(N[(j-1)*S+i],N[j*S+i])}
 for(let j=0;j<R;j++)for(let i=0;i<S;i++)seg(N[j*S+i],N[j*S+(i+1)%S]);
 if(on){const gr=g.createRadialGradient(mx,my,0,mx,my,160);gr.addColorStop(0,'rgba(230,201,143,.07)');gr.addColorStop(1,'rgba(230,201,143,0)');g.fillStyle=gr;g.fillRect(mx-160,my-160,320,320)}}
let last=0;
function loop(t){const e=step();if(e>.02||energy>0||ripples.length){draw();energy=Math.max(0,energy-1)}requestAnimationFrame(loop)}
addEventListener('resize',build);
if(!touch){addEventListener('pointermove',ev=>{tmx=ev.clientX;tmy=ev.clientY;if(!on){mx=tmx;my=tmy}on=true;energy=2},{passive:true});
 document.addEventListener('pointerleave',()=>{on=false;energy=30});
 addEventListener('pointerdown',ev=>{if(ev.target.closest('a,button,input,textarea,select,iframe,.fc,.plan,.rc'))return;ripples.push({x:ev.clientX,y:ev.clientY,t:performance.now()})},{passive:true})}
window.OCWeb={pluck(x,y){ripples.push({x:x??W/2,y:y??H/2,t:performance.now()})}};
build();if(RM){draw();return}requestAnimationFrame(loop);
})();
