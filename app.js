(function(){
const C=window.CONFIG,P=window.PAGES||{};
const B=(window.BOOKS||[]).filter(b=>!b.hidden);
const stamp=b=>b.added||Date.parse(b.date)||0;
const PAGE=24;
const lang='ar';let cat='all',seg='all',q='',shown=PAGE,last='';
const GR=window.CATS_GR||{other:['أخرى']};
const CATS=C.catsFull?[]:(window.CATS_DEF||[]).map(c=>({...c}));
(C.categories||[]).forEach(c=>{const i=CATS.findIndex(x=>x.id===c.id);if(i<0)CATS.push({g:'other',...c});else Object.assign(CATS[i],c)});
const T={
ar:{search:'ابحث باسم الكتاب أو الكاتب أو السلسلة…',all:'الكل',newest:'وصل حديثا',top:'الأكثر تحميلا',library:'المكتبة',books:'كتاب',none:'ما لقيناش كتاب بهذا الاسم. جرب كلمة أخرى أو اقترح علينا الكتاب.',suggest:'اقترح كتابا',by:'بقلم',pages:'صفحة',dlT:'تحميل من تيليغرام',dlM:'تحميل مباشر',dlX:'رابط تحميل بديل',soon:'رابط التحميل يوصل قريبا.',back:'رجوع للمكتبة',notfound:'هذا الكتاب ماكانش، ربما تنحى.',about:'من نحن',contact:'تواصل معنا',privacy:'سياسة الخصوصية',terms:'شروط الاستخدام',dmca:'حقوق النشر والإبلاغ',channel:'قناة التيليغرام',rights:'جميع الحقوق محفوظة',report:'إذا كنت صاحب حقوق أحد هذه الكتب، راسلنا ونحذفه.',emailUs:'راسلنا بالإيميل',tgUs:'راسلنا على تيليغرام',part:'الجزء',inSeries:'سلسلة',prev:'الجزء السابق',next:'الجزء التالي',more:'عرض المزيد',left:'باقي',share:'مشاركة',copied:'تم نسخ الرابط',related:'كتب مشابهة',allCats:'كل التصنيفات',series:'السلاسل',extras:'أجزاء خاصة وكتب بلا رقم',allSer:'كل السلاسل',isnew:'جديد'}};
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
const seriesPage=()=>`<section class="page"><h1>${t('allSer')}</h1><div class="sgrid">${seriesList().map(scard2).join('')}</div><a class="back" href="#home">${t('back')}</a></section>`;
const ad=(k,c='')=>`<div class="ad${c}">${window.adHtml?window.adHtml(k):''}</div>`;
const isNov=b=>(b.cats||[]).some(c=>{const x=CATS.find(y=>y.id===c);return x&&x.g==='nov'});
const isOth=b=>(b.cats||[]).some(c=>{const x=CATS.find(y=>y.id===c);return !x||x.g!=='nov'});
const SEGS=[['all','الكل','كل المكتبة'],['nov','روايات','قصص وحكايات'],['oth','كتب','علم ودين وثقافة']];
const segHtml=()=>'<i class="th"></i>'+SEGS.map(([k,l,d])=>`<button class="segb${seg===k&&cat==='all'?' on':''}" data-s="${k}">${l}<small>${d}</small></button>`).join('');
function segMove(){const g=$('#seg');if(!g)return;const th=g.querySelector('.th'),b=g.querySelector('.on');if(!b){th.style.opacity=0;return}th.style.opacity=1;th.style.left=b.offsetLeft+'px';th.style.width=b.offsetWidth+'px'}
function home(){return `<section class="hero"><img class="logo" src="logo.png" alt="${esc(C.siteName[lang])}"><p>${esc(C.tagline[lang])}</p><div class="search"><input id="q" type="search" placeholder="${t('search')}" value="${esc(q)}" aria-label="${t('search')}"></div></section>${ad('top')}<div class="seg" id="seg">${segHtml()}</div><div id="list"></div>`}
const pick=L=>L[Math.floor(Math.random()*L.length)];
const SEL={A:{},C:{}};
const pool=sg=>sg==='nov'?B.filter(isNov):B.filter(isOth);
function authorsOf(sg){const m={};pool(sg).forEach(b=>{m[b.author]=(m[b.author]||0)+1});let L=Object.keys(m).filter(k=>m[k]>=2);if(!L.length)L=Object.keys(m);return L.sort((x,y)=>m[y]-m[x]).map(k=>[k,m[k]])}
function catsOf(sg){const m={},P=pool(sg);P.forEach(b=>(b.cats||[]).forEach(c=>{const x=CATS.find(y=>y.id===c);if(x&&((sg==='nov')===(x.g==='nov')))m[c]=(m[c]||0)+1}));return Object.keys(m).sort((x,y)=>m[y]-m[x]).map(k=>[k,m[k]])}
function selVal(k,sg){const L=k==='A'?authorsOf(sg):catsOf(sg);if(!L.length)return null;const cur=SEL[k][sg];if(cur&&L.some(o=>o[0]===cur))return cur;const g=L.filter(o=>o[1]>=3);return SEL[k][sg]=pick(g.length?g:L)[0]}
function shelfBooks(k,sg){const v=selVal(k,sg);return pool(sg).filter(b=>k==='A'?b.author===v:(b.cats||[]).includes(v)).sort((x,y)=>stamp(y)-stamp(x)).slice(0,20)}
function pickShelf(k,sg){const L=k==='A'?authorsOf(sg):catsOf(sg);if(!L.length)return '';const v=selVal(k,sg);
 return `<div class="shh"><h2>${k==='A'?'حسب الكاتب':'حسب التصنيف'}</h2><select class="sel" data-k="${k}" aria-label="${k==='A'?'اختر كاتبا':'اختر تصنيفا'}">${L.map(([id,n])=>`<option value="${esc(id)}"${id===v?' selected':''}>${esc(k==='A'?id:catName(id))} (${n})</option>`).join('')}</select></div><div class="row" id="row${k}">${shelfBooks(k,sg).map(card).join('')}</div>`}
const scard2=s=>`<a class="scard2" href="#s-${encodeURIComponent(s.name)}"><div class="stk"><i></i><i></i>${cover({...s.rep,title:s.name},1)}</div><div class="si"><em>سلسلة</em><h3>${esc(s.name)}</h3><p>${esc(s.rep.author)}</p><b>${scount(s.n)}</b></div></a>`;
function list(){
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
 document.title=b.title+' | '+C.siteName[lang];const L=b.links||{},ar=lang==='ar';
 const ser=b.series?B.filter(x=>x.series===b.series).sort((x,y)=>sk(x)-sk(y)):[],i=ser.findIndex(x=>x.id===b.id),pv=ser[i-1],nx=ser[i+1];
 const mk=(u,l,ic,m)=>u?`<a class="btn${m?' main':''}" href="${esc(u)}" target="_blank" rel="noopener">${ic?ic+' ':''}${l}</a>`:'',fm=L.mediafire?'m':L.telegram?'t':'x';
 const dl=mk(L.mediafire,t('dlM'),'',fm==='m')+mk(L.telegram,t('dlT'),I.tg,fm==='t')+mk(L.extra,t('dlX'),'',fm==='x');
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
  if(h==='home'){cat='all';seg='all';q=''}else if(h.startsWith('c-')){cat=h.slice(2);seg='all';q=''}else if(h.startsWith('a-')){cat='all';seg='all';q=h.slice(2)}}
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
  $('#list').onchange=e=>{const el=e.target.closest('.sel');if(!el)return;const k=el.dataset.k;SEL[k][seg]=el.value;const r=$('#row'+k);if(r){r.innerHTML=shelfBooks(k,seg).map(card).join('');r.scrollLeft=0}};
  {const g=$('#seg'),th=g.querySelector('.th');th.style.transition='none';segMove();requestAnimationFrame(()=>requestAnimationFrame(()=>th.style.transition=''));if(document.fonts&&document.fonts.ready)document.fonts.ready.then(segMove);
  g.onclick=e=>{const c=e.target.closest('[data-s]');if(!c)return;seg=c.dataset.s;cat='all';shown=PAGE;q=$('#q').value;g.querySelectorAll('.segb').forEach(x=>x.classList.toggle('on',x===c));segMove();list()}}}
 if(reset)scrollTo(0,0)}
$('#themeBtn').onclick=()=>{const n=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}$('#themeBtn').innerHTML=n==='light'?I.moon:I.sun};
$('#top').onclick=()=>scrollTo({top:0,behavior:'smooth'});
addEventListener('scroll',()=>$('#top').classList.toggle('show',scrollY>500),{passive:true});
addEventListener('hashchange',()=>render(true));render(true);
addEventListener('resize',()=>{try{segMove()}catch(e){}});
})();
