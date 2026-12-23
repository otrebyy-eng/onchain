/* ONCHAIN: a spider that lives on the page */
(function(){
var TAU=Math.PI*2,cl=function(x){return Math.min(1,Math.max(0,x))},mix=function(a,b,t){return a+(b-a)*t},ss=function(a,b,x){x=cl((x-a)/(b-a));return x*x*(3-2*x)};
var hash=function(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var cv=document.createElement('canvas');cv.id='ocfx';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0';document.body.prepend(cv);
var g=cv.getContext('2d'),W=0,H=0,D=1,S=0,U=0,CX=0,CY=0,mobile=false;
var A=window.OC_SPRITES||{sheet:'spider-sheet.webp',rest:'spider-rest.webp',leap:'spider-leap.webp'},IMG={},SH={},ready=0;
Object.keys(A).forEach(function(k){var i=new Image();i.onload=function(){var s=k==='sheet'?.25:.3,c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;var x=c.getContext('2d');x.filter='brightness(0) blur('+(k==='sheet'?3:5)+'px)';x.drawImage(i,0,0,c.width,c.height);SH[k]=c;IMG[k]=i;ready++};i.src=A[k]});
/* ---------- paths the spider walks ---------- */
function Path(){this.p=[];this.total=0}
Path.prototype.add=function(x,y,lay){var q=this.p[this.p.length-1];if(q)this.total+=Math.hypot(x-q.x,y-q.y)*(lay?1:.4);this.p.push({x:x,y:y,s:this.total,lay:lay})};
Path.prototype.at=function(s){var p=this.p,lo=0,hi=p.length-1;while(lo<hi){var m=(lo+hi)>>1;p[m].s<s?lo=m+1:hi=m}var b=p[lo],a=p[Math.max(0,lo-1)],d=b.s-a.s,t=d?cl((s-a.s)/d):1;return{x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),i:lo,h:Math.atan2(b.y-a.y,b.x-a.x)}};
var orb,anchors=[],NR=22;
function buildOrb(){orb=new Path();var ex=W*(mobile?.42:.36),ey=H*.38,i,n;anchors=[];
 var ang=function(i){return i/NR*TAU+(hash(i)-.5)*.11},P=function(i,r){return[CX+Math.cos(ang(i))*ex*r,CY+Math.sin(ang(i))*ey*r]};
 for(i=0;i<NR;i++){var p=P(i,.9+hash(i+40)*.16);anchors.push([p,[CX+(p[0]-CX)*3.2,CY+(p[1]-CY)*3.2]])}
 var N=10*NR,rmin=U*.7/Math.min(ex,ey),st=P(0,.92);orb.add(st[0],st[1],false);
 for(n=1;n<=N;n++){var r=mix(.92,rmin,n/N)*(1+(hash(n)-.5)*.035),a=orb.p[orb.p.length-1],ax=a.x,ay=a.y,b=P(n%NR,r);
  for(var k=1;k<=3;k++){var t=k/3,sag=1-.075*Math.sin(t*Math.PI);orb.add(CX+(mix(ax,b[0],t)-CX)*sag,CY+(mix(ay,b[1],t)-CY)*sag,true)}}}
function radials(list,x,y,grow,alpha){if(grow<=0||alpha<=0)return;g.beginPath();for(var i=0;i<list.length;i++){var t=cl(grow*1.6-i/list.length*.6);if(t>0)line(x,y,mix(x,list[i][0],t),mix(y,list[i][1],t))}silk(alpha*.8)}
var CORN=[[0,0,0],[1,0,Math.PI/2],[1,1,Math.PI],[0,1,-Math.PI/2]],webs=[null,null,null,null],ORDER=[1,3,0,2],oi=0,seed=1;
function buildCorner(k){var c=CORN[k],x0=c[0]*W,y0=c[1]*H,a0=c[2],R=mobile?W*.5:Math.min(W,H)*.36,n=6,rings=6,w=new Path(),i,j;seed+=7;
 var ang=function(i){return a0+(i/(n-1))*(Math.PI/2)*(.9)+Math.PI/40+(hash(i+seed)-.5)*.1},len=function(i){return R*(.9+hash(i*3+seed)*.3)};
 var P=function(i,f){return[x0+Math.cos(ang(i))*len(i)*f,y0+Math.sin(ang(i))*len(i)*f]};
 w.x=x0;w.y=y0;w.rad=[];for(i=0;i<n;i++)w.rad.push(P(i,1.15));
 var st=P(0,.98);w.add(st[0],st[1],false);
 for(j=rings;j>0;j--){var f=.2+.78*j/rings,fw=(rings-j)%2===0;for(i=0;i<n;i++){var m=fw?i:n-1-i,b=P(m,f*(1+(hash(j*13+i+seed)-.5)*.05)),a=w.p[w.p.length-1];
   if(i===0){w.add(b[0],b[1],false);continue}var ax=a.x,ay=a.y;for(var q=1;q<=4;q++){var t=q/4,s=1-.1*Math.sin(t*Math.PI);w.add(x0+(mix(ax,b[0],t)-x0)*s,y0+(mix(ay,b[1],t)-y0)*s,true)}}}
 w.s=0;w.born=now;return w}
/* ---------- input ---------- */
var mx=-999,my=-999,lastMove=0,shotAt=-9,lastScroll=-9,rope=[],bursts=[],now=0,prev=0;
function move(x,y){if(mx<0){rope=[];for(var i=0;i<22;i++)rope.push({x:x,y:y,px:x,py:y})}mx=x;my=y;lastMove=now}
addEventListener('pointermove',function(e){move(e.clientX,e.clientY)},{passive:true});
document.addEventListener('mouseleave',function(){mx=my=-999;rope=[]});
addEventListener('pointerdown',function(e){if(still||e.button>0)return;move(e.clientX,e.clientY);bursts.push({x:e.clientX,y:e.clientY,t:now,seed:bursts.length*31+7});if(bursts.length>5)bursts.shift()},{passive:true});
addEventListener('scroll',function(){lastScroll=now;var dy=scrollY-sy;sy=scrollY;bursts.forEach(function(b){b.y-=dy})},{passive:true});var sy=scrollY;
/* ---------- the spider ---------- */
var sp={x:-200,y:-200,h:0,k:1,phase:0,lift:0,speed:0};

/* ---------- drawing ---------- */
function pull(x,y){var dx=mx-x,dy=my-y,d=Math.hypot(dx,dy);if(mx<0||d>150)return[x,y];var k=Math.pow(1-d/150,2)*.55;return[x+dx*k,y+dy*k]}
function line(ax,ay,bx,by){
 if(mx>=0){var dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,t=cl(((mx-ax)*dx+(my-ay)*dy)/l),cx=ax+dx*t,cy=ay+dy*t,d=Math.hypot(mx-cx,my-cy);
  if(d<140){var k=Math.pow(1-d/140,2)*1.1;g.moveTo(ax,ay);g.quadraticCurveTo(cx+(mx-cx)*k,cy+(my-cy)*k,bx,by);return}}
 g.moveTo(ax,ay);g.lineTo(bx,by)}
function silk(a){g.strokeStyle='rgba(120,160,255,'+(.11*a)+')';g.lineWidth=5;g.stroke();g.strokeStyle='rgba(180,208,255,'+(.22*a)+')';g.lineWidth=2.2;g.stroke();g.strokeStyle='rgba(238,245,255,'+(.78*a)+')';g.lineWidth=.8;g.stroke()}
function drawPath(w,s,alpha){if(s<=0||alpha<=0)return null;var e=w.at(s),p=w.p;g.beginPath();for(var i=1;i<=e.i;i++){if(!p[i].lay)continue;var a=p[i-1],b=i===e.i?e:p[i];line(a.x,a.y,b.x,b.y)}silk(alpha);
 for(i=13;i<e.i;i+=9){var q=p[i];if(!q.lay)continue;var tw=.5+.5*Math.sin(now*1.6+i*1.7),c=pull(q.x,q.y);g.fillStyle='rgba(225,238,255,'+(alpha*(.45+.55*tw))+')';g.beginPath();g.arc(c[0],c[1],.6+tw*1.1,0,TAU);g.fill();
  if(tw>.985){g.fillStyle='rgba(150,190,255,'+alpha*.25+')';g.beginPath();g.arc(c[0],c[1],7,0,TAU);g.fill()}}
 return e}
function cocoon(c){if(c<=0)return null;var rx=U*.62,ry=U*.98,n=Math.floor(c*520),last=[CX,CY];
 var gr=g.createRadialGradient(CX-rx*.3,CY-ry*.35,2,CX,CY,ry*1.5);gr.addColorStop(0,'rgba(244,249,255,'+.95*c+')');gr.addColorStop(.42,'rgba(160,188,240,'+.75*c+')');gr.addColorStop(.62,'rgba(80,115,190,'+.28*c+')');gr.addColorStop(1,'rgba(80,115,190,0)');
 g.fillStyle=gr;g.beginPath();g.ellipse(CX,CY,rx*1.5*mix(.45,1,c),ry*1.5*mix(.45,1,c),.12,0,TAU);g.fill();g.lineWidth=.8;
 for(var k=0;k<n;k++){var tl=(hash(k)-.5)*1.5,h=(hash(k+9)*2-1)*.92,w=rx*Math.sqrt(1-h*h)*mix(.55,1.07,cl(k/300)),y=h*ry*mix(.6,1,cl(k/300)),a0=hash(k+3)*TAU,a1=a0+1.6+hash(k+7)*2.4;
  g.strokeStyle='rgba('+(hash(k+1)>.5?'255,255,255':'170,196,240')+','+(.2+hash(k+2)*.45)+')';g.beginPath();g.ellipse(CX,CY+y,Math.max(1,w),Math.max(1,w*.34),tl*.7,a0,a1);g.stroke();
  if(k===n-1){var ct=Math.cos(tl*.7),st=Math.sin(tl*.7),ex=w*Math.cos(a1),ey=w*.34*Math.sin(a1);last=[CX+ex*ct-ey*st,CY+y+ex*st+ey*ct]}}
 return last}
var dust=[];for(var i=0;i<70;i++)dust.push({x:hash(i),y:hash(i+100),z:.3+hash(i+200)*.7,p:hash(i+300)*TAU});
function drawDust(){for(var i=0;i<dust.length;i++){var d=dust[i],x=d.x*W+Math.sin(now*.11+d.p)*30+(mx>=0?(mx-W/2)*-.02*d.z:0),y=((d.y*H-now*6*d.z-scrollY*.12*d.z)%H+H)%H;g.fillStyle='rgba(160,195,255,'+(.1+.25*d.z*(.6+.4*Math.sin(now+d.p)))+')';g.beginPath();g.arc(x,y,d.z*1.5,0,TAU);g.fill()}}
function drawRope(dt){if(mx<0||!rope.length)return;var i,p;for(i=1;i<rope.length;i++){p=rope[i];var vx=(p.x-p.px)*.9,vy=(p.y-p.py)*.9;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+dt*9}
 rope[0].x=mx;rope[0].y=my;for(var it=0;it<3;it++)for(i=1;i<rope.length;i++){var a=rope[i-1],b=rope[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(d>7){b.x=a.x+dx/d*7;b.y=a.y+dy/d*7}}
 g.beginPath();g.moveTo(mx,my);for(i=1;i<rope.length;i++)g.lineTo(rope[i].x,rope[i].y);silk(.8);g.fillStyle='rgba(235,244,255,.9)';g.beginPath();g.arc(mx,my,2.2,0,TAU);g.fill()}
function drawBursts(){for(var i=bursts.length-1;i>=0;i--){var b=bursts[i],age=now-b.t;if(age>9){bursts.splice(i,1);continue}var a=1-ss(6,9,age),fly=cl(age/.2);
  var bx=sp.x+Math.cos(sp.h)*sp.k*.2,by=sp.y+Math.sin(sp.h)*sp.k*.2;if(b.from===undefined)b.from=[bx,by];
  var tx=mix(b.from[0],b.x,fly),ty=mix(b.from[1],b.y,fly),sag=Math.sin(Math.min(age,.6)*16)*14*Math.max(0,1-age*1.4)+Math.min(26,age*14);
  g.beginPath();g.moveTo(b.from[0],b.from[1]);g.quadraticCurveTo((b.from[0]+tx)/2,(b.from[1]+ty)/2+sag,tx,ty);silk(a);
  if(age<.2)continue;var t=age-.2,gw=1-Math.exp(-t*9)*Math.cos(t*17),R=52*gw,n=11,j,k;if(R<=0)continue;
  var pt=function(j,f){var an=j/n*TAU+hash(b.seed+j)*.35,r=R*f*(.75+hash(b.seed+j*5)*.5);return pull(b.x+Math.cos(an)*r,b.y+Math.sin(an)*r)};
  g.beginPath();for(j=0;j<n;j++){var e=pt(j,1.25);g.moveTo(b.x,b.y);g.lineTo(e[0],e[1])}for(k=1;k<=4;k++){var f=k/4;for(j=0;j<n;j++){var p=pt(j,f),q=pt((j+1)%n,f);g.moveTo(p[0],p[1]);g.quadraticCurveTo(b.x+((p[0]+q[0])/2-b.x)*.86,b.y+((p[1]+q[1])/2-b.y)*.86,q[0],q[1])}}silk(a*.9);
  if(t<.35){g.fillStyle='rgba(190,215,255,'+(1-t/.35)*.2+')';g.beginPath();g.arc(b.x,b.y,8+t*90,0,TAU);g.fill()}}}
function drawSpider(){if(ready<3)return;var s=sp.k,k=sp.k/S,img,sx=0,syy=0,sw,key;
 if(sp.speed>14){key='sheet';img=IMG.sheet;var f=Math.floor(sp.phase*16)%16;sw=img.width/4;sx=(f%4)*sw;syy=Math.floor(f/4)*sw}else{key='rest';img=IMG.rest;sw=img.width;s*=1+Math.sin(now*2)*.008}
 if(!img)return;var sh=SH[key],r=sh.width/img.width,off=s*.07;
 g.save();g.translate(sp.x+off*.5,sp.y+off);g.rotate(sp.h);g.globalAlpha=.5-sp.lift*.25;g.drawImage(sh,sx*r,syy*r,sw*r,sw*r,-s/2,-s/2,s,s);g.restore();
 g.save();g.translate(sp.x,sp.y);g.rotate(sp.h);g.drawImage(img,sx,syy,sw,sw,-s/2,-s/2,s,s);g.restore()}
/* ---------- the spider hangs from the top of the window on its own thread and spins with the scroll ---------- */
var started=-1,qs=0,spin=0,th=0,om=0,len=null,ax=0,legs=0,cornerAt=0,lastQ=0;
function size(){var w=innerWidth,h=innerHeight;if(w===W&&Math.abs(h-H)<120)return;W=w;H=h;D=Math.min(1.5,devicePixelRatio||1);mobile=W<=860;cv.width=W*D;cv.height=H*D;CX=W/2;S=mobile?Math.min(W*.4,H*.21):Math.max(170,Math.min(W*.18,H*.29));webs=[null,null,null,null];len=null}
addEventListener('resize',size);
function ball(x,y,r,a,amount){if(amount<=0)return;
 var gr=g.createRadialGradient(x-r*.3,y-r*.35,1,x,y,r*2.1);gr.addColorStop(0,'rgba(236,244,255,'+.95*amount+')');gr.addColorStop(.42,'rgba(150,182,240,'+.7*amount+')');gr.addColorStop(.55,'rgba(90,130,220,'+.22*amount+')');gr.addColorStop(1,'rgba(90,130,220,0)');
 g.fillStyle=gr;g.beginPath();g.arc(x,y,r*2.1,0,TAU);g.fill();g.save();g.translate(x,y);g.rotate(a);g.lineWidth=.8;
 var n=Math.floor(24+amount*260);for(var k=0;k<n;k++){g.strokeStyle='rgba('+(hash(k+1)>.5?'255,255,255':'168,196,245')+','+(.18+hash(k+2)*.5)+')';var a0=hash(k+3)*TAU;g.beginPath();g.ellipse(0,0,r*(.9+hash(k+4)*.16),r*(.16+hash(k+5)*.82),hash(k)*Math.PI,a0,a0+1.4+hash(k+7)*2.6);g.stroke()}
 g.restore()}
function frame(ms,jump){now=ms/1000;var dt=Math.min(.05,Math.max(.001,now-prev));prev=now;if(started<0)started=now;size();
 var st=window.ocStory,inStory=false,q=0;if(st){var rc=st.el.getBoundingClientRect();inStory=rc.bottom>H*.75;q=st.prog();st.ui(q)}
 var k=jump?1:Math.min(1,dt*4);
 qs+=(q-qs)*k;
 var grow=inStory?ss(0,.9,qs):0,away=inStory?ss(.93,.985,qs):0;
 /* where the thread is tied and how long it is */
 var tax=inStory?CX:W*(mobile?.82:.88);
 var tlen=H*(mobile?(inStory?.43:.17):(inStory?.44:.24))+(inStory?H*.02*Math.sin(qs*9):0);
 tlen=mix(tlen,-S*.12,away);
 var tsize=S*(inStory?1:.66)*(1-.3*away);
 if(len===null){len=jump?tlen:-S*.6;ax=tax;sp.k=tsize}
 var dl=(tlen-len)*(jump?1:Math.min(1,dt*1.9));len+=jump?dl:Math.max(-260*dt,Math.min(260*dt,dl));
 ax+=(tax-ax)*(jump?1:Math.min(1,dt*2.2));sp.k+=(tsize-sp.k)*(jump?1:Math.min(1,dt*2.5));var s=sp.k;
 /* a calm pendulum: scrolling and a passing cursor give it a small push */
 var push=(q-lastQ)*1.6;lastQ=q;if(mx>=0){var mdx=sp.x-mx,mdy=sp.y-my;if(Math.hypot(mdx,mdy)<s*.6)push+=mdx/s*.012}
 om+=(-th*5.5-om*1.1+Math.sin(now*.8)*.05)*dt+Math.max(-.02,Math.min(.02,push));th+=om*dt;th=Math.max(-.14,Math.min(.14,th));if(still)th=0;
 var sinT=Math.sin(th),cosT=Math.cos(th),sx=ax+sinT*len,sy=-6+cosT*len,h=Math.PI/2-th;sp.x=sx;sp.y=sy;sp.h=h;
 /* legs work the silk only while it is being spun */
 var want=jump?qs*26:Math.min(dt*1.1,Math.abs(qs*26-spin));spin=jump?qs*26:spin+(qs*26>spin?want:-want);
 var moving=inStory&&Math.abs(qs*26-spin)>.02;legs=mix(legs,moving?1:0,Math.min(1,dt*8));sp.phase=(spin%1+1)%1;sp.speed=legs>.4?99:0;sp.lift=0;
 g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);drawDust();
 /* cobwebs slowly fill the corners on their own */
 if(!cornerAt)cornerAt=now;
 for(var c=0;c<4;c++){if(now-cornerAt<c*9&&!jump)continue;var id=ORDER[c];if(!webs[id])webs[id]=buildCorner(id);var w=webs[id];w.s=jump?w.total:Math.min(w.total,w.s+dt*w.total/28);var al=.34;radials(w.rad,w.x,w.y,jump?1:cl((now-w.born)/2),al);drawPath(w,w.s,al)}
 var f=s/6,hx=Math.cos(h),hy=Math.sin(h),px=-hy,py=hx,off=s*.45,bx=sx+hx*off,by=sy+hy*off,amount=inStory?cl(.06+grow)*(1-away):0,r=s*(.065+.135*grow);
 /* the thread it hangs on */
 var tx=sx-hx*s*.39,ty=sy-hy*s*.39;g.beginPath();g.moveTo(ax,-8);g.lineTo(tx,ty);silk(1);g.beginPath();g.moveTo(ax-2,-8);g.quadraticCurveTo((ax+tx)/2-6-sinT*30,(ty-8)/2,tx,ty);silk(.35);
 var turnA=qs*42+now*.12;
 ball(bx,by,r,turnA,amount);
 drawSpider();
 if(amount>0){g.beginPath();for(var side=-1;side<2;side+=2){var wob=Math.sin(spin*TAU+side)*f*.18;
     var fx=sx+hx*(f*2.15+wob)+px*side*f*1.05,fy=sy+hy*(f*2.15+wob)+py*side*f*1.05;g.moveTo(fx,fy);g.quadraticCurveTo((fx+bx)/2,(fy+by)/2+6,bx+px*side*r*.8,by+py*side*r*.8)}
   g.moveTo(sx+hx*f*1.35,sy+hy*f*1.35);g.lineTo(bx-hx*r*.7,by-hy*r*.7);silk(.8*amount);
   g.save();g.translate(bx,by);g.rotate(-turnA*.7);g.lineWidth=.8;for(var n=0;n<14*grow+3;n++){g.strokeStyle='rgba(245,250,255,'+.5*amount+')';g.beginPath();g.ellipse(0,0,r*1.04,r*(.2+hash(n+40)*.5),hash(n+60)*Math.PI,0,2.2);g.stroke()}g.restore()}
 drawBursts();drawRope(dt);
}
window.__frame=function(){started=-99;lastScroll=1e9;frame(9000,true)};
window.__fx={frame:frame,sp:sp,ready:function(){return ready}};
if(!window.__manual)(function loop(ms){requestAnimationFrame(loop);if(!document.hidden)frame(ms||0,false)})(0);
})();
