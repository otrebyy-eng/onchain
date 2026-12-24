(function(){
var API="https://onchain-bot.otrebyy.workers.dev",EN=false;
try{EN=localStorage.getItem("oc_lang")==="en"}catch(_){}
var T=EN?{share:"Share result",month:"Month",day:"Day",hide:"Hide amount",bg:"My background",nobg:"Remove background",pic:"Send as picture",vid:"Send as video",close:"Close",pm:"Profit for the month",pd:"Profit for the day",wm:"Win rate for the month",wd:"Win rate for the day",ver:"✓ from wallet data",wr:"Win rate",coins:"Coins",trades:"Trades",best:"Best",buys:"Buys",sells:"Sells",tm:"Month total",load:"Loading your trades…",wait:"Sending…",rec:"Recording the video…",ok:"Done ✓ Check the chat with the bot",tg:"Sending works only inside Telegram",start:"Press Start in the bot first, then try again",limit:"Too many sends, try later",err:"Could not send, try again",empty:"No trades in this month yet",werr:"Wallet did not load, only manual entries are shown",big:"This photo could not be saved, try another one"}
:{share:"Поделиться результатом",month:"Месяц",day:"День",hide:"Скрыть сумму",bg:"Свой фон",nobg:"Убрать фон",pic:"Отправить картинкой",vid:"Отправить видео",close:"Закрыть",pm:"Прибыль за месяц",pd:"Прибыль за день",wm:"Винрейт за месяц",wd:"Винрейт за день",ver:"✓ по данным кошелька",wr:"Винрейт",coins:"Монет",trades:"Сделок",best:"Лучшая",buys:"Покупок",sells:"Продаж",tm:"За месяц",load:"Загружаю твои сделки…",wait:"Отправляю…",rec:"Записываю видео…",ok:"Готово ✓ Смотри в чате с ботом",tg:"Отправка работает только внутри Telegram",start:"Сначала нажми Start в боте и попробуй ещё раз",limit:"Слишком много отправок, попробуй позже",err:"Не получилось отправить, попробуй ещё раз",empty:"В этом месяце пока нет сделок",werr:"Кошелёк не загрузился, показаны только ручные записи",big:"Это фото не сохранилось, выбери другое"};
var MN=EN?["JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE","JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"]:M;
var RN=EN?["BABY","WIDOW","GOLDEN","DIAMOND"]:["МАЛЫШ","ВДОВА","ЗОЛОТОЙ","АЛМАЗНЫЙ"],RC=["#a9b0ba","#d4495c","#c9a45c","#a8d8e6"];
var u=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user,who=u?(u.username?"@"+u.username:(u.first_name||"").slice(0,20)):"@username";
var st={mode:"m",day:0,hide:false,bg:null,info:null},cache={},ov,cv,cx,raf=0,busy=false,BG=uid+"_cardbg";
function el(tag,css,text){var e=document.createElement(tag);if(css)e.style.cssText=css;if(text)e.textContent=text;return e}
function saved(k){try{return localStorage.getItem(k)||""}catch(_){return ""}}
function walletAddr(){return new Promise(function(done){var s=saved("wallet_"+uid);if(!cloud)return done(s);cloud.getItem("wallet",function(e,v){done(e?s:v||"")})})}
function post(path,body){body.i=tg.initData;return fetch(API+path,{method:"POST",body:JSON.stringify(body)}).then(function(r){return r.json()})}
function load(){var y=Y,m=Mo,key=y+"-"+String(m+1).padStart(2,"0"),manual=Object.assign({},data);
return walletAddr().then(function(w){var ck=w+key;if(cache[ck])return Object.assign({},cache[ck],{manual:manual});var base={y:y,m:m,manual:manual,days:{},coins:null,fail:false};
if(!w||!tg||!tg.initData)return base;
return post("/pnl",{w:w,m:key}).then(function(j){if(!j.d){base.fail=true;return base}base.days=j.d;
var tryM=function(n){var again=function(){return new Promise(function(r){setTimeout(r,1500)}).then(function(){return tryM(n-1)})};return post("/month",{w:w,m:key}).then(function(k){if(k.coins){base.coins=k.coins;cache[ck]=base;return base}if(n>0)return again();base.cfail=true;return base}).catch(function(){if(n>0)return again();base.cfail=true;return base})};return tryM(1)}).catch(function(){base.fail=true;return base})})}
function r3(v){return Math.round(v*1000)/1000}
function calc(){var f=st.info,len=new Date(f.y,f.m+1,0).getDate(),vals=[],trades=[],usedW=0,usedM=0,d;
for(d=1;d<=len;d++){var w=f.days[d],t=(f.manual[d]&&f.manual[d].t)||[];
if(w){vals[d]=w[0];usedW++}else if(t.length){vals[d]=r3(t.reduce(function(a,x){return a+x[1]},0));usedM++;t.forEach(function(x){trades.push({d:d,p:x[1]})})}}
var month=r3(vals.reduce(function(a,v){return a+(v||0)},0)),end=st.mode==="d"?st.day:len,now=new Date();
if(st.mode==="m"&&f.y===now.getFullYear()&&f.m===now.getMonth())end=now.getDate();
var pts=[0],s=0;for(d=1;d<=end;d++){s+=vals[d]||0;pts.push(r3(s))}
var rank=0;while(rank<3&&month>=RANKS[rank+1][0])rank++;
var sum=st.mode==="d"?(vals[st.day]||0):month,stats,wr=null,sol=function(v){return st.hide?"•••":num(v)||"0"};
var man=function(list){var win=list.filter(function(x){return x.p>0}).length,best=list.reduce(function(a,x){return Math.max(a,x.p)},0);wr=list.length?Math.round(win/list.length*100)+"%":null;return [[T.wr,wr||"—"],[T.trades,String(list.length)],[T.best,best>0?sol(best):"—"]]};
var verified;
if(st.mode==="d"){var wd=f.days[st.day];verified=!!wd;
stats=wd?[[T.buys,String(wd[1])],[T.sells,String(wd[2])],[T.tm,sol(s)]]:man(trades.filter(function(x){return x.d===st.day}))}
else{verified=usedW>0&&!usedM;
if(f.coins&&f.coins.length){var have={},all=f.coins.slice();f.coins.forEach(function(c){have[c.m]=1});for(d=1;d<=len;d++)((f.manual[d]&&f.manual[d].t)||[]).forEach(function(x){if(x[3]&&have[x[3]])return;if(x[0]==="Итог"&&!x[2]&&!x[3])return;all.push({p:+x[1]||0,x:null,sl:1})});var sold=all.filter(function(c){return c.sl}),win=sold.filter(function(c){return c.p>0}).length,mx=sold.reduce(function(a,c){return Math.max(a,c.x||0)},0);
wr=sold.length?Math.round(win/sold.length*100)+"%":null;stats=[[T.wr,wr||"—"],[T.coins,String(all.length)],[T.best,mx>0?"×"+(1+mx/100).toFixed(1):"—"]]}
else if(usedW){var b=0,sl=0;for(d in f.days){b+=f.days[d][1];sl+=f.days[d][2]}var best=vals.reduce(function(a,v){return Math.max(a,v||0)},0);stats=[[T.buys,String(b)],[T.sells,String(sl)],[T.best,best>0?sol(best):"—"]]}
else stats=man(trades)}
return {sum:sum,pts:pts,rank:rank,stats:stats,wr:wr,verified:verified,title:(st.mode==="d"?st.day+" "+(EN?MN[f.m]:G[f.m].toUpperCase()):MN[f.m])+" "+f.y,vals:vals}}
function font(w,s){cx.font=w+" "+s+"px Inter,-apple-system,system-ui,Roboto,sans-serif"}
function text(s,x,y,color,w,size,gap,right){font(w,size);cx.fillStyle=color;gap=gap||0;
var width=cx.measureText(s).width;if(gap)width=Array.from(s).reduce(function(a,c){return a+cx.measureText(c).width+gap},-gap);
if(right)x-=width;if(!gap)cx.fillText(s,x,y);else Array.from(s).forEach(function(c){cx.fillText(c,x,y);x+=cx.measureText(c).width+gap});return width}
function spider(x,y,size,color,w){var k=size/160;cx.save();cx.translate(x+size/2,y+size*0.45);cx.scale(k,k);cx.translate(0,-15);cx.strokeStyle=cx.fillStyle=color;cx.lineWidth=4.5;cx.lineCap="round";
[1,-1].forEach(function(s){[[14,-6,30,-30,58,-34,66,-2],[16,3,46,-8,66,4,70,34],[16,12,42,14,50,30,48,60],[9,18,24,34,26,50,20,70]].forEach(function(p,i){var a=10*Math.sin(2*w+i*1.6+(s>0?0:Math.PI))*Math.PI/180,px=s*12,py=-6+i*8;cx.save();cx.translate(px,py);cx.rotate(a);cx.translate(-px,-py);cx.beginPath();cx.moveTo(s*p[0],p[1]);cx.bezierCurveTo(s*p[2],p[3],s*p[4],p[5],s*p[6],p[7]);cx.stroke();cx.restore()})});
cx.beginPath();cx.arc(0,-14,13,0,7);cx.fill();cx.beginPath();cx.ellipse(0,15,18,22,0,0,7);cx.fill();cx.restore()}
function round(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function draw(t){var v=calc(),w=2*Math.PI*t/4,g,soft=st.bg?"#c9c9ce":"#8b8b90",color=v.sum<0?"#ff6b78":"#3ecf8e";
cx.setTransform(2,0,0,2,0,0);cx.fillStyle="#08080a";cx.fillRect(0,0,540,675);
if(st.bg){var k=Math.max(540/st.bg.width,675/st.bg.height),bw=st.bg.width*k,bh=st.bg.height*k;cx.drawImage(st.bg,(540-bw)/2,(675-bh)/2,bw,bh);
g=cx.createLinearGradient(0,0,0,675);g.addColorStop(0,"rgba(6,6,9,.8)");g.addColorStop(.45,"rgba(6,6,9,.6)");g.addColorStop(1,"rgba(6,6,9,.9)")}
else{g=cx.createLinearGradient(0,0,200,500);g.addColorStop(0,"#121214");g.addColorStop(1,"#08080a")}
cx.fillStyle=g;cx.fillRect(0,0,540,675);cx.textBaseline="alphabetic";
spider(36,37,30,"#e9e9e6",w);text("ONCHAIN",78,58,"#f2f2ef",700,15,5);text(v.title,504,57,st.bg?"#c9c9ce":"#77777c",400,12,2,true);
var big,unit="SOL",label;
if(st.hide){label=st.mode==="d"?T.wd:T.wm;big=v.wr||"•••";unit=""}else{label=st.mode==="d"?T.pd:T.pm;big=num(v.sum)||"0"}
text(label,36,134,soft,400,14);
var size=92;font(300,size);while(cx.measureText(big).width>390&&size>40){size-=4;font(300,size)}
var bwid=text(big,33,220,"#f2f2ef",300,size);if(unit)text(unit,33+bwid+16,220,soft,400,22,3);
if(v.verified)text(T.ver,36,250,"#3ecf8e",400,13);
var pts=v.pts.length>1?v.pts:[0,0],lo=Math.min.apply(0,pts),hi=Math.max.apply(0,pts),span=hi-lo||1;
var P=pts.map(function(p,i){return [36+i*460/(pts.length-1),430-(p-lo)/span*130+1.4*Math.sin(w-i*.4)]});
cx.beginPath();P.forEach(function(p,i){i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])});cx.lineTo(496,446);cx.lineTo(36,446);cx.closePath();
g=cx.createLinearGradient(0,290,0,446);g.addColorStop(0,v.sum<0?"rgba(255,107,120,.22)":"rgba(62,207,142,.22)");g.addColorStop(1,"rgba(0,0,0,0)");cx.fillStyle=g;cx.fill();
cx.beginPath();P.forEach(function(p,i){i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])});cx.strokeStyle=color;cx.lineWidth=2;cx.lineJoin="round";cx.stroke();
var e=P[P.length-1];cx.beginPath();cx.arc(e[0],e[1],4+.5*Math.sin(w),0,7);cx.fillStyle=color;cx.fill();
cx.fillStyle="rgba(255,255,255,.09)";cx.fillRect(36,473,468,1);cx.fillRect(36,552,468,1);cx.fillRect(192,474,1,78);cx.fillRect(348,474,1,78);
v.stats.forEach(function(s,i){var x=i?36+i*156+22:36;text(s[0],x,501,soft,400,12);text(s[1],x,532,"#f2f2ef",400,25)});
text(who,36,615,"#f2f2ef",400,15);text("t.me/onchain_miniapp_bot",36,636,st.bg?"#c9c9ce":"#66666b",400,12);
var name=RN[v.rank];font(400,12);var nw=Array.from(name).reduce(function(a,c){return a+cx.measureText(c).width+3},-3);
text(name,504,624,RC[v.rank],400,12,3,true);spider(504-nw-36,605,27,RC[v.rank],w)}
function loop(){if(!ov)return;draw(performance.now()/1000);raf=requestAnimationFrame(loop)}
function setBg(url){if(!url){st.bg=null;return}var im=new Image();im.onload=function(){st.bg=im};im.src=url}
function close(){cancelAnimationFrame(raf);ov&&ov.remove();ov=null;busy=false}
function show(host){close();st.hide=false;st.mode="m";st.info=null;
ov=el("div");var box=ov;
cv=el("canvas","width:100%;display:block;border-radius:18px;border:1px solid #ffffff14;aspect-ratio:4/5");cv.width=1080;cv.height=1350;cx=cv.getContext("2d");
var msg=el("div","color:#ffd25a;min-height:20px;margin:10px 0;text-align:center",T.load);
var row=function(){var r=el("div","display:flex;gap:8px;margin-top:8px");box.appendChild(r);return r},btn=function(r,label,fn){var b=el("button","flex:1",label);b.onclick=fn;r.appendChild(b);return b};
box.append(cv,msg);
var r1=row(),bm=btn(r1,T.month,function(){st.mode="m";marks()}),bd=btn(r1,T.day,function(){st.mode="d";marks()}),sel=el("select","display:none;width:100%;margin-top:8px;padding:12px;border-radius:12px;background:#141d31;color:#fff;border:0;font-size:16px");box.appendChild(sel);
sel.onchange=function(){st.day=+sel.value};
var r2=row(),bh=btn(r2,T.hide,function(){st.hide=!st.hide;marks()}),file=el("input","display:none");file.type="file";file.accept="image/*";box.appendChild(file);
btn(r2,T.bg,function(){file.click()});
var bx=btn(r2,T.nobg,function(){st.bg=null;try{localStorage.removeItem(BG)}catch(_){}marks()});
file.onchange=function(){var f=file.files[0];if(!f)return;var url=URL.createObjectURL(f),im=new Image();im.onload=function(){var k=Math.min(1,1350/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);var d=c.toDataURL("image/jpeg",.82);st.bg=c;try{localStorage.setItem(BG,d)}catch(_){msg.textContent=T.big}marks()};im.onerror=function(){msg.textContent=T.big};im.src=url;file.value=""};
function marks(){bm.style.opacity=st.mode==="m"?1:.45;bd.style.opacity=st.mode==="d"?1:.45;bh.style.opacity=st.hide?1:.45;bx.style.display=st.bg||saved(BG)?"":"none";sel.style.display=st.mode==="d"?"block":"none"}
var send=function(blob,name){if(!tg||!tg.initData){msg.textContent=T.tg;busy=false;return}msg.textContent=T.wait;var f=new FormData();f.append("i",tg.initData);f.append("f",blob,name);
fetch(API+"/card",{method:"POST",body:f}).then(function(r){return r.json()}).then(function(j){msg.textContent=j.ok?T.ok:j.e==="start"?T.start:j.e==="limit"?T.limit:T.err;busy=false;if(j.ok&&tg.HapticFeedback)tg.HapticFeedback.notificationOccurred("success")}).catch(function(){msg.textContent=T.err;busy=false})};
var r4=row(),bp=btn(r4,T.pic,function(){if(busy||!st.info)return;busy=true;draw(performance.now()/1000);cv.toBlob(function(b){send(b,"onchain.jpg")},"image/jpeg",.93)});
bp.style.cssText+=";background:#fff;color:#0e1524;padding:14px";
var types=["video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9","video/webm"],mime=window.MediaRecorder&&cv.captureStream?types.filter(function(m){return MediaRecorder.isTypeSupported(m)})[0]:null;
if(mime){var r5=row();btn(r5,T.vid,function(){if(busy||!st.info)return;busy=true;var chunks=[],rec,cur=ov;
try{rec=new MediaRecorder(cv.captureStream(30),{mimeType:mime,videoBitsPerSecond:4e6})}catch(_){busy=false;msg.textContent=T.err;return}
rec.ondataavailable=function(e){e.data.size&&chunks.push(e.data)};rec.onstop=function(){if(ov!==cur)return;var type=mime.split(";")[0];send(new Blob(chunks,{type:type}),"onchain."+(type==="video/mp4"?"mp4":"webm"))};
msg.textContent=T.rec;rec.start();setTimeout(function(){rec.state!=="inactive"&&rec.stop()},4100)})}
host.appendChild(ov);setBg(saved(BG));marks();
var mine=ov;load().then(function(info){if(ov!==mine)return;st.info=info;var v=calc(),days=[];v.vals.forEach(function(val,d){if(val!==undefined)days.push(d)});
days.forEach(function(d){var o=el("option","",d+" "+(EN?MN[info.m]:G[info.m])+" · "+(num(v.vals[d])||"0")+" SOL");o.value=d;sel.appendChild(o)});
if(days.length){st.day=days[days.length-1];sel.value=st.day}else bd.disabled=true;
msg.textContent=info.fail?T.werr:days.length?"":T.empty;marks();loop()})}
window.ocLoad=load;window.ocCard={mount:show,unmount:close};
})();
