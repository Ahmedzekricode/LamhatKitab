(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MT=b=>String(b.title||'').split('|')[0].trim();
const AU=b=>String(b.author||'').split(/[،,]/).map(x=>x.trim()).filter(Boolean);
let tab='lib';
window.LK={toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2200)}};
function favs(){try{return JSON.parse(localStorage.getItem('lk_fav')||'[]')}catch(e){return[]}}
function setFavs(a){try{localStorage.setItem('lk_fav',JSON.stringify(a))}catch(e){}}
function renderFavs(){
 const ids=favs(),B=window.BOOKS||[],list=ids.map(id=>B.find(b=>b.id===id)).filter(Boolean);
 const p=$('#fpanel');
 if(!list.length){p.innerHTML='<div class="emp"><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.2-9.1C1.3 8.7 3 5 6.6 5c2.1 0 3.6 1.2 5.4 3.2C13.8 6.2 15.3 5 17.4 5 21 5 22.7 8.7 21.2 11.9 19 16.4 12 21 12 21z"/></svg><h2>لا توجد كتب مفضلة</h2><p>افتح أي كتاب في المكتبة واضغط على «أضف إلى المفضلة» ليظهر هنا.</p></div>';return}
 p.innerHTML='<div class="fl">'+list.map(b=>`<div class="fi" data-id="${esc(b.id)}"><div class="cv">${b.cover?`<img src="${esc(b.cover)}" alt="" loading="lazy">`:esc(MT(b))}</div><button class="tx" data-open="1"><h3>${esc(MT(b))}</h3><p>${esc(AU(b).join('، '))}</p></button><button class="rm" data-rm="1" aria-label="إزالة">×</button></div>`).join('')+'</div>';
}
$('#fpanel').addEventListener('click',e=>{
 const it=e.target.closest('.fi');if(!it)return;const id=it.dataset.id;
 if(e.target.closest('[data-rm]')){setFavs(favs().filter(x=>x!==id));renderFavs();return}
 if(e.target.closest('[data-open]')){show('lib');try{$('#lib').contentWindow.location.hash='#b-'+encodeURIComponent(id)}catch(x){$('#lib').src='index.html#b-'+encodeURIComponent(id)}}
});
function show(t,noPush){
 tab=t;
 $('#lib').hidden=t!=='lib';$('#rd').hidden=t!=='rd';$('#fv').hidden=t!=='fv';
 $$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
 if(t==='fv')renderFavs();
}
$$('#tabs button').forEach(b=>b.onclick=()=>show(b.dataset.t));
window.LK.show=show;window.LK.tab=()=>tab;
// back button: leave tabs first, then go back inside the library, then exit
history.pushState({a:1},'');history.pushState({a:2},'');
window.addEventListener('popstate',()=>{
 if(window.LK.readerBack&&window.LK.readerBack()){history.pushState({a:2},'');return}
 if(tab!=='lib'){show('lib');history.pushState({a:2},'');return}
 let h='';try{h=$('#lib').contentWindow.location.hash}catch(e){}
 if(h&&h!=='#'&&h!=='#home'){try{$('#lib').contentWindow.history.back()}catch(e){}history.pushState({a:2},'');return}
 history.back();
});
// theme sync (library toggles it inside the iframe)
window.addEventListener('storage',e=>{if(e.key==='theme'&&e.newValue)document.documentElement.dataset.theme=e.newValue});
// install
let dip=null;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;if(!standalone)$('#installBtn').hidden=false});
$('#installBtn').onclick=async()=>{if(!dip)return;dip.prompt();try{await dip.userChoice}catch(e){}dip=null;$('#installBtn').hidden=true};
if(!standalone&&/iphone|ipad|ipod/i.test(navigator.userAgent))$('#iosHint').hidden=false;
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
