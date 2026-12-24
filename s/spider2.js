/* ONCHAIN: паук из Blender. Висит на нити, поворачивается к курсору, пугается, если подвести мышь вплотную. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const C=Object.assign({x:.9,px:null,min:.16,max:.42,size:150,z:40,shy:true},window.OC_SP||{});
const FR=48,COLS=8,CW=400,CH=500,TOP=.22; /* TOP: где на кадре брюшко (точка крепления нити), доля высоты */
const wrap=document.createElement('div');wrap.className='sp2';wrap.setAttribute('aria-hidden','true');
wrap.innerHTML='<i class="th"></i><b class="bd"></b>';document.body.appendChild(wrap);
const th=wrap.querySelector('.th'),bd=wrap.querySelector('.bd');
const st=document.createElement('style');st.textContent=`.sp2{position:fixed;left:0;top:0;width:0;height:0;z-index:${C.z};pointer-events:none}
.sp2 .th{position:absolute;left:0;top:0;width:1px;background:linear-gradient(rgba(230,201,143,.0),rgba(230,201,143,.55) 30%,rgba(240,225,190,.8));transform-origin:0 0}
.sp2 .bd{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;background:url(s/sp/sheet.webp?v=2) 0 0/${COLS*100}% ${Math.ceil(FR/COLS)*100}% no-repeat;filter:drop-shadow(0 18px 24px rgba(0,0,0,.65));transform-origin:50% ${TOP*100}%}`;
document.head.appendChild(st);
let W,H,ax,len,tlen,ang=0,av=0,yaw=0,tyaw=0,mx=-1e4,my=-1e4,lastS=scrollY,sv=0,scared=0,spin=0,t0=performance.now();
const sz=()=>{W=innerWidth;H=innerHeight;const s=C.size*(W<820?.7:1);bd.style.width=s+'px';bd.style.height=s*CH/CW+'px';ax=C.px!=null?C.px:W*C.x};
sz();addEventListener('resize',sz);len=tlen=H*C.min;
if(!touch)addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
bd.addEventListener('click',()=>{spin=1;av+=.06;tlen=Math.min(H*C.max,len+H*.08);window.OCWeb&&OCWeb.pluck(sx,sy)});
let sx=0,sy=0;
function frame(i){i=((Math.round(i)%FR)+FR)%FR;const c=i%COLS,r=Math.floor(i/COLS),R=Math.ceil(FR/COLS);bd.style.backgroundPosition=`${c/(COLS-1)*100}% ${R>1?r/(R-1)*100:0}%`}
function tick(t){const dt=Math.min(.05,(t-(tick.l||t))/1000)||.016;tick.l=t;const T=(t-t0)/1000;
 /* длина нити: медленно ходит вверх-вниз от прокрутки */
 const s=scrollY;sv=sv*.85+(s-lastS)*.15;lastS=s;
 if(!scared)tlen=H*(C.min+(C.max-C.min)*(.5+.5*Math.sin(s/H*1.1+.6)));
 /* мышь вплотную — пугается и убегает вверх по нити */
 const bx=ax+Math.sin(ang)*len,by=Math.cos(ang)*len,dx=mx-bx,dy=my-(by+20),d=Math.hypot(dx,dy);
 if(C.shy&&d<110&&!scared){scared=1.6;tlen=Math.max(30,len-H*.18);av+=(dx>0?-1:1)*.04}
 if(scared){scared=Math.max(0,scared-dt);if(!scared)tlen=H*C.min}
 len+=(tlen-len)*(scared?.18:.035);
 /* маятник: качается от прокрутки и от мыши рядом */
 const g=9.8*60/Math.max(80,len);av+=(-g*Math.sin(ang)*dt*dt*60)-sv*.00004*(RM?0:1);
 if(d<260&&!scared)av+=(dx>0?-1:1)*.0006*(1-d/260);
 av*=.985;ang+=av;ang=Math.max(-.6,Math.min(.6,ang));if(RM){ang=0;av=0}
 /* поворот к курсору */
 if(mx>-1e3){const k=Math.max(-1,Math.min(1,(mx-bx)/420));tyaw=-k*FR*.25}else tyaw=Math.sin(T*.25)*FR*.12;
 if(spin){spin=Math.max(0,spin-dt*.9);yaw+=FR*dt*2.2*spin}
 const dyaw=((tyaw-yaw)%FR+FR*1.5)%FR-FR/2;yaw+=dyaw*.06;
 frame(yaw);
 sx=ax+Math.sin(ang)*len;sy=Math.cos(ang)*len;
 const w=bd.offsetWidth,h=bd.offsetHeight,br=1+Math.sin(T*2.1)*.008;
 th.style.height=len+'px';th.style.transform=`translate(${ax}px,0) rotate(${-ang}rad)`;
 bd.style.transform=`translate(${sx-w/2}px,${sy-h*TOP}px) rotate(${-ang*.9}rad) scale(${br})`;
 requestAnimationFrame(tick)}
const im=new Image();im.onload=()=>requestAnimationFrame(tick);im.src='s/sp/sheet.webp?v=2';
window.OCSpider={celebrate(){spin=1;av+=.05},drop(){tlen=Math.min(H*C.max,len+H*.15)}};
})();
