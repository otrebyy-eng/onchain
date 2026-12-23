(function(){var t='dark';try{t=localStorage.getItem('theme')||'dark'}catch(_){}
var root=document.documentElement,journal=/journal\.html/.test(location.pathname);
function toggle(){var av=document.getElementById('av'),sup=document.getElementById('sup');if(!av||!sup||document.getElementById('thm'))return;
var box=document.createElement('div');box.id='thm';box.style.cssText='display:flex;gap:6px;margin:0 0 12px;padding:5px;border-radius:18px;background:'+(t==='dark'?'#111a2e':'#e4ecf8');
[['dark','Тёмная'],['light','Светлая']].forEach(function(o){var b=document.createElement('button');b.textContent=o[1];var on=o[0]===t;b.style.cssText='flex:1;border:0;border-radius:14px;padding:11px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;background:'+(on?(t==='dark'?'#2b4a7f':'#14284a'):'transparent')+';color:'+(on?'#fff':t==='dark'?'#8fa3c7':'#14284a');b.onclick=function(){if(o[0]===t)return;try{localStorage.setItem('theme',o[0])}catch(_){}location.reload()};box.appendChild(b)});sup.before(box)}
document.addEventListener('DOMContentLoaded',toggle);
if(t!=='dark'||journal)return;
root.style.background='#070b14';var rootStyle=root.getAttribute('style');
function rgb(c){if(c[0]==='#'){var h=c.slice(1);if(h.length<5)h=h.replace(/./g,'$&$&');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),h.length>6?parseInt(h.slice(6,8),16)/255:1]}var m=c.match(/[\d.]+/g).map(Number);return [m[0],m[1],m[2],m.length>3?m[3]:1]}
function out(h,a){if(a>=1)return h;var n=Math.round(a*255).toString(16);return h+(n.length<2?'0':'')+n}
function map(prop,c){var v=rgb(c),a=v[3],l=(0.299*v[0]+0.587*v[1]+0.114*v[2])/255,white=l>.985;
if(prop==='color'||prop==='-webkit-text-fill-color'){if(l<.2)return out('#eaf1ff',a);if(l<.34)return out('#a9c4ea',a);if(l<.46)return out('#8fa3c7',a);return c}
if(/^background/.test(prop)){if(white)return out('#121b30',a);if(l>.8)return out(l>.93?'#0e1628':l>.87?'#0b1222':'#15233f',a);if(l>.6)return out('#1b2b4a',a);if(l<.19)return out(l<.1?'#1d3766':'#2b4a7f',a);if(l<.4)return out('#3d67a6',a);return c}
if(/^border/.test(prop))return l>.6?out('#263654',a):c;
if(/shadow|filter|outline/.test(prop)){if(white)return out('#6fa8ff',a*.35);if(l>.6)return out('#04070e',a);if(l<.3)return out('#02040a',a);return c}
return c}
var RE=/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g;
function conv(css){return css.replace(/(^|[;{\s])([a-z-]+)(\s*:\s*)([^;{}]+)/g,function(m,p,prop,colon,val){if(!/^(color|background|border|box-shadow|text-shadow|filter|outline|-webkit-text-fill)/.test(prop))return m;return p+prop+colon+val.replace(RE,function(c){return map(prop,c)}).replace(/\bwhite\b/g,function(){return map(prop,'#fff')})})}
var done=new WeakMap();done.set(root,rootStyle);
function sheet(s){if(s.id==='thm-css'||done.get(s)===s.textContent)return;var r=conv(s.textContent);done.set(s,r);if(r!==s.textContent)s.textContent=r}
function inline(e){if(e.closest&&e.closest('#thm'))return;var v=e.getAttribute('style');if(!v||done.get(e)===v)return;var r=conv(v);done.set(e,r);if(r!==v){e.setAttribute('style',r);done.set(e,e.getAttribute('style'))}}
function svgtext(e){if(e.tagName!=='text'&&e.tagName!=='tspan')return;var f=e.getAttribute('fill');if(f&&f[0]==='#'){var v=rgb(f);if((0.299*v[0]+0.587*v[1]+0.114*v[2])/255<.46)e.setAttribute('fill','#eaf1ff')}}
function disk(e){if(e.tagName==='circle'&&+e.getAttribute('r')>=30){var f=e.getAttribute('fill'),m={'#cfdff3':'#172849','#e4eefa':'#0f1c38'}[f];if(m){e.setAttribute('fill',m);e.setAttribute('stroke','#3a5688')}}else if(e.tagName==='g'&&e.getAttribute('stroke')==='#fff'&&(e.getAttribute('stroke-width')==='4'||e.getAttribute('stroke-width')==='1.5'))e.setAttribute('stroke','#2c4470')}
function node(n){if(n.nodeType===3){if(n.parentNode&&n.parentNode.tagName==='STYLE')sheet(n.parentNode);return}if(n.nodeType!==1)return;var all=[n].concat([].slice.call(n.getElementsByTagName('*')));all.forEach(function(e){if(e.tagName==='STYLE'||e.tagName==='style')sheet(e);else{inline(e);svgtext(e);disk(e)}})}
var base=document.createElement('style');base.id='thm-css';base.textContent='html{color-scheme:dark;color:#eaf1ff}body{min-height:100vh}input,textarea,select{background:#121b30;color:#eaf1ff;border-color:#263654}#q canvas,#q img{border:10px solid #fff;border-radius:14px}';(document.head||root).appendChild(base);
new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes')inline(m.target);else{[].forEach.call(m.addedNodes,node);if(m.target.tagName==='STYLE')sheet(m.target)}})}).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});
node(root);
function tg(){var w=window.Telegram&&Telegram.WebApp;if(!w)return;try{w.setHeaderColor('#070b14');w.setBackgroundColor('#070b14')}catch(_){}}
document.addEventListener('DOMContentLoaded',tg)})();
