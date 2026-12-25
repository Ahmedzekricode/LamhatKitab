/* عرض الإعلانات (iframe) + إخفاء المكان إذا ما ظهر إعلان. يقرأ الأكواد من config.js */
(function(){
try{localStorage.removeItem('token')}catch(e){}
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
window.adHtml=function(k){
 var C=window.CONFIG||{},code=((C.ads||{})[k]||'').trim();
 if(!code)return '';
 var w=(code.match(/['"]?width['"]?\s*[:=]\s*['"]?(\d{2,4})/i)||[])[1]||300,
     h=(code.match(/['"]?height['"]?\s*[:=]\s*['"]?(\d{2,4})/i)||[])[1]||250;
 var doc='<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}body{display:flex;justify-content:center}</style></head><body>'+code+'</body></html>';
 return '<iframe class="adf" title="إعلان" scrolling="no" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" width="'+w+'" height="'+h+'" style="width:'+w+'px;height:'+h+'px" srcdoc="'+esc(doc)+'"></iframe>';
};
var P=['height','overflow','margin','padding','border-width'];
function hide(b){b.style.setProperty('height','0');b.style.setProperty('overflow','hidden');b.style.setProperty('margin','0');b.style.setProperty('padding','0');b.style.setProperty('border-width','0')}
function show(b){P.forEach(function(p){b.style.removeProperty(p)})}
function watch(f){
 if(f._w)return;f._w=1;var b=f.parentNode;if(!b)return;hide(b);
 var t0=Date.now(),iv=setInterval(function(){
  var ok=false;
  try{var d=f.contentDocument;if(d&&d.body){var q=d.body.querySelectorAll('img,iframe,ins,video,canvas,object,embed');
   for(var i=0;i<q.length;i++){var r=q[i].getBoundingClientRect();if(r.width>10&&r.height>10){ok=true;break}}}}
  catch(e){ok=true}
  if(ok){show(b);clearInterval(iv)}else if(Date.now()-t0>12000)clearInterval(iv)
 },400);
}
function scan(n){if(n.nodeType!==1)return;if(n.matches&&n.matches('iframe.adf'))watch(n);else if(n.querySelectorAll)n.querySelectorAll('iframe.adf').forEach(watch)}
try{
 scan(document.documentElement);
 new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(scan)})}).observe(document.documentElement,{childList:true,subtree:true});
}catch(e){}
})();
