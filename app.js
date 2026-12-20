(function(){
const C=window.CONFIG,P=window.PAGES||{};
const B=(window.BOOKS||[]).filter(b=>!b.hidden);
const stamp=b=>b.added||Date.parse(b.date)||0;
const PAGE=24;
const lang='ar';let cat='all',q='',shown=PAGE,last='';
const GR=window.CATS_GR||{other:['أخرى']};
const CATS=C.catsFull?[]:(window.CATS_DEF||[]).map(c=>({...c}));
(C.categories||[]).forEach(c=>{const i=CATS.findIndex(x=>x.id===c.id);if(i<0)CATS.push({g:'other',...c});else Object.assign(CATS[i],c)});
const T={
ar:{search:'ابحث باسم الكتاب أو الكاتب أو السلسلة…',all:'الكل',newest:'وصل حديثا',top:'الأكثر تحميلا',library:'المكتبة',books:'كتاب',none:'ما لقيناش كتاب بهذا الاسم. جرب كلمة أخرى أو اقترح علينا الكتاب.',suggest:'اقترح كتابا',by:'بقلم',pages:'صفحة',dlT:'تحميل من تيليغرام',dlM:'تحميل من ميديا فاير',dlX:'رابط تحميل بديل',soon:'رابط التحميل يوصل قريبا.',back:'رجوع للمكتبة',notfound:'هذا الكتاب ماكانش، ربما تنحى.',about:'من نحن',contact:'تواصل معنا',privacy:'سياسة الخصوصية',terms:'شروط الاستخدام',dmca:'حقوق النشر والإبلاغ',channel:'قناة التيليغرام',rights:'جميع الحقوق محفوظة',report:'إذا كنت صاحب حقوق أحد هذه الكتب، راسلنا ونحذفه.',emailUs:'راسلنا بالإيميل',tgUs:'راسلنا على تيليغرام',part:'الجزء',inSeries:'سلسلة',prev:'الجزء السابق',next:'الجزء التالي',more:'عرض المزيد',left:'باقي',share:'مشاركة',copied:'تم نسخ الرابط',related:'كتب مشابهة',allCats:'كل التصنيفات',series:'السلاسل',extras:'أجزاء خاصة وكتب بلا رقم',allSer:'كل السلاسل',isnew:'جديد'}};
const t=k=>T[lang][k],$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim();
const catName=id=>{const c=CATS.find(x=>x.id===id);return c?c[lang]:id};
const tgUser='https://t.me/'+String(C.telegramUser).replace('@','');
const I={sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',moon:'<svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',share:'<svg viewBox="0 0 24 24"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>',tg:'<svg viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>'};
const isNew=b=>b.date&&(Date.now()-new Date(b.date))/864e5<=3&&(Date.now()-new Date(b.date))>-864e5;
function hue(s){let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))%360;return[20,35,45,170,190,205,215,0,150][h%9]}
const gen=b=>{const h=hue(b.id);return `<div class="gen" style="background:linear-gradient(160deg,hsl(${h} 45% 30%),hsl(${h} 50% 12%))"><i>${esc(catName((b.cats||[])[0]))}</i><b>${esc(b.title)}</b><i>${esc(b.author)}</i></div>`};
const cover=(b,nb)=>`<div class="bk"><div class="cover">${b.cover?`<img src="${esc(b.cover)}" alt="${esc(b.title)}" loading="lazy">`:gen(b)}</div>${!nb&&isNew(b)?`<span class="bdg new">${t('isnew')}</span>`:''}${!nb&&b.part?`<span class="bdg part">${t('part')} ${esc(b.part)}</span>`:''}</div>`;
const card=b=>`<a class="card" href="#b-${encodeURIComponent(b.id)}">${cover(b)}<h3>${esc(b.title)}</h3><p>${esc(b.author)}</p><span class="tag">${esc(catName((b.cats||[])[0]))}</span></a>`;
const isMain=b=>Number.isInteger(num(b))&&num(b)>=1;
const sk=b=>{const n=num(b);return isNaN(n)?1e9:n};
const num=b=>(b.part===undefined||b.part==='')?NaN:+b.part;
function seriesList(){const m=new Map();B.forEach((b,i)=>{if(!b.series)return;if(!m.has(b.series))m.set(b.series,[]);m.get(b.series).push({b,i})});
 return[...m].map(([name,L])=>{const ok=L.filter(o=>num(o.b)>=1).sort((x,y)=>num(x.b)-num(y.b)),al=L.filter(o=>!isNaN(num(o.b))).sort((x,y)=>num(x.b)-num(y.b)),rep=(ok[0]||al[0]||L[0]),mn=L.filter(o=>isMain(o.b)).length;return{name,rep:rep.b,pos:rep.i,n:mn||L.length}}).sort((x,y)=>x.pos-y.pos)}
const scount=n=>n===2?'جزآن':n<=10?n+' أجزاء':n+' جزءا';
const scard=s=>`<a class="card" href="#s-${encodeURIComponent(s.name)}">${cover({...s.rep,title:s.name},1).replace(/<\/div>$/,`<span class="bdg part">${scount(s.n)}</span></div>`)}<h3>${esc(s.name)}</h3><p>${esc(s.rep.author)}</p></a>`;
function seriesDetail(name){const L=B.filter(b=>b.series===name);
 if(!L.length)return `<p class="empty">${t('notfound')}</p><a class="back" href="#home">${t('back')}</a>`;
 document.title=name+' | '+C.siteName[lang];
 const main=L.filter(isMain).sort((x,y)=>num(x)-num(y)),ex=L.filter(b=>!isMain(b)).sort((x,y)=>sk(x)-sk(y)),rep=main[0]||ex[0];
 return `<section class="page"><h1>${esc(name)}</h1><p class="meta">${t('by')} <a class="by" href="#a-${encodeURIComponent(rep.author)}">${esc(rep.author)}</a> · ${scount(main.length||L.length)}</p>
 ${main.length?`<div class="grid">${main.map(card).join('')}</div>`:''}
 ${ex.length?`<h2>${main.length?t('extras'):t('books')}</h2><div class="grid">${ex.map(card).join('')}</div>`:''}
 <a class="back" href="#series">${t('allSer')}</a></section>`}
const seriesPage=()=>`<section class="page"><h1>${t('allSer')}</h1><div class="grid">${seriesList().map(scard).join('')}</div><a class="back" href="#home">${t('back')}</a></section>`;
const ad=k=>`<div class="ad">${window.adHtml?window.adHtml(k):''}</div>`;
function chipsHtml(){const n={};B.forEach(b=>(b.cats||[]).forEach(c=>n[c]=(n[c]||0)+1));
 const used=CATS.filter(c=>n[c.id]).sort((a,b)=>n[b.id]-n[a.id]),top=used.slice(0,8);
 if(cat!=='all'&&!top.some(c=>c.id===cat)){const s=CATS.find(c=>c.id===cat);if(s)top.push(s)}
 return `<button class="chip${cat==='all'?' on':''}" data-c="all">${t('all')}</button>`+top.map(c=>`<button class="chip${cat===c.id?' on':''}" data-c="${c.id}">${esc(c[lang])}</button>`).join('')+(used.length>8?`<a class="chip" href="#cats">${t('allCats')} ›</a>`:'')}
function home(){return `<section class="hero"><img class="logo" src="logo.png" alt="${esc(C.siteName[lang])}"><p>${esc(C.tagline[lang])}</p><div class="search"><input id="q" type="search" placeholder="${t('search')}" value="${esc(q)}" aria-label="${t('search')}"></div></section>${ad('top')}<div class="chips" id="chips">${chipsHtml()}</div><div id="list"></div>`}
function list(){
 const s=norm(q),ws=s.split(' ').filter(Boolean);
 const f=B.filter(b=>(cat==='all'||(b.cats||[]).includes(cat))&&(!ws.length||ws.every(w=>norm(b.title+' '+b.author+' '+(b.series||'')).includes(w))));
 if(s&&f.some(b=>norm(b.series)===s))f.sort((a,b)=>((norm(a.series)===s?0:1)-(norm(b.series)===s?0:1))||(sk(a)-sk(b)));
 let h='';
 if(!s&&cat==='all'){const top=B.filter(b=>b.featured);
  if(top.length)h+=`<h2>${t('top')}</h2><div class="row">${top.map(card).join('')}</div>`;
  const nw=B.filter(b=>{const d=(Date.now()-stamp(b))/864e5;return d<=14&&d>-1}).sort((x,y)=>stamp(y)-stamp(x)).slice(0,12);
  if(nw.length)h+=`<h2>${t('newest')}</h2><div class="row">${nw.map(card).join('')}</div>`;
  const sl=seriesList();
  if(sl.length)h+=`<h2>${t('series')}${sl.length>12?` <small><a href="#series">${t('allSer')} ›</a></small>`:''}</h2><div class="row">${sl.slice(0,12).map(scard).join('')}</div>`;
  h+=ad('feed')}
 h+=`<h2>${esc(cat==='all'?t('library'):catName(cat))}</h2>`;
 if(!f.length)h+=`<p class="empty">${t('none')}<br><br><a class="btn" href="#contact">${t('suggest')}</a></p>`;
 else{h+=`<div class="grid">${f.slice(0,shown).map(card).join('')}</div>`;
  if(f.length>shown)h+=`<div class="morewrap"><button class="btn main" id="more">${t('more')} <small>(${t('left')} ${f.length-shown})</small></button></div>`}
 $('#list').innerHTML=h;const m=$('#more');if(m)m.onclick=()=>{shown+=PAGE;list()}}
function catsPage(){const n={};B.forEach(b=>(b.cats||[]).forEach(c=>n[c]=(n[c]||0)+1));
 return `<section class="page"><h1>${t('allCats')}</h1>`+Object.keys(GR).map(g=>{const L=CATS.filter(c=>c.g===g&&n[c.id]);return L.length?`<div class="cg"><h3>${GR[g][0]}</h3><div class="chips">${L.map(c=>`<a class="chip" href="#c-${c.id}">${esc(c[lang])}<small>${n[c.id]}</small></a>`).join('')}</div></div>`:''}).join('')+`<a class="back" href="#home">${t('back')}</a></section>`}
function book(id){const b=B.find(x=>x.id===id);
 if(!b)return `<p class="empty">${t('notfound')}</p><a class="back" href="#home">${t('back')}</a>`;
 document.title=b.title+' | '+C.siteName[lang];const L=b.links||{},ar=lang==='ar';
 const ser=b.series?B.filter(x=>x.series===b.series).sort((x,y)=>sk(x)-sk(y)):[],i=ser.findIndex(x=>x.id===b.id),pv=ser[i-1],nx=ser[i+1];
 const dl=(L.telegram?`<a class="btn main" href="${esc(L.telegram)}" target="_blank" rel="noopener">${I.tg} ${t('dlT')}</a>`:'')+(L.mediafire?`<a class="btn" href="${esc(L.mediafire)}" target="_blank" rel="noopener">${t('dlM')}</a>`:'')+(L.extra?`<a class="btn" href="${esc(L.extra)}" target="_blank" rel="noopener">${t('dlX')}</a>`:'');
 const rel=B.filter(x=>x.id!==b.id).map(x=>({x,s:(x.author===b.author?2:0)+(x.cats||[]).filter(c=>(b.cats||[]).includes(c)).length+(b.series&&x.series===b.series?3:0)})).filter(o=>o.s>0).sort((p,r)=>r.s-p.s).slice(0,8).map(o=>o.x);
 return `${ad('top')}<article class="book">${cover(b,1)}<div><h1>${esc(b.title)}</h1><a class="by" href="#a-${encodeURIComponent(b.author)}">${t('by')} ${esc(b.author)}</a>
 ${b.series?`<br><a class="ser" href="#s-${encodeURIComponent(b.series)}">${t('inSeries')}: ${esc(b.series)}${b.part?' · '+t('part')+' '+esc(b.part):''}</a>`:''}
 <div class="meta">${(b.cats||[]).map(c=>`<a class="tag" href="#c-${c}">${esc(catName(c))}</a>`).join(' ')}${b.pages?` &nbsp; ${esc(b.pages)} ${t('pages')}`:''}</div>
 <p class="desc">${esc(b.desc)}</p>${ad('book')}<div class="dl">${dl||`<p class="meta">${t('soon')}</p>`}<button class="btn" id="shareBtn">${I.share} ${t('share')}</button></div>
 ${pv||nx?`<div class="snav">${pv?`<a class="btn" href="#b-${encodeURIComponent(pv.id)}">${ar?'→':'←'} ${t('prev')}</a>`:''}${nx?`<a class="btn" href="#b-${encodeURIComponent(nx.id)}">${t('next')} ${ar?'←':'→'}</a>`:''}</div>`:''}
 <p class="meta">${t('report')} <a href="#dmca">${t('dmca')}</a></p><a class="back" href="#home">${t('back')}</a></div></article>
 ${rel.length?`<h2>${t('related')}</h2><div class="row">${rel.map(card).join('')}</div>`:''}`}
const contactBtns=()=>`<div class="dl"><a class="btn main" href="mailto:${esc(C.email)}">${esc(t('emailUs'))}</a><a class="btn" href="${tgUser}" target="_blank" rel="noopener">${I.tg} ${t('tgUs')}</a><a class="btn" href="${esc(C.channel)}" target="_blank" rel="noopener">${t('channel')}</a></div>`;
const page=k=>`<section class="page"><h1>${t(k)}</h1>${P[k][lang]}${['contact','dmca'].includes(k)?contactBtns():''}<a class="back" href="#home">${t('back')}</a></section>`;
function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
function render(reset){
 const raw=location.hash.slice(1)||'home';let h=raw;try{h=decodeURIComponent(raw)}catch(e){}
 if(h!==last){last=h;shown=PAGE;
  if(h==='home'){cat='all';q=''}else if(h.startsWith('c-')){cat=h.slice(2);q=''}else if(h.startsWith('a-')){cat='all';q=h.slice(2)}}
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 $('#bn').textContent=C.siteName[lang];$('#tgBtn').href=C.channel;
 $('#themeBtn').innerHTML=document.documentElement.dataset.theme==='light'?I.moon:I.sun;
 $('#fnav').innerHTML=['about','contact','privacy','terms','dmca'].map(k=>`<a href="#${k}">${t(k)}</a>`).join('')+`<a href="${esc(C.channel)}" target="_blank" rel="noopener">${t('channel')}</a>`;
 $('#copy').textContent=`© ${new Date().getFullYear()} ${C.siteName[lang]}. ${t('rights')}.`;
 document.title=C.siteName.ar;const app=$('#app');
 if(h.startsWith('b-')){app.innerHTML=book(h.slice(2));const s=$('#shareBtn');if(s)s.onclick=async()=>{const b=B.find(x=>x.id===h.slice(2)),d={title:b.title,text:b.title+' — '+C.siteName[lang],url:C.staticPages?new URL('books/'+encodeURIComponent(b.id)+'.html',new URL('.',location.href)).href:location.href};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.url);toast(t('copied'))}}catch(e){}}}
 else if(h==='cats')app.innerHTML=catsPage();
 else if(h==='series')app.innerHTML=seriesPage();
 else if(h.startsWith('s-'))app.innerHTML=seriesDetail(h.slice(2));
 else if(P[h])app.innerHTML=page(h);
 else{app.innerHTML=home();list();
  $('#q').oninput=e=>{q=e.target.value;shown=PAGE;list()};
  $('#chips').onclick=e=>{const c=e.target.closest('[data-c]');if(!c)return;cat=c.dataset.c;shown=PAGE;q=$('#q').value;$('#chips').innerHTML=chipsHtml();list()}}
 if(reset)scrollTo(0,0)}
$('#themeBtn').onclick=()=>{const n=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}$('#themeBtn').innerHTML=n==='light'?I.moon:I.sun};
$('#top').onclick=()=>scrollTo({top:0,behavior:'smooth'});
addEventListener('scroll',()=>$('#top').classList.toggle('show',scrollY>500),{passive:true});
addEventListener('hashchange',()=>render(true));render(true);
})();
