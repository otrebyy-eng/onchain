(function(){
var d=new Date(),m=d.getMonth();if(!(m===11||(m===0&&d.getDate()<=14)))return;
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
function start(){
var c=document.createElement("canvas"),x=c.getContext("2d"),W,H,flakes=[],last=0,color="255,255,255";
c.setAttribute("aria-hidden","true");c.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2147483000";document.body.appendChild(c);
function size(){var k=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0)}
function tone(){var v=(getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)||[]).map(Number);color=v.length>2&&v[3]!==0&&(v[0]+v[1]+v[2])/3<110||document.documentElement.dataset.theme==="dark"?"255,255,255":"122,152,200"}
function make(y){var z=Math.random();return {x:Math.random()*W,y:y,r:.8+z*1.7,v:12+z*22,a:.18+z*.34,p:Math.random()*7,s:6+Math.random()*12}}
size();tone();for(var i=0,n=Math.min(48,Math.round(W/9));i<n;i++)flakes.push(make(Math.random()*H));
addEventListener("resize",size);setInterval(tone,1000);
function step(t){var dt=Math.min(.05,(t-last)/1000||0);last=t;x.clearRect(0,0,W,H);
flakes.forEach(function(f,i){f.y+=f.v*dt;if(f.y>H+4)flakes[i]=f=make(-4);x.fillStyle="rgba("+color+","+f.a+")";x.beginPath();x.arc(f.x+Math.sin(t/1800+f.p)*f.s,f.y,f.r,0,7);x.fill()});requestAnimationFrame(step)}
requestAnimationFrame(step)}
document.body?start():addEventListener("DOMContentLoaded",start);
})();
