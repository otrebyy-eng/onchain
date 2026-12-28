(function(){
var EN=false;try{EN=localStorage.getItem("oc_lang")==="en"}catch(_){}
var T=EN?{title:"Journal",tabs:["Calendar","Stats","Devs","Trades","Card"],res:"Result for the month",wr:"Win rate",of:" of ",ap:"Average win",am:"Average loss",best:"Best coin",worst:"Worst day",week:"By weekday",devs:"Devs this month",wal:"wallets",all:"All",plus:"In profit",minus:"In loss",good:"Make money",bad:"Better avoid",coins:"coins",win:"in profit",base:"in base",unknown:"Coins without a known dev: ",nodev:"No coins with a dev wallet this month. Add the dev wallet to a trade or connect your wallet.",load:"Loading…",cerr:"Coins from the wallet did not load, so win rate and devs are not calculated yet.",retry:"Retry",werr:"Wallet did not load, only manual entries are shown",none:"No trades today",today:"Today: ",add:"+ add",copy:"Copied ✓",alltr:"All trades",fromw:"from wallet",notr:"No trades yet",connect:"Connect wallet",wd:["MON","TUE","WED","THU","FRI","SAT","SUN"]}
:{title:"Журнал",tabs:["Календарь","Статистика","Девы","Сделки","Карточка"],res:"Результат за месяц",wr:"Винрейт",of:" из ",ap:"Средний плюс",am:"Средний минус",best:"Лучшая монета",worst:"Худший день",week:"По дням недели",devs:"Девы за месяц",wal:"кошельков",all:"Все",plus:"В плюс",minus:"В минус",good:"Приносят прибыль",bad:"Лучше не заходить",coins:"монет",win:"в плюс",base:"в базе",unknown:"Монет без найденного дева: ",nodev:"За этот месяц нет монет с кошельком дева. Впиши кошелёк дева в сделку или подключи свой кошелёк.",load:"Загружаю…",cerr:"Монеты с кошелька не загрузились, поэтому винрейт и девы пока не посчитаны.",retry:"Повторить",werr:"Кошелёк не загрузился, показаны только ручные записи",none:"Сегодня сделок нет",today:"Сегодня: ",add:"+ добавить",copy:"Скопировано ✓",alltr:"Все сделки",fromw:"с кошелька",notr:"Сделок пока нет",connect:"Подключить кошелёк",wd:["ПН","ВТ","СР","ЧТ","ПТ","СБ","ВС"]};
var css=document.createElement("style");css.textContent=[
"body{background:#09090b}main{padding:16px 16px 150px}#web,#chart{display:none!important}",
".top{gap:8px}.top h1{font-size:19px;margin-right:auto}.mon{gap:2px}.mon b{min-width:0;color:#c9c9ce;font-size:11px;letter-spacing:1.5px}.mon button{background:none;color:#8b8b90;padding:6px 8px;font-size:18px}.top a{background:none!important;color:#8b8b90!important;font-size:18px;padding:6px!important}",
".lb{font-size:12px;color:#8b8b90;margin-top:18px}#sum,.big{font-size:52px;font-weight:300!important;letter-spacing:-.04em;margin-top:2px}#sum small,.big small{font-size:13px;color:#8b8b90;margin-left:10px;letter-spacing:.06em;font-weight:400}.pos{color:#3ecf8e}.neg{color:#ff6b78}.sub{color:#77777d}#sum .pos,#sum .neg{color:#f2f2ef}",
"#cal{margin-top:14px}#cal i{color:#55555b}#cal button{background:#121215;height:56px}#cal .g{background:#0f271e}#cal .g b{color:#3ecf8e}#cal .r{background:#2a1418}#cal .r b{color:#ff6b78}#cal button:disabled{opacity:.3}",
".line{display:flex;justify-content:space-between;align-items:center;margin-top:16px;border-top:1px solid #ffffff12;padding-top:10px;color:#8b8b90;font-size:13px}.line button{background:none;color:#f2f2ef}",
"main input,main textarea,main button,#sheet input,#sheet textarea{border-color:#ffffff14}main input{background:#0e0e11}main button{background:#17171b}#sheet{background:#111114}#sheet .tr,#sheet button{background:#1b1b1f}#sheet input,#sheet textarea,#sheet .ad{background:#0c0c0e;border-color:#ffffff14}#sheet .ad button{background:#26262b}#sheet #add{background:#f2f2ef;color:#0b0b0d}#sheet .del{background:none}#plus.on{background:#1b6b50!important}#minus.on{background:#7a2b37!important}#sheet h3{color:#77777d}.ad.dev{border-color:#c9a45c66;box-shadow:none}.ad small{color:#8b8b90}",
".kv{display:grid;grid-template-columns:1fr 1fr;margin-top:12px;border-top:1px solid #ffffff12}.kv>div{padding:11px 0;border-bottom:1px solid #ffffff12}.kv i{display:block;font-style:normal;font-size:11px;color:#8b8b90}.kv b{font-size:21px;font-weight:400}",
".h4{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#77777d;margin:20px 0 8px;font-weight:600}.bars{display:flex;align-items:flex-end;justify-content:space-between;height:100px}.bars div{text-align:center;width:34px}.bars p{margin:0 auto 6px;width:18px;border-radius:4px}.bars i{font-style:normal;font-size:10px;color:#66666c}",
".seg3{display:flex;background:#131316;border-radius:12px;padding:3px;margin-top:4px}main .seg3 button{flex:1;background:none;color:#8b8b90;font-size:12px;padding:8px}main .seg3 .on{background:#26262b;color:#fff}",
".row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #ffffff10;cursor:pointer}.row b{font:500 14px ui-monospace,monospace}.row i{display:block;font-style:normal;font-size:11px;color:#77777d;margin-top:3px}.row em{font-style:normal;font-size:10px;color:#c9a45c;border:1px solid #c9a45c55;border-radius:6px;padding:1px 6px;margin-left:8px}",
"#t-s .rank{background:#111114;border-color:#ffffff12;margin-top:20px}#t-c{padding-top:14px}",
".tabs{position:fixed;left:0;right:0;bottom:0;background:#09090b;box-shadow:0 -14px 18px #09090b;border-top:1px solid #ffffff12;display:flex;justify-content:center;padding:6px 8px calc(10px + env(safe-area-inset-bottom));z-index:5}.tabs button{flex:1;max-width:105px;background:none;color:#6b6b71;font-size:11px;padding:8px 0}.tabs button:before{content:'';display:block;width:16px;height:2px;margin:0 auto 8px}.tabs .on{color:#fff}.tabs .on:before{background:#fff}",
"#wrap{z-index:20}"].join("");document.head.appendChild(css);
if(tg&&tg.setHeaderColor){tg.setHeaderColor("#09090b");tg.setBackgroundColor&&tg.setBackgroundColor("#09090b")}
var main=document.querySelector("main"),top=main.querySelector(".top"),h=document.createElement("h1");h.textContent=T.title;top.prepend(h);top.querySelector("a").textContent="✕";
var mk=function(tag,id,cls){var e=document.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;return e};
var tc=mk("div","t-k"),ts=mk("div","t-s"),td=mk("div","t-d"),tt=mk("div","t-g"),tk=mk("div","t-c"),panes=[tc,ts,td,tt,tk];
var walletBox=$("chart").previousElementSibling,rank=main.querySelector(".rank");
Array.from(main.children).forEach(function(e){if(e!==top&&e.id!=="web"&&e!==rank)tc.appendChild(e)});
panes.forEach(function(p){main.appendChild(p)});
var sbody=mk("div");ts.append(sbody,rank);rank.style.display="none";
var lab=mk("div",null,"lb");lab.textContent=T.res;tc.prepend(lab);
if(walletBox)lab.after(walletBox);
var ins=mk("div",null,"sub");ins.style.cssText="margin-top:14px;line-height:1.5;min-height:18px";
var gl=mk("div");gl.style.cssText="display:none;gap:14px;align-items:center;margin-top:12px";
var ring=mk("div");ring.style.cssText="width:56px;height:56px;border-radius:50%;flex:none";
var glText=mk("div");glText.style.cssText="flex:1;font-size:12px;color:#8b8b90;line-height:1.5";
gl.append(ring,glText);$("cal").before(gl,ins);
var line=mk("div",null,"line");line.innerHTML="<span></span><button></button>";$("cal").after(line);line.lastChild.textContent=T.add;
line.lastChild.onclick=function(){var c=$("cal").querySelector(".now");c&&c.click()};
var bar=mk("nav",null,"tabs");T.tabs.forEach(function(n,i){var b=document.createElement("button");b.textContent=n;b.onclick=function(){go(i)};bar.appendChild(b)});document.body.appendChild(bar);
var tab=0,turn=0,filter=0,base=null,baseAsked=false,sig="";
function today(){var now=new Date(),cur=Y===now.getFullYear()&&Mo===now.getMonth(),c=cur&&$("cal").querySelector(".now b");line.style.display=cur?"":"none";line.firstChild.textContent=c&&c.textContent?T.today+c.textContent+" SOL":T.none}
function state(){return Y+"-"+Mo+JSON.stringify(data)}
function go(i){tab=i;panes.forEach(function(p,n){p.style.display=n===i?"":"none"});Array.from(bar.children).forEach(function(b,n){b.className=n===i?"on":""});window.ocCard&&ocCard.unmount();window.scrollTo(0,0);sig=state();paint()}
function paint(){var my=++turn;if(tab===0)return today();if(tab===4){tk.innerHTML="";return window.ocCard&&ocCard.mount(tk)}
var box=tab===1?sbody:tab===2?td:tt;if(tab===1)rank.style.display="none";box.innerHTML='<div class="lb">'+T.load+"</div>";
window.ocLoad().then(function(f){if(my!==turn)return;tab===1?stats(f):tab===2?devs(f):trades(f)})}
var r3=function(v){return Math.round(v*1000)/1000},cl=function(v){return v>0?"pos":v<0?"neg":""},sol=function(v){return num(v)||"0"},ok=function(a){return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a)};
function cta(){return '<button class="cta" style="width:100%;margin-top:16px;background:#fff;color:#0b0b0d">'+T.connect+'</button>'}
function short(a){return a.slice(0,4)+"…"+a.slice(-4)}
function devName(a){return (base&&base[a])?base[a]:short(a)}
function insightText(){var map={};for(var d=1;d<=31;d++){var r=data[d];if(!r)continue;(r.t||[]).forEach(function(x){var dev=x[2];if(!dev||!ok(dev))return;map[dev]=(map[dev]||0)+x[1]})}
var keys=Object.keys(map);if(!keys.length)return"";
keys.sort(function(a,b){return map[b]-map[a]});
var top=keys[0],topV=r3(map[top]);
if(keys.length===1)return (EN?"Journal noticed: ":"Журнал заметил: ")+devName(top)+(topV>=0?(EN?" made ":" принёс "):(EN?" lost ":" дал "))+num(topV)+" SOL.";
var bot=keys[keys.length-1],botV=r3(map[bot]);
return (EN?"Journal noticed: ":"Журнал заметил: ")+devName(top)+(EN?" made ":" принёс ")+num(topV)+" SOL, "+(EN?"and ":"а ")+devName(bot)+(EN?" lost ":" дал ")+num(botV)+" SOL."}
function streakDays(){var len=new Date(Y,Mo+1,0).getDate(),last=0;for(var d=1;d<=len;d++)if(rec(d).t.length)last=d;if(!last)return 0;var n=0;for(var d=last;d>=1;d--){var r=rec(d);if(!r.t.length)break;if(net(d)>0)n++;else break}return n}
function goalInfo(){var len=new Date(Y,Mo+1,0).getDate(),sum=0;for(var d=1;d<=len;d++)sum+=net(d);sum=r3(sum);var i=0;while(i<3&&sum>=RANKS[i+1][0])i++;var nx=RANKS[i+1];if(!nx)return null;var b=RANKS[i][0],pct=Math.max(0,Math.min(100,Math.round((sum-b)/(nx[0]-b)*100)));var left=r3(nx[0]-sum);var now=new Date(),today=(Y===now.getFullYear()&&Mo===now.getMonth())?now.getDate():len,daysLeft=Math.max(1,len-today+1),perDay=left>0?r3(left/daysLeft):0;return{pct:pct,left:left,name:nx[1],perDay:perDay}}
function renderExtra(){ins.textContent=insightText();var s=streakDays(),g=goalInfo();if(!g){gl.style.display="none";return}
gl.style.display="flex";ring.style.background="conic-gradient(#3ecf8e "+g.pct+"%,#1e2a44 0)";
ring.innerHTML='<div style="width:44px;height:44px;margin:6px;border-radius:50%;background:#09090b;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700">'+g.pct+"%</div>";
glText.innerHTML=(EN?"Still ":"Ещё ")+g.left+" SOL "+(EN?"to rank «"+g.name+"»":"до ранга «"+g.name+"»")+(g.perDay>0?(EN?" · "+g.perDay+"/day":" · "+g.perDay+"/день"):"")+(s>1?(" · "+s+" "+(EN?"days in profit in a row":"дней в плюс подряд")):"")}
function calc(f){var len=new Date(f.y,f.m+1,0).getDate(),vals={},coins=[],have={},d;
(f.coins||[]).forEach(function(c){have[c.m]=1;coins.push({p:+c.p||0,x:c.x,sl:c.sl,d:c.d})});
for(d=1;d<=len;d++){var t=(f.manual[d]&&f.manual[d].t)||[],w=f.days[d];
if(w)vals[d]=w[0];else if(t.length)vals[d]=r3(t.reduce(function(a,x){return a+x[1]},0));
t.forEach(function(x){if(x[3]&&have[x[3]])return;if(x[0]==="Итог"&&!x[2]&&!x[3]&&f.coins)return;coins.push({p:+x[1]||0,x:null,sl:1,d:x[2]||""})})}
return {len:len,vals:vals,coins:coins}}
var warn=function(f){return f.fail?'<p class="neg" style="margin-top:12px">'+T.werr+"</p>":f.cfail?'<p class="neg" style="margin-top:12px">'+T.cerr+' <button class="rt" style="margin-top:8px">'+T.retry+"</button></p>":""};
function chart(v,len,f){var now=new Date(),end=f.y===now.getFullYear()&&f.m===now.getMonth()?now.getDate():len,p=[0],s=0;for(var d=1;d<=end;d++){s+=v[d]||0;p.push(s)}
var lo=Math.min.apply(0,p),hi=Math.max.apply(0,p),sp=hi-lo||1,path=p.map(function(x,i){return (i*340/(p.length-1)).toFixed(1)+" "+(112-(x-lo)/sp*102).toFixed(1)}).join(" L"),c=s<0?"#ff6b78":"#3ecf8e";
return '<svg viewBox="0 0 340 120" style="width:100%;display:block;margin-top:14px"><path d="M'+path+' L340 120 L0 120Z" fill="'+c+'" opacity=".09"/><path d="M'+path+'" fill="none" stroke="'+c+'" stroke-width="2"/></svg>'}
function stats(f){var c=calc(f),sold=c.coins.filter(function(x){return x.sl}),win=sold.filter(function(x){return x.p>0}),los=sold.filter(function(x){return x.p<0}),avg=function(a){return a.length?r3(a.reduce(function(s,x){return s+x.p},0)/a.length):null};
var mx=sold.reduce(function(a,x){return Math.max(a,x.x||0)},0),bp=sold.reduce(function(a,x){return Math.max(a,x.p)},0),worst=Object.keys(c.vals).reduce(function(a,d){return Math.min(a,c.vals[d])},0);
var kv=function(k,v,cls){return "<div><i>"+k+'</i><b class="'+(cls||"")+'">'+v+"</b></div>"},ap=avg(win),am=avg(los);
var week=[0,0,0,0,0,0,0];Object.keys(c.vals).forEach(function(d){week[(new Date(f.y,f.m,+d).getDay()+6)%7]+=c.vals[d]});var top=Math.max.apply(0,week.map(Math.abs))||1;
sbody.innerHTML=warn(f)+'<div class="lb">'+T.wr+'</div><div class="big">'+(sold.length?Math.round(win.length/sold.length*100)+"%<small>"+win.length+T.of+sold.length+"</small>":"—")+"</div>"+chart(c.vals,c.len,f)+
'<div class="kv">'+kv(T.ap,ap===null?"—":sol(ap),ap===null?"":"pos")+kv(T.am,am===null?"—":sol(am),am===null?"":"neg")+kv(T.best,mx>0?"×"+(1+mx/100).toFixed(1):bp>0?sol(r3(bp))+" SOL":"—")+kv(T.worst,worst<0?sol(r3(worst)):"—",worst<0?"neg":"")+"</div>"+
'<div class="h4">'+T.week+'</div><div class="bars">'+week.map(function(v,i){return '<div><p style="height:'+(v?Math.max(6,Math.abs(v)/top*78):2)+"px;background:"+(v>0?"#3ecf8e":v<0?"#ff6b78":"#2a2a2f")+'"></p><i>'+T.wd[i]+"</i></div>"}).join("")+"</div>";
if(!sold.length)sbody.innerHTML+=cta();sbody.onclick=function(e){if(e.target.closest(".rt"))return paint();var b=e.target.closest(".cta");if(b){go(0);setTimeout(function(){var w=$("win");if(w){w.scrollIntoView({block:"center"});w.focus()}},60)}};rank.style.display=""}
function askBase(){if(baseAsked||!tg||!tg.initData)return;baseAsked=true;fetch("https://onchain-bot.otrebyy.workers.dev/gold",{method:"POST",body:JSON.stringify({i:tg.initData})}).then(function(r){return r.json()}).then(function(j){if(!j.w)return;base={};j.w.forEach(function(w){base[w[0]]=w[1]});if(tab===2)paint()}).catch(function(){baseAsked=false})}
function devs(f){var c=calc(f),map={},unknown=0;c.coins.forEach(function(x){if(!x.d){unknown++;return}var g=map[x.d]||(map[x.d]={d:x.d,n:0,w:0,p:0});g.n++;if(x.sl&&x.p>0)g.w++;g.p+=x.p});
var list=Object.keys(map).map(function(k){var g=map[k];g.p=r3(g.p);return g}).sort(function(a,b){return b.p-a.p}),good=list.filter(function(g){return g.p>0}),bad=list.filter(function(g){return !(g.p>0)}).reverse();
var row=function(g){var a=g.d,short=ok(a)?a.slice(0,4)+"…"+a.slice(-4):esc(a);return '<div class="row" data-a="'+esc(a)+'"><div><b>'+short+"</b>"+(base&&base[a]!==undefined?"<em>"+T.base+(base[a]?" · "+esc(base[a]):"")+"</em>":"")+"<i>"+T.coins+": "+g.n+" · "+T.win+": "+g.w+'</i></div><span class="'+cl(g.p)+'">'+sol(g.p)+"</span></div>"};
var sec=function(t,l){return l.length?'<div class="h4">'+t+"</div>"+l.map(row).join(""):""};
td.innerHTML=warn(f)+'<div class="lb">'+T.devs+'</div><div class="big">'+list.length+"<small>"+T.wal+"</small></div>"+(list.length?'<div class="seg3">'+[T.all,T.plus,T.minus].map(function(n,i){return '<button data-f="'+i+'" class="'+(filter===i?"on":"")+'">'+n+"</button>"}).join("")+"</div>"+(filter!==2?sec(T.good,good):"")+(filter!==1?sec(T.bad,bad):""):(f.cfail?"":'<p class="sub">'+T.nodev+"</p>"))+(unknown&&list.length?'<p class="sub" style="margin-top:12px">'+T.unknown+unknown+"</p>":"")+(list.length?"":cta());
td.onclick=function(e){if(e.target.closest(".rt"))return paint();var cb=e.target.closest(".cta");if(cb){go(0);setTimeout(function(){var w=$("win");if(w){w.scrollIntoView({block:"center"});w.focus()}},60);return}var b=e.target.closest("[data-f]");if(b){filter=+b.dataset.f;return devs(f)}var r=e.target.closest("[data-a]");if(r)navigator.clipboard.writeText(r.dataset.a).then(function(){var el=r.querySelector("b"),old=el.textContent;el.textContent=T.copy;setTimeout(function(){el.textContent=old},1200)})};
askBase()}
function trRow(r){var sub=[];if(r.day)sub.push(r.day+" "+G[Mo]);else sub.push(T.fromw);var ds=r.dev&&ok(r.dev)?r.dev.slice(0,4)+"…"+r.dev.slice(-4):"";if(ds)sub.push(ds);return '<div class="row" data-a="'+esc(r.dev||"")+'"><div><b>'+esc(r.name)+'</b><i>'+sub.join(" · ")+'</i></div><span class="'+cl(r.p)+'">'+sol(r.p)+"</span></div>"}
function trades(f){var have={};(f.coins||[]).forEach(function(c){if(c.m)have[c.m]=1});var rows=[];(f.coins||[]).forEach(function(c){rows.push({day:null,name:c.m?c.m.slice(0,4)+"…"+c.m.slice(-4):"?",p:+c.p||0,dev:c.d})});var len=new Date(f.y,f.m+1,0).getDate();for(var d=1;d<=len;d++){((f.manual[d]||{}).t||[]).forEach(function(x){if(x[3]&&have[x[3]])return;rows.push({day:d,name:x[0],p:x[1],dev:x[2]})})}rows.sort(function(a,b){return (b.day||0)-(a.day||0)});var win=rows.filter(function(r){return r.p>0}).length;tt.innerHTML=warn(f)+'<div class="lb">'+T.alltr+'</div><div class="big">'+rows.length+'<small>'+(rows.length?Math.round(win/rows.length*100)+"% "+T.wr:"")+"</small></div>"+(rows.length?rows.map(trRow).join(""):'<p class="sub">'+T.notr+"</p>"+cta());tt.onclick=function(e){var cb=e.target.closest(".cta");if(cb){go(0);setTimeout(function(){var w=$("win");if(w){w.scrollIntoView({block:"center"});w.focus()}},60);return}var r=e.target.closest("[data-a]");if(!r||!r.dataset.a)return;navigator.clipboard.writeText(r.dataset.a).then(function(){var el=r.querySelector("b"),old=el.textContent;el.textContent=T.copy;setTimeout(function(){el.textContent=old},1200)})}}
var draw=render;render=function(){draw();renderExtra();if(tab===0)today();else if(state()!==sig){sig=state();paint()}};
go(0);render();
})();
