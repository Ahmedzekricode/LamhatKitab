(function(){
const C=window.CONFIG,P=window.PAGES||{};
const B=(window.BOOKS||[]).filter(b=>!b.hidden);
const stamp=b=>b.added||Date.parse(b.date)||0;
const PAGE=24;
const lang='ar';let cat='all',seg='all',q='',qa='',sm=false,SUG=null,shown=PAGE,last='';
const GR=window.CATS_GR||{other:['أخرى']};
const CATS=C.catsFull?[]:(window.CATS_DEF||[]).map(c=>({...c}));
(C.categories||[]).forEach(c=>{const i=CATS.findIndex(x=>x.id===c.id);if(i<0)CATS.push({g:'other',...c});else Object.assign(CATS[i],c)});
const T={
ar:{search:'ابحث باسم الكتاب أو الكاتب أو السلسلة…',all:'الكل',newest:'وصل حديثا',top:'الأكثر تحميلا',library:'المكتبة',books:'كتاب',none:'ما لقيناش كتاب بهذا الاسم. جرب كلمة أخرى أو اقترح علينا الكتاب.',suggest:'اقترح كتابا',by:'بقلم',pages:'صفحة',dlT:'تحميل من تيليغرام',dlM:'تحميل مباشر',dlX:'رابط تحميل بديل',soon:'رابط التحميل يوصل قريبا.',back:'رجوع للمكتبة',notfound:'هذا الكتاب ماكانش، ربما تنحى.',about:'من نحن',contact:'تواصل معنا',privacy:'سياسة الخصوصية',terms:'شروط الاستخدام',dmca:'حقوق النشر والإبلاغ',channel:'قناة التيليغرام',rights:'جميع الحقوق محفوظة',report:'إذا كنت صاحب حقوق أحد هذه الكتب، راسلنا ونحذفه.',emailUs:'راسلنا بالإيميل',tgUs:'راسلنا على تيليغرام',part:'الجزء',inSeries:'سلسلة',prev:'الجزء السابق',next:'الجزء التالي',more:'عرض المزيد',left:'باقي',share:'مشاركة',copied:'تم نسخ الرابط',related:'كتب مشابهة',allCats:'كل التصنيفات',series:'السلاسل',extras:'أجزاء خاصة وكتب بلا رقم',allSer:'كل السلاسل',isnew:'جديد'}};
const t=k=>T[lang][k],$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim();
const IN_APP=(()=>{try{return window.parent!==window&&!!window.parent.LK_APP}catch(e){return false}})();
const favGet=()=>{try{return JSON.parse(localStorage.getItem('lk_fav')||'[]')}catch(e){return[]}};
const favSet=a=>{try{localStorage.setItem('lk_fav',JSON.stringify(a))}catch(e){}};
const MT=b=>String(b.title||'').split('|')[0].trim(),ST=b=>String(b.title||'').split('|').slice(1).join('|').trim();
const AU=b=>String(b.author||'').split(/[،,]/).map(x=>x.trim()).filter(Boolean);
const auShort=b=>{const a=AU(b);return (a[0]||'')+(a.length>1?' +'+(a.length-1):'')};
const auLinks=b=>AU(b).map(a=>`<a class="by" href="#a-${encodeURIComponent(a)}">${esc(a)}</a>`).join('، ');
const catName=id=>{const c=CATS.find(x=>x.id===id);return c?c[lang]:id};
const tgUser='https://t.me/'+String(C.telegramUser).replace('@','');
const I={sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',moon:'<svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',share:'<svg viewBox="0 0 24 24"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>',tg:'<svg viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>'};
const isNew=b=>b.date&&(Date.now()-new Date(b.date))/864e5<=3&&(Date.now()-new Date(b.date))>-864e5;
function hue(s){let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))%360;return[20,35,45,170,190,205,215,0,150][h%9]}
const gen=b=>{const h=hue(b.id);return `<div class="gen" style="background:linear-gradient(160deg,hsl(${h} 45% 30%),hsl(${h} 50% 12%))"><i>${esc(catName((b.cats||[])[0]))}</i><b>${esc(MT(b))}</b><i>${esc(AU(b)[0]||'')}</i></div>`};
const cover=(b,nb)=>`<div class="bk"><div class="cover">${b.cover?`<img src="${esc(b.cover)}" alt="${esc(MT(b))}" loading="lazy">`:gen(b)}</div>${!nb&&isNew(b)?`<span class="bdg new">${t('isnew')}</span>`:''}${!nb&&b.part?`<span class="bdg part">${t('part')} ${esc(b.part)}</span>`:''}</div>`;
const card=b=>`<a class="card" href="#b-${encodeURIComponent(b.id)}">${cover(b)}<h3>${esc(MT(b))}</h3><p>${esc(auShort(b))}</p><span class="tag">${esc(catName((b.cats||[])[0]))}</span></a>`;
const isMain=b=>Number.isInteger(num(b))&&num(b)>=1;
const sk=b=>{const n=num(b);return isNaN(n)?1e9:n};
const num=b=>(b.part===undefined||b.part==='')?NaN:+b.part;
function seriesList(){const m=new Map();B.forEach((b,i)=>{if(!b.series)return;if(!m.has(b.series))m.set(b.series,[]);m.get(b.series).push({b,i})});
 return[...m].map(([name,L])=>{const ok=L.filter(o=>num(o.b)>=1).sort((x,y)=>num(x.b)-num(y.b)),al=L.filter(o=>!isNaN(num(o.b))).sort((x,y)=>num(x.b)-num(y.b)),rep=(ok[0]||al[0]||L[0]),mn=L.filter(o=>isMain(o.b)).length;return{name,rep:rep.b,pos:rep.i,n:mn||L.length}}).sort((x,y)=>x.pos-y.pos)}
const scount=n=>n===2?'جزآن':n<=10?n+' أجزاء':n+' جزءا';
const scard=s=>`<a class="card" href="#s-${encodeURIComponent(s.name)}">${cover({...s.rep,title:s.name},1).replace(/<\/div>$/,`<span class="bdg part">${scount(s.n)}</span></div>`)}<h3>${esc(s.name)}</h3><p>${esc(auShort(s.rep))}</p></a>`;
function seriesDetail(name){const L=B.filter(b=>b.series===name);
 if(!L.length)return `<p class="empty">${t('notfound')}</p><a class="back" href="#home">${t('back')}</a>`;
 document.title=name+' | '+C.siteName[lang];
 const main=L.filter(isMain).sort((x,y)=>num(x)-num(y)),ex=L.filter(b=>!isMain(b)).sort((x,y)=>sk(x)-sk(y)),rep=main[0]||ex[0];
 return `<section class="page"><h1>${esc(name)}</h1><p class="meta">${t('by')} ${auLinks(rep)} · ${scount(main.length||L.length)}</p>
 ${main.length?`<div class="grid">${main.map(card).join('')}</div>`:''}
 ${ex.length?`<h2>${main.length?t('extras'):t('books')}</h2><div class="grid">${ex.map(card).join('')}</div>`:''}
 <a class="back" href="#series">${t('allSer')}</a></section>`}
const seriesPage=()=>`<section class="page"><h1>${t('allSer')}</h1><div class="sgrid">${seriesList().map(scard2).join('')}</div><a class="back" href="#home">${t('back')}</a></section>`;
const ad=(k,c='')=>`<div class="ad${c}">${window.adHtml?window.adHtml(k):''}</div>`;
const isNov=b=>(b.cats||[]).some(c=>{const x=CATS.find(y=>y.id===c);return x&&x.g==='nov'});
const isOth=b=>(b.cats||[]).some(c=>{const x=CATS.find(y=>y.id===c);return !x||x.g!=='nov'});
const SEGS=[['all','الكل','كل المكتبة'],['nov','روايات','قصص وحكايات'],['oth','كتب','علم ودين وثقافة']];
const segHtml=()=>'<i class="th"></i>'+SEGS.map(([k,l,d])=>`<button class="segb${seg===k&&cat==='all'?' on':''}" data-s="${k}">${l}<small>${d}</small></button>`).join('');
function segMove(){const g=$('#seg');if(!g)return;const th=g.querySelector('.th'),b=g.querySelector('.on');if(!b){th.style.opacity=0;return}th.style.opacity=1;th.style.left=b.offsetLeft+'px';th.style.width=b.offsetWidth+'px'}
function home(){return `<section class="hero"><img class="logo" src="logo.png" alt="${esc(C.siteName[lang])}"><p>${esc(C.tagline[lang])}</p><div class="search"><input id="q" type="search" placeholder="${t('search')}" value="${esc(q)}" aria-label="${t('search')}" autocomplete="off"><button type="button" id="qx" class="qx" hidden aria-label="مسح البحث"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div></section>${ad('top')}<div class="seg" id="seg">${segHtml()}</div><div id="list"></div>`}
const pick=L=>L[Math.floor(Math.random()*L.length)];
const SEL={A:{},C:{}};
const pool=sg=>sg==='nov'?B.filter(isNov):B.filter(isOth);
function authorsOf(sg){const m={};pool(sg).forEach(b=>AU(b).forEach(a=>{m[a]=(m[a]||0)+1}));let L=Object.keys(m).filter(k=>m[k]>=2);if(!L.length)L=Object.keys(m);return L.sort((x,y)=>m[y]-m[x]).map(k=>[k,m[k]])}
function catsOf(sg){const m={},P=pool(sg);P.forEach(b=>(b.cats||[]).forEach(c=>{const x=CATS.find(y=>y.id===c);if(x&&((sg==='nov')===(x.g==='nov')))m[c]=(m[c]||0)+1}));return Object.keys(m).sort((x,y)=>m[y]-m[x]).map(k=>[k,m[k]])}
function selVal(k,sg){const L=k==='A'?authorsOf(sg):catsOf(sg);if(!L.length)return null;const cur=SEL[k][sg];if(cur&&L.some(o=>o[0]===cur))return cur;const g=L.filter(o=>o[1]>=3);return SEL[k][sg]=pick(g.length?g:L)[0]}
function shelfBooks(k,sg){const v=selVal(k,sg);return pool(sg).filter(b=>k==='A'?AU(b).includes(v):(b.cats||[]).includes(v)).sort((x,y)=>stamp(y)-stamp(x)).slice(0,20)}
function pickShelf(k,sg){const L=k==='A'?authorsOf(sg):catsOf(sg);if(!L.length)return '';const v=selVal(k,sg),nm=id=>k==='A'?id:catName(id),cur=L.find(o=>o[0]===v);
 return `<div class="shh"><h2>${k==='A'?'حسب الكاتب':'حسب التصنيف'}</h2><div class="dd" data-k="${k}"><button class="db" type="button" aria-haspopup="listbox"><span class="cur">${esc(nm(v))} <small>(${cur?cur[1]:''})</small></span><svg viewBox="0 0 12 8"><path d="m1 1.5 5 5 5-5"/></svg></button><div class="pop">${L.length>7?`<div class="ps"><input type="text" placeholder="${k==='A'?'ابحث عن كاتب…':'ابحث عن تصنيف…'}" autocomplete="off" aria-label="بحث"></div>`:''}<div class="pl" role="listbox">${L.map(([id,n])=>`<button type="button" data-v="${esc(id)}" data-n="${esc(norm(nm(id)))}" class="${id===v?'sel':''}"><span class="ck">${id===v?'✓':''}</span><span class="nm">${esc(nm(id))}</span><span class="c">${n}</span></button>`).join('')}</div></div></div></div><div class="row" id="row${k}">${shelfBooks(k,sg).map(card).join('')}</div>`}
function ddPick(btn){const dd=btn.closest('.dd'),k=dd.dataset.k,sg=seg;SEL[k][sg]=btn.dataset.v;
 dd.querySelectorAll('.pl button').forEach(x=>{const on=x===btn;x.classList.toggle('sel',on);x.firstChild.textContent=on?'✓':''});
 dd.querySelector('.cur').innerHTML=esc(btn.querySelector('.nm').textContent)+' <small>('+btn.querySelector('.c').textContent+')</small>';
 dd.classList.remove('open');const r=$('#row'+k);if(r){r.innerHTML=shelfBooks(k,sg).map(card).join('');r.scrollLeft=0}}
document.addEventListener('click',e=>{document.querySelectorAll('.dd.open').forEach(d=>{if(!d.contains(e.target))d.classList.remove('open')})});
const scard2=s=>`<a class="scard2" href="#s-${encodeURIComponent(s.name)}"><div class="stk"><i></i><i></i>${cover({...s.rep,title:s.name},1)}</div><div class="si"><em>سلسلة</em><h3>${esc(s.name)}</h3><p>${esc(auShort(s.rep))}</p><b>${scount(s.n)}</b></div></a>`;
const inSM=()=>sm||!!q.trim();
function applySM(){const on=inSM();document.body.classList.toggle('searching',on);const x=$('#qx');if(x)x.hidden=!on}
const shuf=L=>{const a=L.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function diverse(n,ex){const out=[],seen=new Set(),rest=[];shuf(B.filter(b=>!ex||!ex.has(b.id))).forEach(b=>{const c=(b.cats||[])[0]||'';if(!seen.has(c)&&out.length<n){seen.add(c);out.push(b)}else rest.push(b)});return out.concat(rest).slice(0,n)}
const rcard=b=>`<a class="rcard" href="#b-${encodeURIComponent(b.id)}">${cover(b,1)}<div class="ri"><h3>${esc(MT(b))}</h3><p>${esc(AU(b).join('، '))}</p><div class="rm"><span class="tag">${esc(catName((b.cats||[])[0]))}</span>${b.series?`<span class="rser">${esc(b.series)}${b.part?' · '+t('part')+' '+esc(b.part):''}</span>`:''}</div></div></a>`;
function searchView(){
 const s=norm(q),ws=s.split(' ').filter(Boolean);
 if(!ws.length){if(!SUG)SUG=diverse(12);return `<h2>اقتراحات لك</h2><div class="row">${SUG.map(card).join('')}</div>`}
 const exact=qa&&q===qa;
 const sc=b=>{const T=norm(MT(b)),A=norm(b.author),S=norm(b.series||'');return (T.startsWith(s)?5:0)+(ws.every(w=>T.includes(w))?3:0)+(ws.every(w=>A.includes(w))?2:0)+(S&&ws.every(w=>S.includes(w))?1:0)};
 const f=B.filter(b=>exact?AU(b).includes(qa):ws.every(w=>norm(b.title+' '+b.author+' '+(b.series||'')).includes(w))).map(b=>({b,s:sc(b)})).sort((x,y)=>(y.s-x.s)||((x.b.series&&x.b.series===y.b.series)?sk(x.b)-sk(y.b):0)).map(o=>o.b);
 let h='';
 if(!f.length){
  return `<div class="nores"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8.5 11h5"/></svg><p>عزيزي القارئ، لا يتوفر الكتاب الذي تبحث عنه حاليًا. تأكد من كتابة الاسم، أو اطلب الكتاب وسنعمل على توفيره.</p><a class="btn main" href="#contact">اطلب كتابك</a></div><h2>اقتراحات متنوعة</h2><div class="rlist">${diverse(10).map(rcard).join('')}</div><div class="morewrap"><button class="btn" type="button" id="qback">العودة إلى المكتبة</button></div>`}
 h+=`<h2>${exact?'كتب '+esc(qa):'نتائج البحث'} (${f.length})</h2><div class="rlist">${f.slice(0,shown).map(rcard).join('')}</div>`;
 if(f.length>shown)h+=`<div class="morewrap"><button class="btn main" id="more">${t('more')}</button></div>`;
 const ids=new Set(f.map(b=>b.id)),top=f.slice(0,5),aS=new Set(top.flatMap(AU)),sS=new Set(top.map(b=>b.series).filter(Boolean)),cS=new Set(top[0].cats||[]);
 const rel=B.filter(b=>!ids.has(b.id)).map(b=>({b,s:(AU(b).some(a=>aS.has(a))?3:0)+(b.series&&sS.has(b.series)?4:0)+(b.cats||[]).filter(c=>cS.has(c)).length})).filter(o=>o.s>0).sort((p,r)=>(r.s-p.s)||(stamp(r.b)-stamp(p.b))).slice(0,12).map(o=>o.b);
 if(rel.length)h+=`<h2>اقتراحات ذات صلة</h2><div class="rlist">${rel.slice(0,10).map(rcard).join('')}</div>`;
 return h+`<div class="morewrap"><button class="btn" type="button" id="qback">العودة إلى المكتبة</button></div>`}
function list(){
 if(inSM()){$('#list').innerHTML=searchView();const m=$('#more');if(m)m.onclick=()=>{shown+=PAGE;list()};return}
 const s=norm(q),ws=s.split(' ').filter(Boolean);
 const f=B.filter(b=>(cat==='all'||(b.cats||[]).includes(cat))&&(seg==='all'||(seg==='nov'?isNov(b):isOth(b)))&&(!ws.length||ws.every(w=>norm(b.title+' '+b.author+' '+(b.series||'')).includes(w))));
 if(s&&f.some(b=>norm(b.series)===s))f.sort((a,b)=>((norm(a.series)===s?0:1)-(norm(b.series)===s?0:1))||(sk(a)-sk(b)));
 let h='';
 const serShelf=()=>{const sl=seriesList().filter(x=>seg==='all'||isNov(x.rep));if(!sl.length)return '';
  return `<h2>سلاسل <span class="sub">اقرأها بالترتيب</span></h2><div class="row srow">${sl.slice(0,12).map(scard2).join('')}${sl.length>12?`<a class="smore" href="#series"><span>عرض كل السلاسل</span><b>${sl.length}</b></a>`:''}</div>`};
 if(!s&&cat==='all'){
  const P=[];
  if(seg==='all'){
   const nw=B.filter(b=>{const d=(Date.now()-stamp(b))/864e5;return d<=14&&d>-1}).sort((x,y)=>stamp(y)-stamp(x)).slice(0,12);
   if(nw.length)P.push(`<h2>${t('newest')}</h2><div class="row">${nw.map(card).join('')}</div>`);
   P.push(serShelf());
   const ot=B.filter(isOth).sort((x,y)=>stamp(y)-stamp(x)).slice(0,12);
   if(ot.length)P.push(`<h2>كتب متنوعة</h2><div class="row">${ot.map(card).join('')}</div>`)}
  else{if(seg==='nov')P.push(serShelf());P.push(pickShelf('A',seg),pickShelf('C',seg))}
  const Q=P.filter(Boolean);
  h+=(Q[0]||'')+(Q.length>1?ad('feed',' band')+Q.slice(1).join(''):'')}
 const vis=f.slice(0,shown),inLib=!s&&cat==='all'&&vis.length>12;
 if(!s&&cat==='all'&&!inLib)h+=ad('feed2',' band');
 h+=`<h2>${esc(cat!=='all'?catName(cat):seg==='nov'?'روايات':seg==='oth'?'كتب':t('library'))}</h2>`;
 if(!f.length)h+=`<p class="empty">${t('none')}<br><br><a class="btn" href="#contact">${t('suggest')}</a></p>`;
 else{const G=x=>`<div class="grid">${x.map(card).join('')}</div>`;h+=inLib?G(vis.slice(0,12))+ad('feed2',' band')+G(vis.slice(12)):G(vis);
  if(f.length>shown)h+=`<div class="morewrap"><button class="btn main" id="more">${t('more')}</button></div>`}
 $('#list').innerHTML=h;const m=$('#more');if(m)m.onclick=()=>{shown+=PAGE;list()}}
function catsPage(){const n={};B.forEach(b=>(b.cats||[]).forEach(c=>n[c]=(n[c]||0)+1));
 return `<section class="page"><h1>${t('allCats')}</h1>`+Object.keys(GR).map(g=>{const L=CATS.filter(c=>c.g===g&&n[c.id]);return L.length?`<div class="cg"><h3>${GR[g][0]}</h3><div class="chips">${L.map(c=>`<a class="chip" href="#c-${c.id}">${esc(c[lang])}<small>${n[c.id]}</small></a>`).join('')}</div></div>`:''}).join('')+`<a class="back" href="#home">${t('back')}</a></section>`}
function book(id){const b=B.find(x=>x.id===id);
 if(!b)return `<p class="empty">${t('notfound')}</p><a class="back" href="#home">${t('back')}</a>`;
 document.title=MT(b)+' | '+C.siteName[lang];const L=b.links||{},ar=lang==='ar';
 const ser=b.series?B.filter(x=>x.series===b.series).sort((x,y)=>sk(x)-sk(y)):[],i=ser.findIndex(x=>x.id===b.id),pv=ser[i-1],nx=ser[i+1];
 const mk=(u,l,ic,m)=>u?`<a class="btn${m?' main':''}" href="${esc(u)}" target="_blank" rel="noopener">${ic?ic+' ':''}${l}</a>`:'',fm=L.mediafire?'m':L.telegram?'t':'x';
 const dl=mk(L.mediafire,t('dlM'),'',fm==='m')+mk(L.telegram,t('dlT'),I.tg,fm==='t')+mk(L.extra,t('dlX'),'',fm==='x');
 const rel=B.filter(x=>x.id!==b.id).map(x=>({x,s:(AU(x).some(a=>AU(b).includes(a))?2:0)+(x.cats||[]).filter(c=>(b.cats||[]).includes(c)).length+(b.series&&x.series===b.series?3:0)})).filter(o=>o.s>0).sort((p,r)=>r.s-p.s).slice(0,8).map(o=>o.x);
 return `${ad('top')}<article class="book">${cover(b,1)}<div><h1>${esc(MT(b))}</h1>${ST(b)?`<p class="subt">${esc(ST(b))}</p>`:''}<div class="au">${t('by')} ${auLinks(b)}</div>
 ${b.series?`<br><a class="ser" href="#s-${encodeURIComponent(b.series)}">${t('inSeries')}: ${esc(b.series)}${b.part?' · '+t('part')+' '+esc(b.part):''}</a>`:''}
 <div class="meta">${(b.cats||[]).map(c=>`<a class="tag" href="#c-${c}">${esc(catName(c))}</a>`).join(' ')}${b.pages?` &nbsp; ${esc(b.pages)} ${t('pages')}`:''}</div>
 <p class="desc">${esc(b.desc)}</p>${ad('book')}<div class="dl">${dl||`<p class="meta">${t('soon')}</p>`}<button class="btn" id="shareBtn">${I.share} ${t('share')}</button>${IN_APP?'<button class="btn" id="favBtn"></button>':''}</div>
 ${pv||nx?`<div class="snav">${pv?`<a class="btn" href="#b-${encodeURIComponent(pv.id)}">${ar?'→':'←'} ${t('prev')}</a>`:''}${nx?`<a class="btn" href="#b-${encodeURIComponent(nx.id)}">${t('next')} ${ar?'←':'→'}</a>`:''}</div>`:''}
 <p class="meta">${t('report')} <a href="#dmca">${t('dmca')}</a></p><a class="back" href="#home">${t('back')}</a></div></article>
 ${rel.length?`<h2>${t('related')}</h2><div class="row">${rel.map(card).join('')}</div>`:''}`}
const contactBtns=()=>`<div class="dl"><a class="btn main" href="mailto:${esc(C.email)}">${esc(t('emailUs'))}</a><a class="btn" href="${tgUser}" target="_blank" rel="noopener">${I.tg} ${t('tgUs')}</a><a class="btn" href="${esc(C.channel)}" target="_blank" rel="noopener">${t('channel')}</a></div>`;
const page=k=>`<section class="page"><h1>${t(k)}</h1>${P[k][lang]}${['contact','dmca'].includes(k)?contactBtns():''}<a class="back" href="#home">${t('back')}</a></section>`;
function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
function render(reset){
 const raw=location.hash.slice(1)||'home';let h=raw;try{h=decodeURIComponent(raw)}catch(e){}
 if(h!==last){last=h;shown=PAGE;sm=false;qa='';SUG=null;
  if(h==='home'){cat='all';seg='all';q=''}else if(h.startsWith('c-')){cat=h.slice(2);seg='all';q=''}else if(h.startsWith('a-')){cat='all';seg='all';q=h.slice(2);qa=q}}
 document.body.classList.remove('searching');
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 $('#bn').textContent=C.siteName[lang];$('#tgBtn').href=C.channel;
 $('#themeBtn').innerHTML=document.documentElement.dataset.theme==='light'?I.moon:I.sun;
 $('#fnav').innerHTML=['about','contact','privacy','terms','dmca'].map(k=>`<a href="#${k}">${t(k)}</a>`).join('')+`<a href="${esc(C.channel)}" target="_blank" rel="noopener">${t('channel')}</a>`;
 $('#copy').textContent=`© ${new Date().getFullYear()} ${C.siteName[lang]}. ${t('rights')}.`;
 document.title=C.siteName.ar;const app=$('#app');
 if(h.startsWith('b-')){app.innerHTML=book(h.slice(2));const fb=$('#favBtn');if(fb){const id=h.slice(2),lab=()=>{fb.textContent=favGet().includes(id)?'♥ في المفضلة':'♡ أضف إلى المفضلة';fb.classList.toggle('faved',favGet().includes(id))};lab();fb.onclick=()=>{const a=favGet(),k=a.indexOf(id);if(k>=0)a.splice(k,1);else a.push(id);favSet(a);lab()}}const s=$('#shareBtn');if(s)s.onclick=async()=>{const b=B.find(x=>x.id===h.slice(2)),d={title:MT(b),text:MT(b)+' — '+C.siteName[lang],url:C.staticPages?new URL('books/'+encodeURIComponent(b.id)+'.html',new URL('.',location.href)).href:location.href};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.url);toast(t('copied'))}}catch(e){}}}
 else if(h==='cats')app.innerHTML=catsPage();
 else if(h==='series')app.innerHTML=seriesPage();
 else if(h.startsWith('s-'))app.innerHTML=seriesDetail(h.slice(2));
 else if(P[h])app.innerHTML=page(h);
 else{app.innerHTML=home();list();
  const qi=$('#q'),qx=$('#qx');
  const exitSM=()=>{q='';qa='';qi.value='';sm=false;shown=PAGE;qi.blur();if(location.hash.startsWith('#a-'))location.hash='#home';else{applySM();list()}};
  qi.oninput=e=>{q=e.target.value;shown=PAGE;applySM();list()};
  qi.onfocus=()=>{if(!inSM()){sm=true;applySM();list();scrollTo(0,0)}};
  qi.onblur=()=>setTimeout(()=>{if(!q.trim()&&document.activeElement!==qi&&sm){sm=false;applySM();list()}},220);
  qi.onkeydown=e=>{if(e.key==='Escape')exitSM()};
  qx.onclick=exitSM;
  applySM();
  $('#list').onclick=e=>{const b=e.target.closest('.db');if(b){const d=b.parentNode,o=d.classList.contains('open');document.querySelectorAll('.dd.open').forEach(x=>x.classList.remove('open'));if(!o)d.classList.add('open');return}
   if(e.target.closest('#qback')){exitSM();return}
   const it=e.target.closest('.pl button');if(it)ddPick(it)};
  $('#list').oninput=e=>{const i=e.target.closest('.ps input');if(!i)return;const v=norm(i.value);i.closest('.pop').querySelectorAll('.pl button').forEach(x=>x.hidden=!!v&&!x.dataset.n.includes(v))};
  {const g=$('#seg'),th=g.querySelector('.th');th.style.transition='none';segMove();requestAnimationFrame(()=>requestAnimationFrame(()=>th.style.transition=''));if(document.fonts&&document.fonts.ready)document.fonts.ready.then(segMove);
  g.onclick=e=>{const c=e.target.closest('[data-s]');if(!c)return;seg=c.dataset.s;cat='all';shown=PAGE;q=$('#q').value;g.querySelectorAll('.segb').forEach(x=>x.classList.toggle('on',x===c));segMove();list()}}}
 if(reset)scrollTo(0,0)}
$('#themeBtn').onclick=()=>{const n=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}$('#themeBtn').innerHTML=n==='light'?I.moon:I.sun};
$('#top').onclick=()=>scrollTo({top:0,behavior:'smooth'});
addEventListener('scroll',()=>$('#top').classList.toggle('show',scrollY>500),{passive:true});
addEventListener('hashchange',()=>render(true));render(true);
addEventListener('resize',()=>{try{segMove()}catch(e){}});
})();
