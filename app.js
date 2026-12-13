(function(){
const C=window.CONFIG,P=window.PAGES||{};
const B=(window.BOOKS||[]).filter(b=>!b.hidden).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
const PAGE=24;
let lang='ar',cat='all',q='',shown=PAGE,last='';
try{lang=localStorage.getItem('lang')||'ar'}catch(e){}
const GR={nov:['روايات وقصص','Novels & stories'],rel:['كتب دينية','Religious'],self:['تطوير الذات','Self-growth'],know:['معرفة وعلوم','Knowledge'],lit:['أدب وسير','Literature'],edu:['تعليم وأطفال','Education & kids'],other:['أخرى','Other']};
const CATS=[];
('crime|بوليسية|Crime|nov;thriller|تشويق وإثارة|Thriller|nov;mystery|غموض|Mystery|nov;horror|رعب|Horror|nov;dark|دارك|Dark|nov;sad|حزينة|Sad|nov;romance|رومانسية|Romance|nov;fantasy|فانتازيا|Fantasy|nov;scifi|خيال علمي|Sci-fi|nov;dystopia|ديستوبيا|Dystopian|nov;history|تاريخية|Historical|nov;social|اجتماعية|Social|nov;adventure|مغامرات|Adventure|nov;drama|دراما|Drama|nov;comedy|كوميديا|Comedy|nov;war|حرب|War|nov;supernatural|خوارق|Supernatural|nov;classic|كلاسيكيات|Classics|nov;shorts|قصص قصيرة|Short stories|nov;'+
'religion|دينية عامة|Religious|rel;fiqh|فقه|Fiqh|rel;seerah|سيرة نبوية|Seerah|rel;tafsir|تفسير وعلوم القرآن|Quran studies|rel;hadith|حديث|Hadith|rel;aqeedah|عقيدة|Creed|rel;tazkiya|رقائق وتزكية|Spirituality|rel;'+
'selfhelp|تنمية بشرية|Self-help|self;psych|علم نفس|Psychology|self;family|علاقات وأسرة|Relationships|self;business|أعمال ونجاح|Business|self;'+
'philo|فلسفة|Philosophy|know;histnf|تاريخ وحضارات|History|know;politics|سياسة واجتماع|Politics|know;science|علوم|Science|know;health|صحة|Health|know;tech|تقنية وبرمجة|Tech|know;economy|اقتصاد ومال|Economy|know;languages|لغات|Languages|know;'+
'poetry|شعر|Poetry|lit;essays|مقالات ونصوص|Essays|lit;bio|سير وتراجم|Biography|lit;memoir|مذكرات ويوميات|Memoirs|lit;theatre|مسرح|Theatre|lit;'+
'study|علمية ودراسية|Study|edu;kids|كتب الأطفال|Kids|edu').split(';').forEach(s=>{const[a,b,c,d]=s.split('|');CATS.push({id:a,ar:b,en:c,g:d})});
(C.categories||[]).forEach(c=>{const i=CATS.findIndex(x=>x.id===c.id);if(i<0)CATS.push({g:'other',...c});else Object.assign(CATS[i],c)});
const T={
ar:{search:'ابحث باسم الكتاب أو الكاتب أو السلسلة…',all:'الكل',newest:'وصل حديثا',top:'الأكثر تحميلا',library:'المكتبة',books:'كتاب',none:'ما لقيناش كتاب بهذا الاسم. جرب كلمة أخرى أو اقترح علينا الكتاب.',suggest:'اقترح كتابا',by:'بقلم',pages:'صفحة',dlT:'تحميل من تيليغرام',dlM:'تحميل من ميديا فاير',dlX:'رابط تحميل بديل',soon:'رابط التحميل يوصل قريبا.',back:'رجوع للمكتبة',notfound:'هذا الكتاب ماكانش، ربما تنحى.',about:'من نحن',contact:'تواصل معنا',privacy:'سياسة الخصوصية',terms:'شروط الاستخدام',dmca:'حقوق النشر والإبلاغ',channel:'قناة التيليغرام',rights:'جميع الحقوق محفوظة',report:'إذا كنت صاحب حقوق أحد هذه الكتب، راسلنا ونحذفه.',emailUs:'راسلنا بالإيميل',tgUs:'راسلنا على تيليغرام',part:'الجزء',inSeries:'سلسلة',prev:'الجزء السابق',next:'الجزء التالي',more:'عرض المزيد',left:'باقي',share:'مشاركة',copied:'تم نسخ الرابط',related:'كتب مشابهة',allCats:'كل التصنيفات',isnew:'جديد'},
en:{search:'Search by title, author or series…',all:'All',newest:'New arrivals',top:'Most downloaded',library:'Library',books:'books',none:'No book matches that. Try another word or suggest the book to us.',suggest:'Suggest a book',by:'by',pages:'pages',dlT:'Download from Telegram',dlM:'Download from MediaFire',dlX:'Alternative download link',soon:'Download link coming soon.',back:'Back to library',notfound:'This book is not available. It may have been removed.',about:'About',contact:'Contact',privacy:'Privacy policy',terms:'Terms of use',dmca:'Copyright & reports',channel:'Telegram channel',rights:'All rights reserved',report:'If you own the rights to one of these books, contact us and we will remove it.',emailUs:'Email us',tgUs:'Message us on Telegram',part:'Part',inSeries:'Series',prev:'Previous part',next:'Next part',more:'Show more',left:'left',share:'Share',copied:'Link copied',related:'Related books',allCats:'All categories',isnew:'New'}};
const t=k=>T[lang][k],$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim();
const catName=id=>{const c=CATS.find(x=>x.id===id);return c?c[lang]:id};
const tgUser='https://t.me/'+String(C.telegramUser).replace('@','');
const I={sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',moon:'<svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',share:'<svg viewBox="0 0 24 24"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>',tg:'<svg viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>'};
const isNew=b=>b.date&&(Date.now()-new Date(b.date))/864e5<=7&&(Date.now()-new Date(b.date))>-864e5;
function hue(s){let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))%360;return[20,35,45,170,190,205,215,0,150][h%9]}
const gen=b=>{const h=hue(b.id);return `<div class="gen" style="background:linear-gradient(160deg,hsl(${h} 45% 30%),hsl(${h} 50% 12%))"><i>${esc(catName((b.cats||[])[0]))}</i><b>${esc(b.title)}</b><i>${esc(b.author)}</i></div>`};
const cover=b=>`<div class="bk"><div class="cover">${b.cover?`<img src="${esc(b.cover)}" alt="${esc(b.title)}" loading="lazy">`:gen(b)}</div>${isNew(b)?`<span class="bdg new">${t('isnew')}</span>`:''}${b.part?`<span class="bdg part">${t('part')} ${esc(b.part)}</span>`:''}</div>`;
const card=b=>`<a class="card" href="#b-${encodeURIComponent(b.id)}">${cover(b)}<h3>${esc(b.title)}</h3><p>${esc(b.author)}</p><span class="tag">${esc(catName((b.cats||[])[0]))}</span></a>`;
const ad=k=>`<div class="ad">${C.ads&&C.ads[k]||''}</div>`;
function chipsHtml(){const n={};B.forEach(b=>(b.cats||[]).forEach(c=>n[c]=(n[c]||0)+1));
 const used=CATS.filter(c=>n[c.id]).sort((a,b)=>n[b.id]-n[a.id]),top=used.slice(0,8);
 if(cat!=='all'&&!top.some(c=>c.id===cat)){const s=CATS.find(c=>c.id===cat);if(s)top.push(s)}
 return `<button class="chip${cat==='all'?' on':''}" data-c="all">${t('all')}</button>`+top.map(c=>`<button class="chip${cat===c.id?' on':''}" data-c="${c.id}">${esc(c[lang])}</button>`).join('')+(used.length>8?`<a class="chip" href="#cats">${t('allCats')} ›</a>`:'')}
function home(){return `<section class="hero"><img class="logo" src="logo.png" alt="${esc(C.siteName[lang])}"><p>${esc(C.tagline[lang])}</p><div class="search"><input id="q" type="search" placeholder="${t('search')}" value="${esc(q)}" aria-label="${t('search')}"></div></section>${ad('top')}<div class="chips" id="chips">${chipsHtml()}</div><div id="list"></div>`}
function list(){
 const s=norm(q),ws=s.split(' ').filter(Boolean);
 const f=B.filter(b=>(cat==='all'||(b.cats||[]).includes(cat))&&(!ws.length||ws.every(w=>norm(b.title+' '+b.author+' '+(b.series||'')).includes(w))));
 if(s&&f.some(b=>norm(b.series)===s))f.sort((a,b)=>((norm(a.series)===s?0:1)-(norm(b.series)===s?0:1))||((+a.part||0)-(+b.part||0)));
 let h='';
 if(!s&&cat==='all'){const top=B.filter(b=>b.featured);
  if(top.length)h+=`<h2>${t('top')}</h2><div class="row">${top.map(card).join('')}</div>`;
  h+=`<h2>${t('newest')}</h2><div class="row">${B.slice(0,8).map(card).join('')}</div>${ad('feed')}`}
 h+=`<h2>${esc(cat==='all'?t('library'):catName(cat))} <small>${f.length} ${t('books')}</small></h2>`;
 if(!f.length)h+=`<p class="empty">${t('none')}<br><br><a class="btn" href="#contact">${t('suggest')}</a></p>`;
 else{h+=`<div class="grid">${f.slice(0,shown).map(card).join('')}</div>`;
  if(f.length>shown)h+=`<div class="morewrap"><button class="btn main" id="more">${t('more')} <small>(${t('left')} ${f.length-shown})</small></button></div>`}
 $('#list').innerHTML=h;const m=$('#more');if(m)m.onclick=()=>{shown+=PAGE;list()}}
function catsPage(){const n={};B.forEach(b=>(b.cats||[]).forEach(c=>n[c]=(n[c]||0)+1));
 return `<section class="page"><h1>${t('allCats')}</h1>`+Object.keys(GR).map(g=>{const L=CATS.filter(c=>c.g===g&&n[c.id]);return L.length?`<div class="cg"><h3>${GR[g][lang==='ar'?0:1]}</h3><div class="chips">${L.map(c=>`<a class="chip" href="#c-${c.id}">${esc(c[lang])}<small>${n[c.id]}</small></a>`).join('')}</div></div>`:''}).join('')+`<a class="back" href="#home">${t('back')}</a></section>`}
function book(id){const b=B.find(x=>x.id===id);
 if(!b)return `<p class="empty">${t('notfound')}</p><a class="back" href="#home">${t('back')}</a>`;
 document.title=b.title+' | '+C.siteName[lang];const L=b.links||{},ar=lang==='ar';
 const ser=b.series?B.filter(x=>x.series===b.series).sort((x,y)=>(+x.part||0)-(+y.part||0)):[],i=ser.findIndex(x=>x.id===b.id),pv=ser[i-1],nx=ser[i+1];
 const dl=(L.telegram?`<a class="btn main" href="${esc(L.telegram)}" target="_blank" rel="noopener">${I.tg} ${t('dlT')}</a>`:'')+(L.mediafire?`<a class="btn" href="${esc(L.mediafire)}" target="_blank" rel="noopener">${t('dlM')}</a>`:'')+(L.extra?`<a class="btn" href="${esc(L.extra)}" target="_blank" rel="noopener">${t('dlX')}</a>`:'');
 const rel=B.filter(x=>x.id!==b.id).map(x=>({x,s:(x.author===b.author?2:0)+(x.cats||[]).filter(c=>(b.cats||[]).includes(c)).length+(b.series&&x.series===b.series?3:0)})).filter(o=>o.s>0).sort((p,r)=>r.s-p.s).slice(0,8).map(o=>o.x);
 return `<article class="book">${cover(b)}<div><h1>${esc(b.title)}</h1><a class="by" href="#a-${encodeURIComponent(b.author)}">${t('by')} ${esc(b.author)}</a>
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
  if(h==='home'){cat='all';q=''}else if(h.startsWith('c-')){cat=h.slice(2);q=''}else if(h.startsWith('s-')||h.startsWith('a-')){cat='all';q=h.slice(2)}}
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 $('#bn').textContent=C.siteName[lang];$('#langBtn').textContent=lang==='ar'?'EN':'ع';$('#tgBtn').href=C.channel;
 $('#themeBtn').innerHTML=document.documentElement.dataset.theme==='light'?I.moon:I.sun;
 $('#fnav').innerHTML=['about','contact','privacy','terms','dmca'].map(k=>`<a href="#${k}">${t(k)}</a>`).join('')+`<a href="${esc(C.channel)}" target="_blank" rel="noopener">${t('channel')}</a>`;
 $('#copy').textContent=`© ${new Date().getFullYear()} ${C.siteName[lang]}. ${t('rights')}.`;
 document.title=C.siteName.ar+' | '+C.siteName.en;const app=$('#app');
 if(h.startsWith('b-')){app.innerHTML=book(h.slice(2));const s=$('#shareBtn');if(s)s.onclick=async()=>{const b=B.find(x=>x.id===h.slice(2)),d={title:b.title,text:b.title+' — '+C.siteName[lang],url:location.href};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.url);toast(t('copied'))}}catch(e){}}}
 else if(h==='cats')app.innerHTML=catsPage();
 else if(P[h])app.innerHTML=page(h);
 else{app.innerHTML=home();list();
  $('#q').oninput=e=>{q=e.target.value;shown=PAGE;list()};
  $('#chips').onclick=e=>{const c=e.target.closest('[data-c]');if(!c)return;cat=c.dataset.c;shown=PAGE;q=$('#q').value;$('#chips').innerHTML=chipsHtml();list()}}
 if(reset)scrollTo(0,0)}
$('#langBtn').onclick=()=>{lang=lang==='ar'?'en':'ar';try{localStorage.setItem('lang',lang)}catch(e){}render()};
$('#themeBtn').onclick=()=>{const n=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}$('#themeBtn').innerHTML=n==='light'?I.moon:I.sun};
$('#top').onclick=()=>scrollTo({top:0,behavior:'smooth'});
addEventListener('scroll',()=>$('#top').classList.toggle('show',scrollY>500),{passive:true});
addEventListener('hashchange',()=>render(true));render(true);
})();
