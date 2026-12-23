/* one journal for Telegram and the website: Telegram CloudStorage is mirrored to the server */
(function(){var g=window.Telegram&&Telegram.WebApp;if(!g||!g.initData)return;var c=g.CloudStorage,API="https://onchain-bot.otrebyy.workers.dev/store";
if(!c||!(g.isVersionAtLeast&&g.isVersionAtLeast("6.9")))return;var web=!!g.__web;
function call(o){o.i=g.initData;return fetch(API,{method:"POST",body:JSON.stringify(o),keepalive:JSON.stringify(o).length<6e4}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
var uid=(g.initDataUnsafe&&g.initDataUnsafe.user||{}).id||0,QK="oc_q_"+uid,q={},timer=0;try{q=JSON.parse(localStorage.getItem(QK))||{}}catch(_){}
function keep(){try{localStorage.setItem(QK,JSON.stringify(q))}catch(_){}}
function flush(){clearTimeout(timer);var d={},n=0;for(var k in q){d[k]=q[k];if(++n>=100)break}if(!n)return;call({op:"set",d:d}).then(function(){for(var k in d)if(q[k]===d[k])delete q[k];keep()}).catch(function(){timer=setTimeout(flush,8000)})}
function push(k,v){q[k]=v;keep();clearTimeout(timer);timer=setTimeout(flush,900)}
addEventListener("pagehide",flush);document.addEventListener("visibilitychange",function(){if(document.hidden)flush()});flush();
var o={get:c.getItems&&c.getItems.bind(c),set:c.setItem&&c.setItem.bind(c),rm:c.removeItem&&c.removeItem.bind(c),keys:c.getKeys&&c.getKeys.bind(c)};
c.setItem=function(k,v,cb){push(k,String(v));if(web){cb&&cb(null,true);return c}return o.set(k,v,cb)};
c.removeItem=function(k,cb){push(k,"");if(web){cb&&cb(null,true);return c}return o.rm(k,cb)};
c.getItems=function(keys,cb){var local=web?Promise.resolve({}):new Promise(function(res){o.get(keys,function(e,r){res(e?null:r||{})})});
 var far=call({op:"get",k:keys}).then(function(j){return j.d||{}}).catch(function(){return null});
 Promise.all([local,far]).then(function(a){var l=a[0],s=a[1],out={};if(!l&&!s)return cb("offline");keys.forEach(function(k){out[k]=k in q?q[k]:s&&k in s?s[k]:l&&l[k]||""});cb(null,out)});return c};
c.getItem=function(k,cb){return c.getItems([k],function(e,r){cb(e,r?r[k]:"")})};
/* first run inside Telegram: copy the old history to the server once */
var FK="oc_synced_"+uid;try{if(!web&&o.keys&&o.get&&localStorage.getItem(FK)!=="1")o.keys(function(e,ks){if(e||!ks)return;var i=0;(function next(){var part=ks.slice(i,i+100);i+=100;if(!part.length){localStorage.setItem(FK,"1");return}o.get(part,function(e2,r){if(e2)return;var d={};part.forEach(function(k){if(r[k])d[k]=r[k]});call({op:"set",d:d,ifNew:true}).then(next).catch(function(){})})})()})}catch(_){}
})();
