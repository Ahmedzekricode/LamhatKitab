/* عرض الإعلانات داخل إطار معزول (iframe). يقرأ الأكواد من config.js */
(function(){
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
window.adHtml=function(k){
 var C=window.CONFIG||{},code=((C.ads||{})[k]||'').trim();
 if(!code)return '';
 var w=(code.match(/['"]?width['"]?\s*[:=]\s*['"]?(\d{2,4})/i)||[])[1]||300,
     h=(code.match(/['"]?height['"]?\s*[:=]\s*['"]?(\d{2,4})/i)||[])[1]||250;
 var doc='<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}body{display:flex;justify-content:center}</style></head><body>'+code+'</body></html>';
 return '<iframe class="adf" title="إعلان" scrolling="no" width="'+w+'" height="'+h+'" style="width:'+w+'px;height:'+h+'px" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" srcdoc="'+esc(doc)+'"></iframe>';
};
})();
