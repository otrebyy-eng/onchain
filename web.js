/* the same pages in an ordinary browser: a site session stands in for Telegram. Inside Telegram this does nothing. */
(function(){var t=window.Telegram&&Telegram.WebApp;if(t&&t.initData)return;var s="";try{s=localStorage.getItem("oc_web")||""}catch(_){}if(!s)return;
var p=new URLSearchParams(s),u;try{u=JSON.parse(p.get("user"))}catch(_){return}if(Date.now()/1000-+p.get("auth_date")>2592000){localStorage.removeItem("oc_web");return}
var nil=function(){},open=function(url){if(url.indexOf("pay.html")>-1&&window.parent!==window){var m=/plan=(\w+)/.exec(url);parent.location.hash="pay"+(m?"-"+m[1]:"");return}window.open(url,"_blank","noopener")};
window.Telegram={WebApp:{__web:true,initData:s,initDataUnsafe:{user:u},version:"8.0",platform:"web",colorScheme:"dark",themeParams:{},isVersionAtLeast:function(){return true},
ready:nil,expand:nil,close:nil,setHeaderColor:nil,setBackgroundColor:nil,enableClosingConfirmation:nil,disableVerticalSwipes:nil,onEvent:nil,offEvent:nil,
openLink:open,openTelegramLink:open,showAlert:function(m){alert(m)},HapticFeedback:{impactOccurred:nil,notificationOccurred:nil,selectionChanged:nil},
BackButton:{show:nil,hide:nil,onClick:nil},MainButton:{show:nil,hide:nil,setText:nil,onClick:nil},
CloudStorage:{getItem:nil,getItems:nil,setItem:nil,removeItem:nil}}};
if(window.parent!==window){var st=document.createElement("style");st.textContent='a[href="main.html"]{display:none!important}';document.documentElement.appendChild(st)}
})();
