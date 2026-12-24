/* ONCHAIN cabinet: the whole mini app for a computer. Talks to the same server with the site session. */
(function(){
'use strict';
if(window.top!==window.self){try{window.top.location=window.self.location.href}catch(_){document.documentElement.innerHTML='';}return}
var API='https://onchain-bot.otrebyy.workers.dev';
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var MN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],MG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
var WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],WL=['понедельник','вторник','среда','четверг','пятница','суббота','воскресенье'];
var RANKS=[['Малыш',0],['Вдова',10],['Золотой',50],['Алмазный',100]];
var B58=/^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
var f2=function(v){v=Math.round(v*100)/100;return(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(2)},cls=function(v){return v>0?'up':v<0?'dn':''};
var sh=function(a){a=String(a||'');return a.length>12?a.slice(0,4)+'…'+a.slice(-4):a};
var plural=function(n,a,b,c){n=Math.abs(n)%100;var m=n%10;return n>10&&n<20?c:m>1&&m<5?b:m===1?a:c};
var hue=function(s){var h=0;s=String(s);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h};
var ava=function(t){t=String(t||'?');return'<span class="ava" style="background:hsl('+hue(t)+' 34% 64%)">'+esc(t.replace('$','').replace('@','').slice(0,2).toUpperCase())+'</span>'};
var tt;function toast(t){var e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){e.classList.remove('on')},2600)}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(_){return null}}
function copy(text,btn){var done=function(ok){toast(ok?'Скопировано':'Не получилось скопировать');if(btn&&ok){var o=btn.textContent;btn.textContent='Готово ✓';setTimeout(function(){btn.textContent=o},1400)}};
 if(navigator.clipboard)navigator.clipboard.writeText(text).then(function(){done(true)},function(){done(false)});else done(false)}
function safeUrl(u){return/^https:\/\//.test(u)?u:''}

/* ---------- web background: soft spider web that follows the cursor ---------- */
(function(){var s=$('#bgweb'),w=innerWidth,h=innerHeight,cx=w*.92,cy=-h*.05,d='';var n=18;for(var i=0;i<n;i++){var a=Math.PI*(.45+i/(n-1)*.6);d+='M'+cx+' '+cy+'L'+(cx+Math.cos(a)*h*2)+' '+(cy+Math.sin(a)*h*2)}
 for(var r=60;r<h*2;r*=1.18){var p='';for(i=0;i<n;i++){a=Math.PI*(.45+i/(n-1)*.6);var q=r*(1-.04*Math.sin(i*2.3));p+=(i?'L':'M')+(cx+Math.cos(a)*q).toFixed(1)+' '+(cy+Math.sin(a)*q).toFixed(1)}d+=p}
 s.setAttribute('viewBox','0 0 '+w+' '+h);s.innerHTML='<path d="'+d+'"/>';
 addEventListener('pointermove',function(e){s.style.transform='translate('+(e.clientX/w-.5)*-10+'px,'+(e.clientY/h-.5)*-8+'px)'},{passive:true})})();

/* ---------- session ---------- */
var m=/[#&]s=([^&]+)/.exec(location.hash);
if(m){var tok='';try{tok=decodeURIComponent(m[1])}catch(_){}if(tok.length<3000&&/(^|&)auth_date=\d+/.test(tok)&&/(^|&)hash=[0-9a-f]{32,128}/.test(tok))ls('oc_web',tok);history.replaceState(null,'',location.pathname+'#home')}
var DEMO=/[?&]demo=1/.test(location.search);
var S=DEMO?'demo':ls('oc_web')||'',U=null;
if(!DEMO){try{var pp=new URLSearchParams(S);U=JSON.parse(pp.get('user'));if(!U||!U.id||Date.now()/1000-(+pp.get('auth_date'))>2592000)U=null}catch(_){U=null}}
else U={id:1,first_name:'Гость',username:'demo'};
window.OC_SPIDER=innerWidth>820?{px:124,minLen:.6,maxLen:.64,scale:.72,z:30,roam:false}:{side:.92,minLen:.05,maxLen:.12,scale:.55,z:30,roam:false};
if(!U){$('#login').hidden=false;window.OC_SPIDER={side:.9,minLen:.18,maxLen:.42,scale:1.05,z:30};return}
$('#app').hidden=false;
function logout(){var id=U&&U.id;['oc_web','oc_pay','oc_sub_'+id,'oc_jlock_'+id,'oc_cab_'+id].forEach(function(k){ls(k,null)});try{Object.keys(localStorage).forEach(function(k){if(id&&(k.indexOf(id+'_')===0||k.indexOf('oc_q_'+id)===0||k==='wallet_'+id))localStorage.removeItem(k)})}catch(_){}location.replace('cabinet.html')}

/* ---------- server ---------- */
function api(path,body){if(DEMO)return demoApi(path,body||{});body=Object.assign({i:S},body||{});
 return fetch(API+path,{method:'POST',body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return{e:'bad'}}).then(function(j){j.__s=r.status;if(r.status===403&&j.e==='auth'&&path==='/sub'){toast('Вход устарел, войди ещё раз');setTimeout(logout,1600)}return j})})}
var store={get:function(keys){return api('/store',{op:'get',k:keys}).then(function(j){return j.d||{}})},
 set:function(obj){return api('/store',{op:'set',d:obj}).then(function(j){if(!j.ok)throw new Error(j.e||'store');return j})}};

/* ---------- account state ---------- */
var ACC={sub:null,owner:false,journal:false,loaded:false};
function rankIdx(v){var i=0;RANKS.forEach(function(r,j){if(v>=r[1])i=j});return i}
function canJournal(){return ACC.owner||!!ACC.sub||ACC.journal}
function canBase(){return ACC.owner||(!!ACC.sub&&!ACC.sub.trial)||(!!ACC.sub)}
function canGold(){return ACC.owner||(!!ACC.sub&&(ACC.sub.plan==='gold'||ACC.sub.plan==='diamond'))}
function loadAcc(){var c=ls('oc_cab_'+U.id);if(c)try{Object.assign(ACC,JSON.parse(c))}catch(_){}
 return api('/sub').then(function(j){if(j.__s!==200)return;var s=j.sub;if(s&&s.until<Date.now())s=null;ACC={sub:s,owner:!!j.owner,journal:!!j.journal||!!s,loaded:true,order:j.order||null};ls('oc_cab_'+U.id,JSON.stringify(ACC));paintMe()}).catch(function(){toast('Нет связи с сервером, показываю сохранённое')})}
function paintMe(){var name=U.first_name||U.username||'Трейдер';$('#av').textContent=name.slice(0,1).toUpperCase();$('#mn').textContent=name;
 $('#mp').textContent=ACC.owner?'Создатель':ACC.sub?ACC.sub.name+(ACC.sub.trial?', пробный':''):ACC.journal?'Журнал':'Без подписки';
 $$('#nav a').forEach(function(a){var k=a.dataset.k,locked=(k==='wallets'||k==='x'||k==='calls')&&!canGold()||(k==='journal'&&!canJournal())||(k==='base'&&!canBase());var l=a.querySelector('.lk');
  if(locked&&!l)a.insertAdjacentHTML('beforeend','<svg class="lk" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>');if(!locked&&l)l.remove()})}

/* ---------- router ---------- */
var VIEWS={home:home,journal:journal,base:base,wallets:wallets,x:xacc,calls:calls,plans:plans,profile:profile};
var cur='';
function route(){var h=(location.hash.slice(1)||'home').split('?')[0],pm=/^pay-(\w+)$/.exec(h);if(pm){location.hash='plans';setTimeout(function(){payModal(pm[1])},50);return}
 if(!VIEWS[h])h='home';cur=h;$$('#nav a').forEach(function(a){a.classList.toggle('on',a.dataset.k===h)});
 var main=$('#main');main.innerHTML='';var v=document.createElement('div');v.className='view';main.appendChild(v);scrollTo(0,0);VIEWS[h](v);
 document.title='ONCHAIN — '+({home:'кабинет',journal:'журнал',base:'база знаний',wallets:'кошельки',x:'аккаунты X',calls:'Call Bot',plans:'тарифы',profile:'профиль'}[h])}
addEventListener('hashchange',function(){if(/[#&]s=/.test(location.hash)){location.reload();return}route()});
function head(v,title,sub,act){v.insertAdjacentHTML('beforeend','<div class="ph"><div><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div><div class="act">'+(act||'')+'</div></div>')}
function lockView(v,title,text,plan){v.insertAdjacentHTML('beforeend','<div class="lock"><svg class="l" viewBox="0 0 40 40"><use href="#spi"/></svg><h2>'+title+'</h2><p>'+text+'</p><a class="btn gold" href="#plans">'+(plan?'Открыть с '+plan:'Выбрать тариф')+'</a></div>')}

/* ---------- overview ---------- */
var WEBSVG='<svg class="web" viewBox="0 0 100 100"><path d="M100 0L0 0M100 0L8 40M100 0L30 72M100 0L62 94M100 0L100 100"/><path d="M75 0Q78 9 77 10Q81 16 83 19Q89 22 90 23Q97 23 100 25M50 0Q56 17 54 20Q62 31 65 36Q77 43 81 47Q93 46 100 50M22 0Q32 27 29 31Q43 48 47 55Q65 65 71 72Q90 69 100 78"/></svg>';
function home(v){var name=U.first_name||U.username||'трейдер';
 v.innerHTML='<div class="ph"><div><p class="mu">'+greet()+'</p><h1 class="hello">'+esc(name)+'</h1></div><div class="act"><a class="btn gh sm" href="https://t.me/onchain_miniapp_bot" target="_blank" rel="noopener">Приложение в Telegram</a></div></div>'+
 '<div class="grid"><div class="c5" id="hsub"></div><div class="c7"><div class="pn" id="hmon" style="height:100%"><div class="spin"></div></div></div>'+
 '<div class="c12"><div class="tiles" id="htiles"></div></div></div>';
 var draw=function(){var s=ACC.sub,box=$('#hsub',v);if(!box)return;
  if(s){var left=Math.max(0,Math.ceil((s.until-Date.now())/864e5)),tot=s.trial?2:30;
   box.innerHTML='<div class="subcard">'+WEBSVG+'<div><small>Моя подписка</small><b>'+esc(s.name)+'</b></div><div><p>'+(s.own?'Всё открыто навсегда':(s.trial?'Пробный доступ, ':'')+'активна до '+new Date(s.until).toLocaleDateString('ru-RU')+(left<=3?', осталось '+left+' '+plural(left,'день','дня','дней'):''))+'</p>'+(s.own?'':'<div class="bar" style="margin:12px 0 16px"><i style="width:'+Math.min(100,left/tot*100)+'%"></i></div>')+'<div style="display:flex;gap:10px;flex-wrap:wrap">'+(s.own?'':'<a class="btn gold sm" href="#pay-'+(s.plan==='diamond'?'diamond':s.plan)+'">Продлить</a>')+(s.invite&&(s.plan!=='silver'||s.trial)?'<a class="btn gh sm" href="'+esc(safeUrl(s.invite))+'" target="_blank" rel="noopener">Закрытая группа</a>':'')+'</div></div></div>'}
  else box.innerHTML='<div class="subcard none">'+WEBSVG+'<div><small>Моя подписка</small><b>'+(ACC.journal?'Журнал':'Нет')+'</b></div><div><p>'+(ACC.journal?'Открыт только журнал сделок. Возьми Silver или выше, чтобы открыть базу и остальное.':'Выбери тариф, и доступ откроется здесь сам, за пару минут после оплаты.')+'</p><div style="margin-top:16px"><a class="btn gold sm" href="#plans">Выбрать тариф</a></div></div></div>';
  var T=[['journal','Журнал','Календарь сделок, статистика, девы',canJournal(),'<rect x="4" y="3" width="15" height="18" rx="2"/><path d="M8 3v18M11 8h5M11 12h5"/>'],['base','База знаний','Словарь, гайд, инструменты, стратегия',canBase(),'<path d="M3 5.5C6 4 9 4 12 6c3-2 6-2 9-.5V19c-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5z"/><path d="M12 6v13.5"/>'],['wallets','Кошельки','База кошельков для трекера',canGold(),'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M16 12.5h2M3 9.5h18"/>'],['x','Аккаунты X','За кем следить, чтобы видеть инфу раньше',canGold(),'<path d="M4 4l16 16M20 4L4 20"/>'],['calls','Call Bot и группа','Коллы от девов и закрытый чат',canGold(),'<path d="M4 10v4l11 5V5z"/><path d="M15 9a3 3 0 010 6"/>'],['plans','Тарифы','Silver, Gold, Diamond, Journal',true,'<path d="M12 2l3 6 6 .9-4.5 4.3 1 6.3L12 16.6 6.5 19.5l1-6.3L3 8.9 9 8z"/>']];
  $('#htiles',v).innerHTML=T.map(function(t){return'<a class="tile'+(t[3]?'':' lock')+'" href="#'+t[0]+'"><svg viewBox="0 0 24 24">'+t[4]+'</svg><b>'+t[1]+(t[3]?'':' <span class="chip">закрыто</span>')+'</b><span>'+t[2]+'</span></a>'}).join('')};
 draw();loadAcc().then(draw);
 // month result from the journal
 var now=new Date();loadMonth(now.getFullYear(),now.getMonth()).then(function(M){var box=$('#hmon',v);if(!box)return;var days=monthDays(M),S2=stats(days),rk=rankIdx(S2.tot),nx=RANKS[rk+1];
  var pts=[],acc=0;days.forEach(function(d){if(d.dt<=TODAY){acc+=d.v;pts.push(acc)}});
  box.innerHTML='<div class="hd"><h3>'+MN[now.getMonth()]+'</h3><span>'+(canJournal()?'из журнала':'журнал закрыт')+'</span></div><div style="display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap"><div><div class="big '+cls(S2.tot)+'">'+f2(S2.tot)+'<small>SOL</small></div><p class="mu" style="margin-top:6px">'+S2.act+' '+plural(S2.act,'торговый день','торговых дня','торговых дней')+', дней в плюсе '+S2.plus+'</p></div><div style="min-width:220px"><span class="chip g">Ранг: '+RANKS[rk][0]+'</span><div class="bar" style="margin:12px 0 6px"><i style="width:'+(nx?Math.max(0,Math.min(100,(S2.tot-RANKS[rk][1])/(nx[1]-RANKS[rk][1])*100)):100)+'%"></i></div><small class="mu">'+(nx?'до ранга «'+nx[0]+'» '+Math.max(0,nx[1]-S2.tot).toFixed(1)+' SOL':'высший ранг')+'</small></div></div>'+spark(pts)+'<a class="btn gh sm" href="#journal" style="margin-top:14px">Открыть журнал</a>'}).catch(function(){var b=$('#hmon',v);if(b)b.innerHTML='<p class="empty">Журнал не загрузился. Обнови страницу.</p>'})}
function greet(){var h=new Date().getHours();return h<5?'Доброй ночи':h<12?'Доброе утро':h<18?'Добрый день':'Добрый вечер'}
function spark(p){if(p.length<2)return'<p class="mu" style="margin-top:16px">Здесь появится график месяца, когда добавишь сделки.</p>';var mx=Math.max.apply(0,p.concat([0])),mn=Math.min.apply(0,p.concat([0])),W=600,H=90;
 var d=p.map(function(v,i){return(i?'L':'M')+(i/(p.length-1)*W).toFixed(1)+' '+(H-(v-mn)/((mx-mn)||1)*H).toFixed(1)}).join('');
 return'<svg viewBox="0 0 '+W+' '+(H+4)+'" preserveAspectRatio="none" style="width:100%;height:90px;margin-top:16px;overflow:visible"><defs><linearGradient id="hg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c9a35e" stop-opacity=".3"/><stop offset="1" stop-color="#c9a35e" stop-opacity="0"/></linearGradient></defs><path d="'+d+'L'+W+' '+H+'L0 '+H+'Z" fill="url(#hg)"/><path d="'+d+'" fill="none" stroke="#e6c98f" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>'}

/* ---------- journal data (same keys as the app: j_Y_M_D) ---------- */
var now0=new Date(),TODAY=new Date(now0.getFullYear(),now0.getMonth(),now0.getDate());
var MCACHE={},WALLET=null,PNL={};
function pref(y,mo){return'j_'+y+'_'+(mo+1)+'_'}
function loadMonth(y,mo){var p=pref(y,mo),keys=[];for(var d=1;d<=31;d++)keys.push(p+d);var data={};
 keys.forEach(function(k,i){var v=ls(U.id+'_'+k);if(v)try{data[i+1]=JSON.parse(v)}catch(_){}});
 if(!canJournal()&&ACC.loaded)return Promise.resolve({y:y,mo:mo,data:data,w:null});
 return store.get(keys).then(function(r){for(var d=1;d<=31;d++){var v=r[p+d];if(v)try{data[d]=JSON.parse(v);ls(U.id+'_'+p+d,v)}catch(_){}else if(v===''){delete data[d];ls(U.id+'_'+p+d,null)}}
  var M={y:y,mo:mo,data:data,w:null};MCACHE[y+'-'+mo]=M;return withWallet(M)}).catch(function(){return{y:y,mo:mo,data:data,w:null}})}
function getWallet(){if(WALLET!==null)return Promise.resolve(WALLET);var saved=ls('wallet_'+U.id)||'';
 return store.get(['wallet']).then(function(r){WALLET=typeof r.wallet==='string'?r.wallet:saved;return WALLET}).catch(function(){WALLET=saved;return WALLET})}
function withWallet(M){return getWallet().then(function(w){if(!w)return M;var key=w+M.y+'-'+M.mo;if(PNL[key]){M.w=PNL[key];return M}
 return api('/pnl',{w:w,m:M.y+'-'+String(M.mo+1).padStart(2,'0')}).then(function(j){if(j.d){PNL[key]=j.d;M.w=j.d}else M.werr=j.__s===429?'Лимит запросов к кошельку, попробуй через 10 минут':'Кошелёк не загрузился';return M}).catch(function(){M.werr='Кошелёк не загрузился';return M})})}
function dayRec(M,d){return M.data[d]||{t:[],n:''}}
function monthDays(M){var out=[],len=new Date(M.y,M.mo+1,0).getDate();for(var d=1;d<=len;d++){var r=dayRec(M,d),dt=new Date(M.y,M.mo,d),wd=M.w&&M.w[d];
  var t=r.t.map(function(x){return{c:x[0],v:+x[1]||0,dev:x[2]||'',ca:x[3]||''}});var v=wd?+wd[0]:t.reduce(function(a,x){return a+x.v},0);out.push({d:d,dt:dt,t:t,n:r.n||'',w:wd||null,v:Math.round(v*1000)/1000,has:!!(wd||t.length)})}return out}
function stats(days){var act=days.filter(function(d){return d.has}),tot=act.reduce(function(a,d){return a+d.v},0),tr=[];act.forEach(function(d){if(d.w)tr.push({c:'Кошелёк',v:d.v,d:d.d});else d.t.forEach(function(x){tr.push(Object.assign({d:d.d},x))})});
 var w=tr.filter(function(x){return x.v>0}),l=tr.filter(function(x){return x.v<0});var best=null,worst=null,st=0,mx=0;act.forEach(function(d){if(!best||d.v>best.v)best=d;if(!worst||d.v<worst.v)worst=d});
 act.forEach(function(d){st=d.v>0?st+1:0;mx=Math.max(mx,st)});
 return{act:act.length,tot:Math.round(tot*100)/100,tr:tr,w:w,l:l,wr:tr.length?Math.round(w.length/tr.length*100):0,best:best,worst:worst,streak:mx,ap:w.length?w.reduce(function(a,x){return a+x.v},0)/w.length:0,am:l.length?l.reduce(function(a,x){return a+x.v},0)/l.length:0,plus:act.filter(function(d){return d.v>0}).length,minus:act.filter(function(d){return d.v<0}).length,days:act}}

/* ---------- journal view ---------- */
var J={y:TODAY.getFullYear(),mo:TODAY.getMonth(),sel:TODAY.getDate(),tab:0,M:null,side:1,dvs:'v',dvf:'all',per:'m',hide:false,bg:ls('oc_cbg')||'w'};
function journal(v){if(ACC.loaded&&!canJournal()){head(v,'Журнал');lockView(v,'Журнал закрыт','Журнал сделок открывается с тарифом Journal ($9) или любой подпиской. Записи из приложения появятся здесь сами.','Journal');return}
 v.innerHTML='<div class="jbar"><div class="sumline" id="jsum"></div><div class="tabs" id="jtabs"><button data-t="0">Календарь</button><button data-t="1">Статистика</button><button data-t="2">Девы</button><button data-t="3">Карточка</button></div>'+
 '<div class="month" style="margin-left:auto"><button class="ib" id="jp" aria-label="Прошлый месяц">‹</button><b id="jm"></b><button class="ib" id="jn" aria-label="Следующий месяц">›</button></div><button class="wal" id="jw"><i></i><span></span></button></div><div id="jbody"><div class="spin"></div></div>';
 $('#jtabs',v).onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;J.tab=+b.dataset.t;jpaint()};
 $('#jp',v).onclick=function(){var d=new Date(J.y,J.mo-1,1);J.y=d.getFullYear();J.mo=d.getMonth();J.sel=new Date(J.y,J.mo+1,0).getDate();jload()};
 $('#jn',v).onclick=function(){var d=new Date(J.y,J.mo+1,1);if(d>TODAY)return;J.y=d.getFullYear();J.mo=d.getMonth();J.sel=Math.min(new Date(J.y,J.mo+1,0).getDate(),J.y===TODAY.getFullYear()&&J.mo===TODAY.getMonth()?TODAY.getDate():31);jload()};
 $('#jw',v).onclick=walletModal;loadGold().catch(function(){});jload()}
function jload(){var b=$('#jbody');if(b&&!J.M)b.innerHTML='<div class="spin"></div>';loadMonth(J.y,J.mo).then(function(M){J.M=M;if(cur==='journal')jpaint();if(M.werr)toast(M.werr)})}
function jpaint(){var M=J.M;if(!M||cur!=='journal')return;var days=monthDays(M),S2=stats(days),rk=rankIdx(S2.tot);
 $('#jm').textContent=MN[J.mo]+' '+J.y;$('#jn').disabled=new Date(J.y,J.mo+1,1)>TODAY;
 $('#jsum').innerHTML='<b class="'+cls(S2.tot)+'">'+f2(S2.tot)+' SOL</b><span class="mu">за месяц, винрейт '+S2.wr+'%</span><span class="chip g">'+RANKS[rk][0]+'</span>';
 var w=$('#jw');w.classList.toggle('on',!!WALLET);w.querySelector('span').innerHTML=WALLET?esc(sh(WALLET))+'<small>авто-учёт</small>':'Кошелёк<small>подключить</small>';
 $$('#jtabs button').forEach(function(b){b.classList.toggle('on',+b.dataset.t===J.tab)});
 var body=$('#jbody');body.innerHTML='';[jCal,jStats,jDevs,jCard][J.tab](body,days,S2)}
function jCal(body,days,S2){body.innerHTML='<div class="work"><div class="cal"><div class="ch">'+WD.map(function(w){return'<div>'+w+'</div>'}).join('')+'</div><div class="cg" id="cg"></div></div><div class="day" id="dpanel"></div></div>';
 var first=(new Date(J.y,J.mo,1).getDay()+6)%7,h='',mx=Math.max.apply(0,[.5].concat(days.map(function(d){return Math.abs(d.v)})));
 for(var i=0;i<first;i++)h+='<div class="d x"></div>';
 days.forEach(function(c){var fut=c.dt>TODAY,a=Math.min(1,Math.abs(c.v)/mx),bg=c.has&&c.v?'background:linear-gradient(0deg,'+(c.v>0?'rgba(95,196,143,':'rgba(226,105,90,')+(.05+a*.22).toFixed(3)+'),transparent 80%)':'';
  h+='<button class="d'+(c.d===J.sel?' sel':'')+(+c.dt===+TODAY?' today':'')+(fut?' fut':'')+'" data-d="'+c.d+'" style="'+bg+'"'+(fut?' disabled':'')+' aria-label="'+c.d+' '+MG[J.mo]+'"><span class="n"><b>'+c.d+'</b>'+(c.n?'<svg class="pen" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M2 10l1-3 5-5 2 2-5 5z"/></svg>':'')+'</span><span>'+(c.has?'<span class="v '+cls(c.v)+'">'+f2(c.v)+'</span>'+(c.w?'<span class="w"> кошелёк</span>':''):'')+'</span></button>'});
 var tail=(first+days.length)%7;if(tail)for(i=tail;i<7;i++)h+='<div class="d x"></div>';
 var cg=$('#cg',body);cg.innerHTML=h;cg.onclick=function(e){var b=e.target.closest('[data-d]');if(!b||b.disabled)return;J.sel=+b.dataset.d;$$('.d.sel',cg).forEach(function(x){x.classList.remove('sel')});b.classList.add('sel');jDay()};jDay()}
var TURN=0;
function jDay(){var M=J.M,box=$('#dpanel');if(!box)return;var d=J.sel,dt=new Date(J.y,J.mo,d),r=dayRec(M,d),wd=M.w&&M.w[d],tot=wd?+wd[0]:r.t.reduce(function(a,x){return a+(+x[1]||0)},0),fut=dt>TODAY;
 box.innerHTML='<div class="dh"><div class="t"><h2>'+d+' '+MG[J.mo]+'</h2><span>'+(+dt===+TODAY?'сегодня, ':'')+WL[(dt.getDay()+6)%7]+'</span></div><div class="tot '+cls(tot)+'">'+f2(tot)+'<small>SOL</small></div></div><div class="dl" id="dl"></div>'+
 (fut?'':'<div class="df"><textarea class="note" id="note" maxlength="600" placeholder="Заметка к дню: что сработало, что нет"></textarea>'+(wd?'':'<form class="add" id="addf" autocomplete="off"><input class="in" name="n" maxlength="24" placeholder="Монета" required><div class="pm"><button type="button" class="on p" data-s="1">+</button><button type="button" class="m" data-s="-1">−</button></div><input class="in w2" name="v" inputmode="decimal" placeholder="Сколько SOL, например 0.8" required><input class="in w2" name="dev" placeholder="Кошелёк дева (необязательно)" hidden><input class="in w2" name="ca" placeholder="Адрес монеты (необязательно)" hidden><div class="row"><button type="button" class="lnk" id="more">+ дев и адрес монеты</button><button class="btn gold sm">Добавить сделку</button></div></form>')+'</div>');
 var dl=$('#dl',box),h='';
 if(wd)h+='<div class="wsrc">С кошелька: покупок '+(+wd[1]||0)+', продаж '+(+wd[2]||0)+'. Ниже монеты за день.</div><div id="coins"><div class="spin"></div></div>';
 h+=r.t.map(function(x,i){var pv=+x[1]||0;return'<div class="tr">'+ava(x[0])+'<div style="min-width:0"><div class="nm">'+esc(x[0])+'</div><div class="meta">'+(x[2]?'<button class="cp" data-cp="'+esc(x[2])+'" title="Кошелёк дева">дев '+esc(sh(x[2]))+'</button>':'')+(x[3]?'<button class="cp" data-cp="'+esc(x[3])+'" title="Адрес монеты">'+esc(sh(x[3]))+'</button>':'')+'</div></div><div class="pv '+cls(pv)+'">'+f2(pv)+'</div><button class="del" data-del="'+i+'" aria-label="Удалить сделку">✕</button></div>'}).join('');
 if(!wd&&!r.t.length)h+='<p class="empty">'+(fut?'Этот день ещё не наступил.':'Сделок нет. Добавь первую ниже.')+'</p>';
 dl.innerHTML=h;
 dl.onclick=function(e){var c=e.target.closest('[data-cp]');if(c){copy(c.dataset.cp);return}var x=e.target.closest('[data-del]');if(x){if(!x.dataset.sure){x.dataset.sure=1;x.textContent='?';toast('Нажми ещё раз, чтобы удалить');return}var rr=dayRec(M,d);rr.t.splice(+x.dataset.del,1);saveDay(d,rr).then(function(){jpaint();if(window.OCSpider)OCSpider.drop()})}};
 var note=$('#note',box);if(note){note.value=r.n||'';var nt;note.oninput=function(){clearTimeout(nt);nt=setTimeout(function(){var rr=dayRec(M,d);rr.n=note.value.slice(0,600);saveDay(d,rr,true)},700)}}
 var f=$('#addf',box);if(f){var side=1;$$('.pm button',f).forEach(function(b){b.onclick=function(){side=+b.dataset.s;$$('.pm button',f).forEach(function(o){o.classList.toggle('on',o===b)})}});
  $('#more',f).onclick=function(){$$('.w2[hidden]',f).forEach(function(i){i.hidden=false});this.hidden=true};
  f.onsubmit=function(e){e.preventDefault();var n=f.n.value.trim(),p=parseFloat(f.v.value.replace(',','.').replace('−','-')),dev=f.dev.value.trim(),ca=f.ca.value.trim();
   if(!n)return toast('Напиши название монеты');if(!(Math.abs(p)>0)||Math.abs(p)>1e5)return toast('Напиши, сколько SOL, например 0.8');if(dev&&!B58.test(dev)||ca&&!B58.test(ca))return toast('Адрес не похож на Solana, скопируй целиком');
   var rr=dayRec(M,d);rr={t:rr.t.concat([[n.slice(0,24),Math.round(Math.abs(p)*side*1e4)/1e4,dev,ca]]),n:rr.n||''};saveDay(d,rr).then(function(ok){if(ok){toast('Сделка добавлена');if(window.OCSpider)OCSpider.celebrate();jpaint()}})}}
 if(wd)loadCoins(d,+wd[0])}
function saveDay(d,r,quiet){var M=J.M,k=pref(M.y,M.mo)+d,empty=!r.t.length&&!r.n,v=empty?'':JSON.stringify(r);if(v.length>4000){toast('На этот день больше не помещается');return Promise.resolve(false)}
 if(empty)delete M.data[d];else M.data[d]=r;ls(U.id+'_'+k,empty?null:v);var o={};o[k]=v;
 return store.set(o).then(function(){if(!quiet)return true;return true}).catch(function(){toast('Не сохранилось на сервере, проверь интернет');return false})}
function loadCoins(d,total){var my=++TURN,box=$('#coins');if(!box)return;var day=J.y+'-'+String(J.mo+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),key='c_'+WALLET+day;
 var paint=function(list){if(my!==TURN||!$('#coins'))return;list=(list||[]).filter(function(c){return B58.test(c.m)});
  $('#coins').innerHTML=list.length?list.map(function(c){var p=c.p,x=c.x;return'<div class="tr">'+ava(c.s)+'<div style="min-width:0"><div class="nm">'+esc(c.s)+'</div><div class="meta"><button class="cp" data-cp="'+esc(c.m)+'">'+esc(sh(c.m))+'</button><span class="devl" data-m="'+esc(c.m)+'">дев: ищу…</span></div></div><div class="pv '+cls(p)+'">'+(c.sl?(p==null?'':'≈ '+f2(p)):'<small>не продано</small>')+(c.sl&&x!=null?'<small>'+(x>0?'+':'')+esc(x)+'%</small>':'')+'</div></div>'}).join('')+'<p class="mu" style="font-size:12px;padding:6px 12px">Результат по монете за всё время. SOL примерно.</p>':'<p class="empty">Монеты за этот день не найдены</p>';
  devs(my)};
 var c=SC[key];if(c)return paint(c);api('/coins',{w:WALLET,day:day,sol:total}).then(function(j){if(!j.coins){if(my===TURN&&$('#coins'))$('#coins').innerHTML='<p class="empty">Монеты не загрузились. Открой день ещё раз.</p>';return}SC[key]=j.coins;paint(j.coins)}).catch(function(){})}
var SC={};
function devs(my){var els=$$('.devl'),p=Promise.resolve();els.forEach(function(el){p=p.then(function(){if(my!==TURN)return;var m=el.dataset.m,k='dev_'+m,v=ls(k);if(v){show(el,v);return}return new Promise(function(r){setTimeout(r,350)}).then(function(){return api('/coins',{mint:m})}).then(function(j){if(j.dev&&B58.test(j.dev)){ls(k,j.dev);show(el,j.dev)}else el.textContent='дев не найден'}).catch(function(){el.textContent=''})})});
 function show(el,d){el.innerHTML='<button class="cp" data-cp="'+esc(d)+'">дев '+esc(sh(d))+'</button>'+(GOLDW&&GOLDW[d]?' <span class="chip g">в базе</span>':'')}}
var GOLDW=null;
function loadGold(){if(!canGold())return Promise.resolve(null);if(GOLDJ)return Promise.resolve(GOLDJ);return api('/gold').then(function(j){if(j.__s!==200)return null;GOLDJ=j;GOLDW={};(j.w||[]).forEach(function(x){GOLDW[x[0]]=x});return j})}
var GOLDJ=null;
function walletModal(){modal('<h3>Авто-учёт по кошельку</h3><p>Вставь публичный адрес своего Solana-кошелька. Прибыль по дням будет подтягиваться сама, в приложении тоже. Сид-фразу и ключи сюда не вставляй никогда.</p>'+(WALLET?'<p>Сейчас подключён: <b>'+esc(sh(WALLET))+'</b></p>':'')+'<form id="wf" autocomplete="off"><input class="in" name="a" maxlength="44" placeholder="Публичный адрес кошелька" spellcheck="false"><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px">'+(WALLET?'<button type="button" class="btn gh sm" id="woff">Отключить</button>':'')+'<button class="btn gold sm">Подключить</button></div></form>');
 var f=$('#wf');f.onsubmit=function(e){e.preventDefault();var a=f.a.value.trim();if(!B58.test(a)){f.a.value='';toast('Это не публичный адрес Solana');return}setW(a)};var off=$('#woff');if(off)off.onclick=function(){setW('')}}
function setW(a){WALLET=a;ls('wallet_'+U.id,a||null);store.set({wallet:a}).catch(function(){});PNL={};closeModal();toast(a?'Кошелёк подключён':'Кошелёк отключён');J.M=null;jload()}
function jStats(body,days,S2){var W=860,H=240,acc=0,pts=days.filter(function(d){return d.dt<=TODAY}).map(function(d){acc+=d.v;return{d:d,v:acc}});
 var vs=pts.map(function(p){return p.v}),mx=Math.max.apply(0,vs.concat([1])),mn=Math.min.apply(0,vs.concat([0])),X=function(i){return pts.length>1?i/(pts.length-1)*W:0},Y=function(v){return 12+(mx-v)/((mx-mn)||1)*(H-24)};
 var line=pts.map(function(p,i){return(i?'L':'M')+X(i).toFixed(1)+' '+Y(p.v).toFixed(1)}).join(''),z=Y(0);
 var wd=[0,0,0,0,0,0,0];S2.days.forEach(function(d){wd[(d.dt.getDay()+6)%7]+=d.v});var wm=Math.max.apply(0,[.5].concat(wd.map(Math.abs)));
 var co={};S2.tr.forEach(function(t){if(t.c!=='Кошелёк')co[t.c]=(co[t.c]||0)+t.v});var cs=Object.keys(co).map(function(k){return[k,co[k]]}).sort(function(a,b){return b[1]-a[1]});
 body.innerHTML='<div class="grid"><div class="pn c8"><div class="hd"><h3>Рост за месяц</h3><span>накопленный результат по дням</span></div><div class="big '+cls(S2.tot)+'">'+f2(S2.tot)+'<small>SOL</small></div><div class="chart" id="eq" style="position:relative;margin-top:16px"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" style="height:'+H+'px">'+
 '<defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c9a35e" stop-opacity=".28"/><stop offset="1" stop-color="#c9a35e" stop-opacity="0"/></linearGradient></defs>'+[0,.25,.5,.75,1].map(function(q){return'<line x1="0" x2="'+W+'" y1="'+(12+q*(H-24))+'" y2="'+(12+q*(H-24))+'" stroke="#22252c" stroke-dasharray="3 5"/>'}).join('')+
 '<line x1="0" x2="'+W+'" y1="'+z+'" y2="'+z+'" stroke="#3a3e46"/>'+(pts.length?'<path d="'+line+'L'+X(pts.length-1)+' '+z+'L0 '+z+'Z" fill="url(#ga)"/><path d="'+line+'" fill="none" stroke="#e6c98f" stroke-width="2.2" vector-effect="non-scaling-stroke"/>':'')+
 '<line id="cx" y1="0" y2="'+H+'" stroke="#8f8b84" stroke-dasharray="2 3" opacity="0"/><circle id="cd" r="5" fill="#060607" stroke="#e6c98f" stroke-width="2" opacity="0"/></svg><div class="tip" id="tip"></div></div></div>'+
 '<div class="pn c4"><div class="hd"><h3>Итоги</h3><span>'+MN[J.mo].toLowerCase()+'</span></div><div class="kv"><span>Винрейт</span><b>'+S2.wr+'%</b><span>Сделок</span><b>'+S2.tr.length+'</b><span>Средний плюс</span><b class="up">'+f2(S2.ap)+'</b><span>Средний минус</span><b class="dn">'+f2(S2.am)+'</b><span>Лучший день</span><b class="'+cls(S2.best?S2.best.v:0)+'">'+(S2.best?f2(S2.best.v):'—')+'</b><span>Худший день</span><b class="'+cls(S2.worst?S2.worst.v:0)+'">'+(S2.worst?f2(S2.worst.v):'—')+'</b><span>Дней в плюс подряд</span><b>'+S2.streak+'</b></div></div>'+
 '<div class="pn c6"><div class="hd"><h3>По дням недели</h3><span>сумма, SOL</span></div><div class="wd">'+wd.map(function(x,i){return'<div><em class="'+cls(x)+'">'+(x?f2(x):'')+'</em><i style="height:'+(Math.abs(x)/wm*110+3)+'px;background:'+(x>=0?'var(--up)':'var(--dn)')+';opacity:'+(x?.85:.2)+'"></i><span>'+WD[i]+'</span></div>'}).join('')+'</div></div>'+
 '<div class="pn c6"><div class="hd"><h3>Монеты</h3><span>лучшие и худшие из ручных записей</span></div>'+(cs.length?cs.slice(0,3).concat(cs.length>3?cs.slice(-2):[]).map(function(c){return'<div class="tr" style="grid-template-columns:34px 1fr auto">'+ava(c[0])+'<div class="nm">'+esc(c[0])+'</div><b class="'+cls(c[1])+'">'+f2(c[1])+'</b></div>'}).join(''):'<p class="empty">Добавь сделки вручную, и здесь появятся лучшие и худшие монеты.</p>')+'</div></div>';
 var eq=$('#eq',body),svg=eq&&eq.querySelector('svg');if(!svg||!pts.length)return;
 eq.onpointermove=function(e){var r=svg.getBoundingClientRect(),i=Math.max(0,Math.min(pts.length-1,Math.round((e.clientX-r.left)/r.width*(pts.length-1)))),p=pts[i],x=X(i),y=Y(p.v);
  $('#cx',eq).setAttribute('x1',x);$('#cx',eq).setAttribute('x2',x);$('#cx',eq).setAttribute('opacity',1);$('#cd',eq).setAttribute('cx',x);$('#cd',eq).setAttribute('cy',y);$('#cd',eq).setAttribute('opacity',1);
  var tp=$('#tip',eq);tp.style.opacity=1;tp.style.left=x/W*r.width+'px';tp.style.top=y/H*r.height+'px';tp.innerHTML=p.d.d+' '+MG[J.mo]+'<br><b class="'+cls(p.v)+'">'+f2(p.v)+' SOL</b>'};
 eq.onpointerleave=function(){$('#tip',eq).style.opacity=0;$('#cx',eq).setAttribute('opacity',0);$('#cd',eq).setAttribute('opacity',0)}}
function jDevs(body,days,S2){var g={};days.forEach(function(d){d.t.forEach(function(t){if(!t.dev)return;(g[t.dev]=g[t.dev]||{n:t.dev,t:[]}).t.push(t)})});
 var draw=function(){var a=Object.keys(g).map(function(k){var x=g[k],v=x.t.reduce(function(s,t){return s+t.v},0);return{n:k,t:x.t,v:v,c:x.t.length,wr:Math.round(x.t.filter(function(t){return t.v>0}).length/x.t.length*100),avg:v/x.t.length}});
  var good=a.filter(function(x){return x.v>0}).length,bad=a.length-good;if(J.dvf==='p')a=a.filter(function(x){return x.v>0});if(J.dvf==='m')a=a.filter(function(x){return x.v<=0});a.sort(function(x,y){return y[J.dvs]-x[J.dvs]});
  var th=function(k,l){return'<th class="'+(J.dvs===k?'on':'')+'"><button data-s="'+k+'">'+l+(J.dvs===k?' ↓':'')+'</button></th>'};
  body.innerHTML='<div class="grid"><div class="pn c4"><div class="hd"><h3>Приносят прибыль</h3></div><div class="big up">'+good+'<small>'+plural(good,'дев','дева','девов')+'</small></div></div><div class="pn c4"><div class="hd"><h3>Лучше не заходить</h3></div><div class="big dn">'+bad+'<small>'+plural(bad,'дев','дева','девов')+'</small></div></div><div class="pn c4"><div class="hd"><h3>Как это считается</h3></div><p class="mu" style="font-size:14px">По сделкам, где ты указал кошелёк дева. Метка «в базе» значит, что дев есть в базе Gold.</p></div>'+
  '<div class="pn c12" style="padding:8px 8px 4px"><div class="hd" style="padding:12px 14px 0"><h3>Девы за месяц</h3><div class="seg" id="dvf"><button data-f="all">Все</button><button data-f="p">В плюс</button><button data-f="m">В минус</button></div></div>'+
  (a.length?'<table><thead><tr><th>Дев</th>'+th('c','Монет')+th('wr','Винрейт')+th('avg','В среднем')+th('v','Итог, SOL')+'</tr></thead><tbody>'+a.map(function(x){return'<tr><td><div style="display:flex;align-items:center;gap:12px">'+ava(x.n.slice(0,2))+'<div><button class="cp" data-cp="'+esc(x.n)+'">'+esc(sh(x.n))+'</button>'+(GOLDW&&GOLDW[x.n]?' <span class="chip g">в базе</span>':'')+'<br><small class="mu">'+x.t.map(function(t){return esc(t.c)}).join(', ')+'</small></div></div></td><td>'+x.c+'</td><td>'+x.wr+'%</td><td class="'+cls(x.avg)+'">'+f2(x.avg)+'</td><td class="'+cls(x.v)+'" style="font-weight:600">'+f2(x.v)+'</td></tr>'}).join('')+'</tbody></table>':'<p class="empty">За этот месяц нет сделок с кошельком дева. Указывай кошелёк дева, когда добавляешь сделку.</p>')+'</div></div>';
  $$('#dvf button',body).forEach(function(b){b.classList.toggle('on',b.dataset.f===J.dvf)})};
 body.onclick=function(e){var s=e.target.closest('[data-s]'),f=e.target.closest('[data-f]'),c=e.target.closest('[data-cp]');if(s){J.dvs=s.dataset.s;draw()}if(f){J.dvf=f.dataset.f;draw()}if(c)copy(c.dataset.cp)};
 draw();loadGold().then(function(){if(J.tab===2&&cur==='journal')draw()})}
function jCard(body,days,S2){body.innerHTML='<div class="cardw"><canvas id="cv" width="1600" height="900" aria-label="Карточка результата"></canvas><div class="opt pn"><div><h4>Период</h4><div class="seg" id="per"><button data-p="m">Месяц</button><button data-p="d">Выбранный день</button></div></div><div><h4>Фон</h4><div class="sw" id="bgs"></div><input type="file" id="file" accept="image/*" hidden></div><div><div class="tg"><span>Скрыть сумму</span><button class="sx" id="hide" aria-label="Скрыть сумму"></button></div></div><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn gold sm" id="dlc">Скачать картинку</button><button class="btn gh sm" id="tgc">Отправить себе в Telegram</button></div><p class="mu" style="font-size:13px">Свой фон хранится только на этом компьютере.</p></div></div>';
 var BG=[['g','linear-gradient(135deg,#1c2129,#0b0d11)'],['w','radial-gradient(circle at 80% 10%,#2a3240,#0b0d11)'],['b','radial-gradient(circle at 80% 10%,#6b5329,#0b0d11)'],['u','#13171e']];
 var img=null;try{var u=ls('oc_cimg');if(u){img=new Image();img.onload=dr;img.src=u}}catch(_){}
 $('#bgs',body).innerHTML=BG.map(function(b){return'<button data-b="'+b[0]+'" style="background:'+b[1]+'" aria-label="Фон">'+(b[0]==='u'?'+':'')+'</button>'}).join('');
 function sync(){$$('#bgs button',body).forEach(function(b){b.classList.toggle('on',b.dataset.b===J.bg)});$$('#per button',body).forEach(function(b){b.classList.toggle('on',b.dataset.p===J.per)});$('#hide',body).classList.toggle('on',J.hide)}
 function dr(){var c=$('#cv');if(!c)return;var g=c.getContext('2d'),W=1600,H=900,dd=days[J.sel-1]||{v:0,t:[]},v=J.per==='m'?S2.tot:dd.v,tr=J.per==='m'?S2.tr.length:(dd.w?1:dd.t.length);
  g.fillStyle='#0b0d11';g.fillRect(0,0,W,H);
  if(J.bg==='u'&&img&&img.complete){var s=Math.max(W/img.width,H/img.height);g.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s);g.fillStyle='rgba(8,9,12,.62)';g.fillRect(0,0,W,H)}
  else{var gr=J.bg==='b'?g.createRadialGradient(1250,160,40,1250,160,1100):J.bg==='w'?g.createRadialGradient(1320,120,10,1320,120,900):g.createLinearGradient(0,0,W,H);if(J.bg==='b'){gr.addColorStop(0,'#5a4523');gr.addColorStop(.45,'#1d1710');gr.addColorStop(1,'#0b0d11')}else if(J.bg==='w'){gr.addColorStop(0,'#1c222c');gr.addColorStop(1,'#0b0d11')}else{gr.addColorStop(0,'#171b22');gr.addColorStop(1,'#0b0d11')}g.fillStyle=gr;g.fillRect(0,0,W,H);
   if(J.bg==='w'){g.strokeStyle='rgba(236,230,218,.07)';g.lineWidth=1.2;for(var i=0;i<14;i++){var a=i/14*Math.PI*2;g.beginPath();g.moveTo(1420,70);g.lineTo(1420+Math.cos(a)*800,70+Math.sin(a)*800);g.stroke()}for(var r=40;r<800;r+=r*.22+14){g.beginPath();for(i=0;i<=14;i++){a=i/14*Math.PI*2;var q=r*(1-.06*Math.sin(i*1.7));g[i?'lineTo':'moveTo'](1420+Math.cos(a)*q,70+Math.sin(a)*q)}g.stroke()}}}
  g.save();g.translate(96,84);g.scale(58/40,58/40);g.strokeStyle='#c9a35e';g.fillStyle='#c9a35e';g.lineWidth=1.4;g.lineCap='round';g.stroke(new Path2D('M20 0v11M17 17l-6-5-3-7M23 17l6-5 3-7M16 20H8L3 16M24 20h8l5-4M16 23l-6 5-2 8M24 23l6 5 2 8M17 26l-3 6v6M23 26l3 6v6'));g.beginPath();g.ellipse(20,15.5,3.2,3,0,0,7);g.fill();g.beginPath();g.ellipse(20,23,4.6,5.6,0,0,7);g.fill();g.restore();
  g.textBaseline='middle';g.fillStyle='#ece6da';g.font='600 30px Unbounded';g.fillText('ONCHAIN',176,116);g.fillStyle='#8f8b84';g.font='500 30px Onest';g.textAlign='right';g.fillText(J.per==='m'?MN[J.mo]+' '+J.y:J.sel+' '+MG[J.mo]+' '+J.y,W-100,116);g.textAlign='left';
  g.font='500 34px Onest';g.fillText(J.per==='m'?'Результат за месяц':'Результат за день',100,370);g.fillStyle=v>=0?'#5fc48f':'#e2695a';var big=J.hide?(v>=0?'В плюсе':'В минусе'):f2(v);g.font=J.hide?'600 130px Unbounded':'600 168px Unbounded';g.fillText(big,92,500);
  if(!J.hide){var bw=g.measureText(big).width;g.fillStyle='#8f8b84';g.font='500 52px Onest';g.fillText('SOL',92+bw+28,520)}
  g.strokeStyle='rgba(236,230,218,.12)';g.lineWidth=2;g.beginPath();g.moveTo(100,680);g.lineTo(W-100,680);g.stroke();
  var it=[['Сделок',String(tr)],['Винрейт',S2.wr+'%']];if(J.per==='m')it.push(['Ранг',RANKS[rankIdx(S2.tot)][0]],['Дней в плюсе',String(S2.plus)]);
  it.forEach(function(x,i){g.fillStyle='#8f8b84';g.font='500 28px Onest';g.fillText(x[0],100+i*360,730);g.fillStyle='#ece6da';g.font='500 48px Unbounded';g.fillText(x[1],100+i*360,800)});
  if(J.per==='m'&&S2.act>1){var acc=0,p=days.filter(function(d){return d.dt<=TODAY}).map(function(d){return acc+=d.v}),mx=Math.max.apply(0,p.concat([1])),mn=Math.min.apply(0,p.concat([0])),x0=980,x1=W-100,y0=250,y1=600;
   g.beginPath();p.forEach(function(q,i){var x=x0+i/(p.length-1)*(x1-x0),y=y1-(q-mn)/((mx-mn)||1)*(y1-y0);i?g.lineTo(x,y):g.moveTo(x,y)});g.strokeStyle='rgba(230,201,143,.9)';g.lineWidth=4;g.lineJoin='round';g.stroke();g.lineTo(x1,y1);g.lineTo(x0,y1);var gg=g.createLinearGradient(0,y0,0,y1);gg.addColorStop(0,'rgba(201,163,94,.22)');gg.addColorStop(1,'rgba(201,163,94,0)');g.fillStyle=gg;g.fill()}}
 body.onclick=function(e){var b=e.target.closest('[data-b]'),p=e.target.closest('[data-p]');if(b){if(b.dataset.b==='u'){$('#file').click();return}J.bg=b.dataset.b;ls('oc_cbg',J.bg)}if(p)J.per=p.dataset.p;if(e.target.closest('#hide'))J.hide=!J.hide;if(b||p||e.target.closest('#hide')){sync();dr()}
  if(e.target.closest('#dlc')){$('#cv').toBlob(function(bl){var a=document.createElement('a');a.download='onchain-'+J.y+'-'+(J.mo+1)+(J.per==='d'?'-'+J.sel:'')+'.png';a.href=URL.createObjectURL(bl);a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)},'image/png')}
  if(e.target.closest('#tgc'))sendCard()};
 $('#file',body).onchange=function(e){var f=e.target.files[0];if(!f||!/^image\//.test(f.type))return;var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){var c=document.createElement('canvas'),s=Math.min(1,1600/im.width);c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);var u=c.toDataURL('image/jpeg',.82);ls('oc_cimg',u);img=new Image();img.onload=function(){J.bg='u';ls('oc_cbg','u');sync();dr()};img.src=u};im.src=rd.result};rd.readAsDataURL(f)};
 sync();(document.fonts?document.fonts.load('600 40px Unbounded'):Promise.resolve()).then(dr,dr)}
function sendCard(){var c=$('#cv');c.toBlob(function(bl){if(!bl)return;var fd=new FormData();fd.append('i',S);fd.append('f',bl,'onchain.jpg');if(DEMO){toast('В демо не отправляется');return}
 fetch(API+'/card',{method:'POST',body:fd}).then(function(r){return r.json()}).then(function(j){toast(j.ok?'Отправили тебе в Telegram':j.e==='start'?'Сначала нажми «Старт» в боте':j.e==='limit'?'Лимит отправок, попробуй позже':'Не получилось отправить')}).catch(function(){toast('Нет связи')})},'image/jpeg',.9)}

/* ---------- knowledge base ---------- */
var BASE=null,BI=0;
function base(v){head(v,'База знаний','Всё, что нужно новичку: словарь, мини-гайд, инструменты и стратегия.');
 if(ACC.loaded&&!canBase()){lockView(v,'База закрыта','База знаний открывается с любой подпиской. После оплаты все четыре раздела появятся здесь.','Silver');return}
 var box=document.createElement('div');box.innerHTML='<div class="spin"></div>';v.appendChild(box);
 (BASE?Promise.resolve({sections:BASE}):api('/base')).then(function(j){if(!j.sections){box.innerHTML='';if(j.__s===402)lockView(box,'База закрыта','База знаний открывается с любой подпиской.','Silver');else box.innerHTML='<p class="empty">Не получилось загрузить. Обнови страницу.</p>';return}BASE=j.sections;
  box.innerHTML='<div class="bwrap"><div class="bnav" id="bn">'+BASE.map(function(s,i){return'<button data-i="'+i+'"><b>'+esc(s.t)+'</b><span>'+(s.d?s.d.length+' '+plural(s.d.length,'термин','термина','терминов'):(s.b||[]).filter(function(x){return x.slice(0,3)==='## '}).length+' '+plural((s.b||[]).filter(function(x){return x.slice(0,3)==='## '}).length,'глава','главы','глав'))+'</span></button>'}).join('')+'</div><div class="pn read" id="rd"></div></div>';
  $('#bn',box).onclick=function(e){var b=e.target.closest('[data-i]');if(b){BI=+b.dataset.i;sec()}};sec()}).catch(function(){box.innerHTML='<p class="empty">Нет связи. Обнови страницу.</p>'});
 function sec(){var s=BASE[BI],rd=$('#rd');$$('#bn button').forEach(function(b){b.classList.toggle('on',+b.dataset.i===BI)});if(!s){rd.innerHTML='';return}
  if(s.d){rd.innerHTML='<h2>'+esc(s.t)+'</h2><input class="in" id="bq" placeholder="Найти термин" style="max-width:360px"><div class="terms" id="tm">'+s.d.map(function(x){return'<div class="term"><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>'}).join('')+'</div>';
   $('#bq').oninput=function(){var q=this.value.toLowerCase();$$('#tm .term').forEach(function(t){t.hidden=t.textContent.toLowerCase().indexOf(q)<0})}}
  else rd.innerHTML='<h2>'+esc(s.t)+'</h2>'+(s.b||[]).map(function(i){if(i.slice(0,2)==='@ '){var p=i.slice(2).split(' | '),u=safeUrl(p[1]||'');return u?'<a class="lkb" href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(p[0])+'<span>↗</span></a>':''}
   if(i.slice(0,3)==='## ')return'<h3>'+esc(i.slice(3))+'</h3>';if(i.slice(0,2)==='! ')return'<p class="k">'+esc(i.slice(2))+'</p>';if(i.slice(0,2)==='> ')return'<p class="lead">'+esc(i.slice(2))+'</p>';return'<p>'+esc(i)+'</p>'}).join('');
  rd.classList.remove('view');void rd.offsetWidth;rd.classList.add('view')}}

/* ---------- Gold: wallets ---------- */
function goldGate(v,title){if(ACC.loaded&&!canGold()){lockView(v,title+' — для Gold и Diamond','Этот раздел открывается с тарифом Gold ($50) или Diamond. Там же Call Bot, аккаунты X и закрытая группа.','Gold');return true}return false}
var WT={tab:0,q:''};
function wallets(v){head(v,'Кошельки','Кошельки, за которыми стоит наблюдать. Копируй по одному или весь список сразу в трекер Axiom.');if(goldGate(v,'Кошельки'))return;
 var box=document.createElement('div');box.innerHTML='<div class="spin"></div>';v.appendChild(box);
 loadGold().then(function(j){if(!j){box.innerHTML='';lockView(box,'Кошельки — для Gold и Diamond','Раздел открывается с тарифом Gold.','Gold');return}var w=j.w||[];if(!w.length){box.innerHTML='<p class="empty">База пока наполняется.</p>';return}
  var dev=function(x){return/dev|дев|dv/i.test(x[1]||'')};
  box.innerHTML='<div class="pn"><div class="toolbar"><div class="seg" id="wt"><button data-t="0">Все</button><button data-t="1">Девы</button><button data-t="2">Трейдеры</button></div><input class="in" id="wq" placeholder="Поиск по адресу" spellcheck="false"><button class="btn gold sm" id="wax" style="margin-left:auto"></button></div><table class="wtbl"><thead><tr><th>Кошелёк</th><th>Тип</th><th></th></tr></thead><tbody id="wb"></tbody></table></div>';
  var cur2=[];function draw(){var q=WT.q.toLowerCase();cur2=w.filter(function(x){return(!WT.tab||dev(x)===(WT.tab===1))&&x[0].toLowerCase().indexOf(q)>-1});
   $('#wb').innerHTML=cur2.slice(0,600).map(function(x){return'<tr><td><span class="em">'+esc(x[2]||'👛')+'</span> <code>'+esc(x[0])+'</code></td><td>'+(dev(x)?'<span class="chip g">дев</span>':'<span class="chip">трейдер</span>')+'</td><td><a class="btn gh sm" href="https://solscan.io/account/'+encodeURIComponent(x[0])+'" target="_blank" rel="noopener">Solscan</a> <button class="btn sm" data-cp="'+esc(x[0])+'">Копировать</button></td></tr>'}).join('')+(cur2.length>600?'<tr><td colspan="3" class="mu">Показаны первые 600. Уточни поиск.</td></tr>':'');
   $('#wax').textContent='Скопировать для Axiom ('+cur2.length+')';$$('#wt button').forEach(function(b){b.classList.toggle('on',+b.dataset.t===WT.tab)})}
  box.onclick=function(e){var t=e.target.closest('[data-t]'),c=e.target.closest('[data-cp]');if(t){WT.tab=+t.dataset.t;draw()}if(c)copy(c.dataset.cp,c);
   if(e.target.closest('#wax'))copy(JSON.stringify(cur2.map(function(x){return{trackedWalletAddress:x[0],name:x[0].slice(0,6),emoji:x[2]||'👻',alertsOnToast:false,alertsOnBubble:true,alertsOnFeed:true,groups:['ONCHAIN'],sound:'default',highlightColor:null}})),e.target.closest('#wax'))};
  $('#wq').oninput=function(){WT.q=this.value.trim();draw()};$('#wq').value=WT.q;draw()}).catch(function(){box.innerHTML='<p class="empty">Нет связи. Обнови страницу.</p>'})}

/* ---------- Gold: X accounts ---------- */
function xacc(v){head(v,'Аккаунты X','Следи за ними и добавь в свой J7 Tracker: так раньше видишь новости, из которых рождаются мемкоины.');if(goldGate(v,'Аккаунты X'))return;
 var box=document.createElement('div');box.innerHTML='<div class="spin"></div>';v.appendChild(box);
 loadGold().then(function(j){if(!j){box.innerHTML='';lockView(box,'Аккаунты X — для Gold и Diamond','Раздел открывается с тарифом Gold.','Gold');return}var x=(j.x||[]).filter(function(a){return/^[A-Za-z0-9_]{1,30}$/.test(a)});
  box.innerHTML='<div class="toolbar"><input class="in" id="xq" placeholder="Найти аккаунт"><span class="mu" id="xc"></span><button class="btn gold sm" id="xall" style="margin-left:auto">Скопировать все</button></div><div class="xgrid" id="xg"></div>';
  function draw(){var q=$('#xq').value.toLowerCase().replace('@',''),l=x.filter(function(a){return a.toLowerCase().indexOf(q)>-1});$('#xc').textContent=l.length+' из '+x.length;
   $('#xg').innerHTML=l.map(function(a){return'<a class="xa" href="https://x.com/'+encodeURIComponent(a)+'" target="_blank" rel="noopener">'+ava(a)+'<b>@'+esc(a)+'</b></a>'}).join('')}
  $('#xq').oninput=draw;$('#xall').onclick=function(){copy(x.map(function(a){return'@'+a}).join('\n'),this)};draw()}).catch(function(){box.innerHTML='<p class="empty">Нет связи. Обнови страницу.</p>'})}

/* ---------- Gold: Call Bot and group ---------- */
function calls(v){head(v,'Call Bot и закрытая группа','Коллы по новым монетам от проверенных девов приходят прямо в ветку группы.');
 var s=ACC.sub,ok=canGold()||(s&&s.trial);if(ACC.loaded&&!ok){lockView(v,'Группа — для Gold и Diamond','Call Bot и закрытая группа открываются с тарифом Gold. На пробном доступе они тоже есть, два дня.','Gold');return}
 var inv=s&&s.invite?safeUrl(s.invite):'';
 v.insertAdjacentHTML('beforeend','<div class="grid"><div class="pn c7"><div class="hd"><h3>Как это работает</h3></div><div class="read" style="padding:0"><p>Бот следит за кошельками девов из нашей базы. Как только дев запускает новую монету, в ветку «Call Bot» приходит сигнал: тикер, адрес, кошелёк дева.</p><p class="k">Колл — это не совет покупать. Это сигнал посмотреть. Решение и риск всегда твои.</p><p>В группе есть общий чат и объявления. Вход по одноразовой ссылке, бот пускает тех, у кого активна подписка.</p></div></div>'+
 '<div class="pn c5"><div class="hd"><h3>Твой доступ</h3><span>'+(s?esc(s.name)+(s.trial?', пробный':''):ACC.owner?'Создатель':'')+'</span></div>'+(inv?'<p class="mu" style="margin-bottom:16px">Ссылка личная. Не пересылай её: по ней пустит только тебя.</p><a class="btn gold" href="'+esc(inv)+'" target="_blank" rel="noopener">Открыть группу</a>':'<p class="mu" style="margin-bottom:16px">Ссылку в группу бот присылает в личку после оплаты. Если её нет, напиши в поддержку.</p><a class="btn gh" href="https://t.me/onchain_miniapp_bot" target="_blank" rel="noopener">Открыть бота</a>')+
 (s&&s.plan==='diamond'||ACC.owner?'<div style="margin-top:22px;padding-top:18px;border-top:1px solid var(--ln)"><h3 style="font-weight:600;margin-bottom:6px">Diamond: личное занятие</h3><p class="mu" style="margin-bottom:12px">Один на один с ментором: разбор сделок и стратегии.</p><a class="btn gh sm" href="https://t.me/veyyronn7" target="_blank" rel="noopener">Записаться</a></div>':'')+'</div></div>')}

/* ---------- plans + payment ---------- */
var PLANS=[['journal','Только журнал','Journal',9,['Календарь сделок','Авто-учёт по кошельку','Статистика и девы','Карточка результата'],''],['silver','Старт','Silver',20,['Журнал целиком','База знаний новичка','Ранги паучков','Поддержка'],''],['gold','Я уже торгую','Gold',50,['Всё из Silver','Call Bot: коллы от девов','Кошельки и аккаунты X','Закрытая группа'],'gold'],['diamond','С ментором','Diamond',200,['Всё из Gold','Личные занятия','Разбор твоих сделок','Прямая связь с ментором'],'dia']];
function plans(v){head(v,'Тарифы','Оплата в SOL или USDT (Solana, TRC20). Доступ открывается сам за пару минут после оплаты.');
 var s=ACC.sub;v.insertAdjacentHTML('beforeend','<div class="plans">'+PLANS.map(function(p){var isCur=s&&s.plan===p[0]||(!s&&ACC.journal&&p[0]==='journal');return'<article class="plan '+p[5]+(isCur?' cur':'')+'"><span class="tg">'+(isCur?'Твой тариф':p[1])+'</span><h3>'+p[2]+'</h3><div class="pr">$'+p[3]+'<small>в месяц</small></div><ul>'+p[4].map(function(x){return'<li>'+x+'</li>'}).join('')+'</ul>'+(ACC.owner?'<span class="btn gh">Открыто тебе</span>':'<button class="btn '+(p[0]==='gold'?'gold':'')+'" data-pay="'+p[0]+'">'+(isCur?'Продлить':'Выбрать')+'</button>')+'</article>'}).join('')+'</div><p class="mu" style="margin-top:22px;font-size:13px">Мемкоины очень рискованны. Это не финансовый совет. Вопросы по оплате: <a href="https://t.me/veyyronn7" target="_blank" rel="noopener" style="color:var(--br2)">поддержка</a>.</p>');
 v.onclick=function(e){var b=e.target.closest('[data-pay]');if(b)payModal(b.dataset.pay)}}
function payModal(plan){if(!/^(journal|silver|gold|diamond)$/.test(plan))return;if(DEMO){toast('В демо оплата не открывается');return}
 modal('<iframe src="pay.html?plan='+plan+'" title="Оплата"></iframe>',true);
 var iv=setInterval(function(){if($('#modal').hidden){clearInterval(iv);return}loadAcc()},20000)}

/* ---------- profile ---------- */
function profile(v){var s=ACC.sub;head(v,'Профиль');
 v.insertAdjacentHTML('beforeend','<div class="grid"><div class="pn c6"><div class="hd"><h3>Аккаунт</h3></div><div class="kv"><span>Имя</span><b style="font:600 16px Onest">'+esc(U.first_name||'—')+'</b><span>Telegram</span><b style="font:600 16px Onest">'+(U.username?'@'+esc(U.username):'—')+'</b><span>Тариф</span><b style="font:600 16px Onest">'+(ACC.owner?'Создатель':s?esc(s.name)+(s.trial?' (пробный)':''):ACC.journal?'Журнал':'Нет')+'</b><span>Действует до</span><b style="font:600 16px Onest">'+(s&&!s.own?new Date(s.until).toLocaleDateString('ru-RU'):s&&s.own?'навсегда':'—')+'</b></div></div>'+
 '<div class="pn c6"><div class="hd"><h3>Вход и безопасность</h3></div><p class="mu" style="margin-bottom:14px">Вход на этом компьютере действует 30 дней. Мы никогда не просим пароль, сид-фразу или приватный ключ. Если кто-то просит от имени ONCHAIN, это мошенник.</p><button class="btn gh sm" id="lo">Выйти на этом компьютере</button></div>'+
 '<div class="pn c6"><div class="hd"><h3>Поддержка</h3></div><p class="mu" style="margin-bottom:14px">Вопросы по оплате, доступу и группе.</p><a class="btn gh sm" href="https://t.me/veyyronn7" target="_blank" rel="noopener">Написать в поддержку</a></div>'+
 '<div class="pn c6"><div class="hd"><h3>Приложение</h3></div><p class="mu" style="margin-bottom:14px">То же самое в Telegram, журнал общий.</p><a class="btn gh sm" href="https://t.me/onchain_miniapp_bot" target="_blank" rel="noopener">Открыть бота</a></div></div>');
 $('#lo',v).onclick=logout}

/* ---------- modal ---------- */
function modal(html,wide){var m=$('#modal');$('#mc').innerHTML=html;m.querySelector('.mbox').classList.toggle('wide',!!wide);m.hidden=false;var i=m.querySelector('input');if(i)i.focus()}
function closeModal(){$('#modal').hidden=true;$('#mc').innerHTML=''}
$('#mx').onclick=closeModal;$('#modal').onclick=function(e){if(e.target.id==='modal')closeModal()};addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('#modal').hidden)closeModal()});
addEventListener('message',function(e){if(e.origin===location.origin&&e.data==='oc-paid'){closeModal();loadAcc().then(function(){route()})}});

/* ---------- demo data (only with ?demo=1, for previews) ---------- */
function demoApi(path,b){var r=function(o){o.__s=200;return new Promise(function(ok){setTimeout(function(){ok(o)},250)})};
 if(path==='/sub')return r({sub:{plan:'gold',name:'Gold',until:Date.now()+19*864e5,invite:''},owner:false,journal:true});
 if(path==='/store'){if(b.op==='set')return r({ok:true});var d={},rnd=(function(s){return function(){s=(s*16807)%2147483647;return s/2147483647}})(7),coins=['$WEB','$SILK','$FANG','$NEST','$DUSK','$MOTH','$VENOM','$LURE'],devs=['7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU','5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1','9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'];
  (b.k||[]).forEach(function(k){var m=/^j_(\d+)_(\d+)_(\d+)$/.exec(k);if(!m)return;var dt=new Date(+m[1],+m[2]-1,+m[3]);if(dt>TODAY||rnd()<.4)return;var t=[];for(var i=0,n=1+Math.floor(rnd()*3);i<n;i++)t.push([coins[Math.floor(rnd()*coins.length)],Math.round((rnd()-.38)*2.4*100)/100,rnd()<.6?devs[Math.floor(rnd()*3)]:'','']);d[k]=JSON.stringify({t:t,n:''})});return r({d:d})}
 if(path==='/base')return r({sections:[{t:'Словарь',d:[['Дев','Создатель монеты.'],['Рамп','Резкий рост цены.']]},{t:'Мини-гайд',b:['> Пример раздела базы знаний.','## Первые шаги','Текст главы.','! Важное правило.']}]});
 if(path==='/gold')return r({x:['solana','pumpdotfun','example_trader'],w:[['7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU','dev','🦈'],['5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1','','🐳']]});
 return r({e:'demo'})}

paintMe();loadAcc().then(function(){paintMe();if(cur&&cur!=='journal'&&cur!=='home')route()});route();
})();
