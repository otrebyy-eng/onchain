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
 orb.add(CX,CY,false);for(n=0;n<NR;n++){i=(n*9)%NR;var e=anchors[i][0];orb.add(e[0],e[1],true);orb.add(CX,CY,false)}
 var N=15*NR,rmin=U*.5/Math.min(ex,ey),st=P(0,.9);orb.add(st[0],st[1],false);
 for(n=1;n<=N;n++){var r=mix(.9,rmin,Math.pow(n/N,.92))*(1+(hash(n)-.5)*.035),a=orb.p[orb.p.length-1],ax=a.x,ay=a.y,b=P(n%NR,r);
  for(var k=1;k<=3;k++){var t=k/3,sag=1-.075*Math.sin(t*Math.PI);orb.add(CX+(mix(ax,b[0],t)-CX)*sag,CY+(mix(ay,b[1],t)-CY)*sag,true)}}}
var CORN=[[0,0,0],[1,0,Math.PI/2],[1,1,Math.PI],[0,1,-Math.PI/2]],webs=[null,null,null,null],ORDER=[1,3,0,2],oi=0,seed=1;
function buildCorner(k){var c=CORN[k],x0=c[0]*W,y0=c[1]*H,a0=c[2],R=mobile?W*.6:Math.min(W,H)*.46,n=6,rings=8,w=new Path(),i,j;seed+=7;
 var ang=function(i){return a0+(i/(n-1))*(Math.PI/2)*(.9)+Math.PI/40+(hash(i+seed)-.5)*.1},len=function(i){return R*(.9+hash(i*3+seed)*.35)};
 var P=function(i,f){return[x0+Math.cos(ang(i))*len(i)*f,y0+Math.sin(ang(i))*len(i)*f]};
 w.add(x0,y0,false);for(i=0;i<n;i++){var e=P(i,1.12);w.add(e[0],e[1],true);w.add(x0,y0,false)}
 for(j=rings;j>0;j--){var f=.16+.82*j/rings,fw=(rings-j)%2===0;for(i=0;i<n;i++){var m=fw?i:n-1-i,b=P(m,f*(1+(hash(j*13+i+seed)-.5)*.05)),a=w.p[w.p.length-1];
   if(i===0){w.add(b[0],b[1],false);continue}var ax=a.x,ay=a.y;for(var q=1;q<=4;q++){var t=q/4,s=1-.1*Math.sin(t*Math.PI);w.add(x0+(mix(ax,b[0],t)-x0)*s,y0+(mix(ay,b[1],t)-y0)*s,true)}}}
 w.s=0;w.born=now;return w}
/* ---------- input ---------- */
var mx=-999,my=-999,lastMove=0,shotAt=-9,lastScroll=-9,rope=[],bursts=[],now=0,prev=0;
function move(x,y){if(mx<0){rope=[];for(var i=0;i<22;i++)rope.push({x:x,y:y,px:x,py:y})}mx=x;my=y;lastMove=now}
addEventListener('pointermove',function(e){move(e.clientX,e.clientY)},{passive:true});
document.addEventListener('mouseleave',function(){mx=my=-999;rope=[]});
addEventListener('pointerdown',function(e){if(still||e.button>0)return;move(e.clientX,e.clientY);bursts.push({x:e.clientX,y:e.clientY,t:now,zip:true,seed:bursts.length*31+7});if(bursts.length>7)bursts.shift();sp.zip={b:bursts[bursts.length-1],state:0,t:now};shotAt=now},{passive:true});
addEventListener('scroll',function(){lastScroll=now;var dy=scrollY-sy;sy=scrollY;bursts.forEach(function(b){b.y-=dy})},{passive:true});var sy=scrollY;
/* ---------- the spider ---------- */
var sp={x:-200,y:-200,h:0,k:1,phase:0,leap:null,zip:null,lift:0,speed:0};
function leapTo(tx,ty,dur,arc){sp.leap={x0:sp.x,y0:sp.y,t:now,d:dur,arc:arc,tx:tx,ty:ty,h:Math.atan2(ty-sp.y,tx-sp.x),drag:true}}
function turn(a,dt,r){var d=((a-sp.h+Math.PI*3)%TAU+TAU)%TAU-Math.PI;sp.h+=d*Math.min(1,dt*r)}
var drags=[];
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
  var bx=sp.x-Math.cos(sp.h)*S*.38*sp.k,by=sp.y-Math.sin(sp.h)*S*.38*sp.k;if(b.from===undefined)b.from=[bx,by];if(b.zip&&age<.75)b.from=[bx,by];
  var tx=mix(b.from[0],b.x,fly),ty=mix(b.from[1],b.y,fly),sag=Math.sin(Math.min(age,.6)*16)*14*Math.max(0,1-age*1.4)+Math.min(26,age*14);
  g.beginPath();g.moveTo(b.from[0],b.from[1]);g.quadraticCurveTo((b.from[0]+tx)/2,(b.from[1]+ty)/2+sag,tx,ty);silk(a);
  if(age<.2)continue;var t=age-.2,gw=1-Math.exp(-t*9)*Math.cos(t*17),R=(b.zip?92:58)*gw,n=11,j,k;if(R<=0)continue;
  var pt=function(j,f){var an=j/n*TAU+hash(b.seed+j)*.35,r=R*f*(.75+hash(b.seed+j*5)*.5);return pull(b.x+Math.cos(an)*r,b.y+Math.sin(an)*r)};
  g.beginPath();for(j=0;j<n;j++){var e=pt(j,1.25);g.moveTo(b.x,b.y);g.lineTo(e[0],e[1])}for(k=1;k<=4;k++){var f=k/4;for(j=0;j<n;j++){var p=pt(j,f),q=pt((j+1)%n,f);g.moveTo(p[0],p[1]);g.quadraticCurveTo(b.x+((p[0]+q[0])/2-b.x)*.86,b.y+((p[1]+q[1])/2-b.y)*.86,q[0],q[1])}}silk(a*.9);
  if(t<.35){g.fillStyle='rgba(190,215,255,'+(1-t/.35)*.35+')';g.beginPath();g.arc(b.x,b.y,20+t*240,0,TAU);g.fill()}}}
function drawSpider(){if(ready<3)return;var k=sp.k,s=S*k*(1+sp.lift*.4),img,sx=0,syy=0,sw,key;
 if(sp.leap&&sp.leap.arc){key='leap';img=IMG.leap;sw=img.width}else if(sp.speed>14){key='sheet';img=IMG.sheet;var f=Math.floor(sp.phase*16)%16;sw=img.width/4;sx=(f%4)*sw;syy=Math.floor(f/4)*sw}else{key='rest';img=IMG.rest;sw=img.width;s*=1+Math.sin(now*2)*.008}
 if(!img)return;var sh=SH[key],r=sh.width/img.width,off=S*k*(.05+sp.lift*.3);
 g.save();g.translate(sp.x+off*.5,sp.y+off);g.rotate(sp.h);g.globalAlpha=.5-sp.lift*.25;g.drawImage(sh,sx*r,syy*r,sw*r,sw*r,-s/2,-s/2,s,s);g.restore();
 g.save();g.translate(sp.x,sp.y);g.rotate(sp.h);g.drawImage(img,sx,syy,sw,sw,-s/2,-s/2,s,s);g.restore()}
/* ---------- the brain ---------- */
var mode='corner',orbS=0,cur=null,started=-1,glow=0;
function size(){var w=innerWidth,h=innerHeight;if(w===W&&Math.abs(h-H)<120)return;W=w;H=h;D=Math.min(1.5,devicePixelRatio||1);mobile=W<=860;cv.width=W*D;cv.height=H*D;CX=W/2;CY=H*(mobile?.4:.47);S=mobile?Math.min(W*.66,H*.36):Math.max(260,Math.min(W*.36,H*.56));U=S*.16;buildOrb();webs=[null,null,null,null];cur=null}
addEventListener('resize',size);
function frame(ms,jump){now=ms/1000;var dt=Math.min(.05,Math.max(.001,now-prev));prev=now;if(started<0)started=now;size();
 var st=window.ocStory,inStory=false,q=0;if(st){var r=st.el.getBoundingClientRect();inStory=r.bottom>H*.7;q=st.prog();st.ui(q)}
 var idle=now-Math.max(lastScroll,started)>5,want=inStory&&!(idle&&q<.62&&!still)?'story':'corner';if(still&&!st)want='corner';
 var weave=cl(q/.66),coc=inStory?ss(.68,.95,q):0,target=Math.max(cl((now-started)/3)*.055,weave)*orb.total;
 orbS=jump?target:orbS+(target-orbS)*Math.min(1,dt*3.2);
 var ox=sp.x,oy=sp.y,tx,ty,th,tk=1;
 if(sp.zip){var z=sp.zip,zt=now-z.t;
   if(z.state===0){turn(Math.atan2(sp.y-z.b.y,sp.x-z.b.x)+Math.PI,dt,14);if(zt>.24){z.state=1;leapTo(z.b.x,z.b.y,.55,false)}}
   else if(!sp.leap){if(z.state===1){z.state=2;z.t=now}else if(zt>1.3){sp.zip=null;mode=''}}}
 else{
  if(want==='story'){var e=orb.at(orbS);tx=e.x;ty=e.y;th=e.h;tk=1;
    if(q>.65){var k=ss(.65,.7,q),a=coc*30+now*.5,fin=ss(.92,.98,q),px=mix(CX+Math.cos(a)*U*2.9,mobile?CX+U*1.6:CX+U*4.4,fin),py=mix(CY+Math.sin(a)*U*3,mobile?CY-H*.24:CY-U*.6,fin);tx=mix(e.x,px,k);ty=mix(e.y,py,k);th=mix(Math.atan2(Math.sin(a)*3,Math.cos(a)*2.9)+1.9,2.5,fin);tk=mix(1,.72,k)}}
  else{tk=mobile?.66:.55;var c=ORDER[oi%4];
    if(!webs[c]||webs[c].done&&cur!==c)webs[c]=buildCorner(c);var w=webs[c];cur=c;
    if(!sp.leap&&mode==='corner'){w.s+=dt*w.total/11;if(w.s>=w.total){w.s=w.total;w.done=true;oi++}}
    var e2=w.at(w.s);tx=e2.x;ty=e2.y;th=e2.h}
  if(jump){sp.x=tx;sp.y=ty;sp.h=th;sp.k=tk;sp.leap=null;mode=want}
  else if(!sp.leap){var far=Math.hypot(tx-sp.x,ty-sp.y);
    if(sp.x<-100&&sp.y<-100){sp.x=W*.5;sp.y=-S*.5}
    if(far>S*.34||mode!==want&&far>40){leapTo(tx,ty,cl(far/1100)*.6+.45,true);mode=want}
    else{mode=want;sp.x+=(tx-sp.x)*Math.min(1,dt*14);sp.y+=(ty-sp.y)*Math.min(1,dt*14);
      var look=sp.speed<14&&mx>=0&&now-lastMove<4?Math.atan2(my-sp.y,mx-sp.x):th;turn(look,dt,sp.speed<14?2.5:8)}}
  else{sp.leap.tx=tx;sp.leap.ty=ty}
  sp.k+=(tk-sp.k)*Math.min(1,dt*4)}
 if(sp.leap){var L=sp.leap,t=cl((now-L.t)/L.d),et=t*t*(3-2*t);sp.x=mix(L.x0,L.tx,et);sp.y=mix(L.y0,L.ty,et)-(L.arc?Math.sin(t*Math.PI)*Math.min(150,Math.hypot(L.tx-L.x0,L.ty-L.y0)*.22):0);
   sp.lift=L.arc?Math.sin(t*Math.PI):0;turn(Math.atan2(L.ty-L.y0,L.tx-L.x0),dt,16);if(t>=1){if(L.arc)drags.push({a:[L.x0,L.y0],b:[L.tx,L.ty],t:now});sp.leap=null;sp.lift=0}}
 var moved=Math.hypot(sp.x-ox,sp.y-oy);sp.speed=mix(sp.speed,moved/dt,Math.min(1,dt*10));sp.phase=(sp.phase+moved/(S*sp.k*.15))%1;
 if(!still&&mx>=0&&!sp.zip&&!sp.leap&&now-lastMove>1.6&&now-shotAt>9&&matchMedia('(pointer:fine)').matches){shotAt=now;bursts.push({x:mx,y:my,t:now,seed:99+Math.floor(now)})}
 g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);drawDust();
 for(var c=0;c<4;c++)if(webs[c])drawPath(webs[c],webs[c].s,(mode==='story'?.35:.85)*ss(0,.6,now-webs[c].born));
 var orbA=inStory?1-.5*ss(.66,.8,q):0;glow=mix(glow,inStory?1:0,Math.min(1,dt*3));
 if(glow>.02&&window.ocStory)drawPath(orb,orbS,orbA*glow);
 var tip=null;if(coc>0){g.globalAlpha=1-ss(.93,.975,q);tip=cocoon(coc);g.globalAlpha=1}
 for(var i=drags.length-1;i>=0;i--){var d=drags[i],age=now-d.t;if(age>4){drags.splice(i,1);continue}g.beginPath();g.moveTo(d.a[0],d.a[1]);g.quadraticCurveTo((d.a[0]+d.b[0])/2,(d.a[1]+d.b[1])/2+20+age*25,d.b[0],d.b[1]);silk(.7*(1-age/4))}
 var bx=sp.x-Math.cos(sp.h)*S*sp.k*.39,by=sp.y-Math.sin(sp.h)*S*sp.k*.39;
 if(sp.leap&&sp.leap.arc){g.beginPath();g.moveTo(sp.leap.x0,sp.leap.y0);g.quadraticCurveTo((sp.leap.x0+bx)/2,(sp.leap.y0+by)/2+30,bx,by);silk(1)}
 else if(!sp.zip){var end=null;if(mode==='story'){end=tip&&q<.93?tip:(q<.66?[orb.at(orbS).x,orb.at(orbS).y]:null)}else if(cur!==null&&webs[cur]){var ee=webs[cur].at(webs[cur].s);end=[ee.x,ee.y]}
   if(end){g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo((bx+end[0])/2,(by+end[1])/2+8,end[0],end[1]);silk(1)}}
 drawBursts();drawRope(dt);drawSpider();
}
window.__frame=function(){started=-99;lastScroll=1e9;frame(9000,true)};
window.__fx={frame:frame,sp:sp,ready:function(){return ready}};
if(!window.__manual)(function loop(ms){requestAnimationFrame(loop);if(!document.hidden)frame(ms||0,false)})(0);
})();
