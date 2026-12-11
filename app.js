(function(){
const C=window.CONFIG,B=(window.BOOKS||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''));
let lang='ar',cat='all',q='';
try{lang=localStorage.getItem('lang')||'ar'}catch(e){}
const T={
ar:{search:'ابحث باسم الكتاب أو الكاتب…',all:'الكل',newest:'وصل حديثا',top:'الأكثر تحميلا',library:'المكتبة',books:'كتاب',none:'ما لقيناش كتاب بهذا الاسم. جرب كلمة أخرى أو اقترح علينا الكتاب.',suggest:'اقترح كتابا',by:'بقلم',pages:'صفحة',dlT:'تحميل من تيليغرام',dlM:'تحميل من ميديا فاير',soon:'رابط التحميل يوصل قريبا.',back:'رجوع للمكتبة',notfound:'هذا الكتاب ماكانش، ربما تنحى.',about:'من نحن',contact:'تواصل معنا',privacy:'سياسة الخصوصية',terms:'شروط الاستخدام',dmca:'حقوق النشر والإبلاغ',channel:'قناة التيليغرام',rights:'جميع الحقوق محفوظة',report:'إذا كنت صاحب حقوق أحد هذه الكتب، راسلنا ونحذفه.',emailUs:'راسلنا بالإيميل',tgUs:'راسلنا على تيليغرام'},
en:{search:'Search by title or author…',all:'All',newest:'New arrivals',top:'Most downloaded',library:'Library',books:'books',none:'No book matches that. Try another word or suggest the book to us.',suggest:'Suggest a book',by:'by',pages:'pages',dlT:'Download from Telegram',dlM:'Download from MediaFire',soon:'Download link coming soon.',back:'Back to library',notfound:'This book is not available. It may have been removed.',about:'About',contact:'Contact',privacy:'Privacy policy',terms:'Terms of use',dmca:'Copyright & reports',channel:'Telegram channel',rights:'All rights reserved',report:'If you own the rights to one of these books, contact us and we will remove it.',emailUs:'Email us',tgUs:'Message us on Telegram'}};
const t=k=>T[lang][k],$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const catName=id=>{const c=C.categories.find(x=>x.id===id);return c?c[lang]:id};
const tgUser='https://t.me/'+String(C.telegramUser).replace('@','');
function hue(s){let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))%360;const safe=[20,35,45,170,190,205,215,0,150];return safe[h%safe.length]}
function cover(b){if(b.cover)return `<div class="cover"><img src="${esc(b.cover)}" alt="${esc(b.title)}" loading="lazy"></div>`;
 const h=hue(b.id);return `<div class="cover"><div class="gen" style="background:linear-gradient(160deg,hsl(${h} 45% 30%),hsl(${h} 50% 12%))"><i>${esc(catName((b.cats||[])[0]))}</i><b>${esc(b.title)}</b><i>${esc(b.author)}</i></div></div>`}
const card=b=>`<a class="card" href="#b-${esc(b.id)}">${cover(b)}<h3>${esc(b.title)}</h3><p>${esc(b.author)}</p><span class="tag">${esc(catName((b.cats||[])[0]))}</span></a>`;
const ad=k=>`<div class="ad">${C.ads&&C.ads[k]||''}</div>`;
function home(){
 const used=C.categories.filter(c=>B.some(b=>(b.cats||[]).includes(c.id)));
 return `<section class="hero"><img class="logo" src="logo.png" alt="${esc(C.siteName[lang])}"><p>${esc(C.tagline[lang])}</p>
 <div class="search"><input id="q" type="search" placeholder="${t('search')}" value="${esc(q)}" aria-label="${t('search')}"></div></section>
 ${ad('top')}<div class="chips" id="chips">${[{id:'all',[lang]:t('all')},...used].map(c=>`<button class="chip${cat===c.id?' on':''}" data-c="${c.id}">${esc(c[lang])}</button>`).join('')}</div>
 <div id="list"></div>`}
function list(){
 const s=q.trim().toLowerCase(),f=B.filter(b=>(cat==='all'||(b.cats||[]).includes(cat))&&(!s||(b.title+' '+b.author).toLowerCase().includes(s)));
 let h='';
 if(!s&&cat==='all'){const top=B.filter(b=>b.featured);
  if(top.length)h+=`<h2>${t('top')}</h2><div class="row">${top.map(card).join('')}</div>`;
  h+=`<h2>${t('newest')}</h2><div class="row">${B.slice(0,8).map(card).join('')}</div>${ad('feed')}`}
 h+=`<h2>${t('library')} <small>${f.length} ${t('books')}</small></h2>`;
 h+=f.length?`<div class="grid">${f.map(card).join('')}</div>`:`<p class="empty">${t('none')}<br><br><a class="btn" href="#contact">${t('suggest')}</a></p>`;
 $('#list').innerHTML=h}
function book(id){const b=B.find(x=>x.id===id);if(!b)return `<p class="empty">${t('notfound')}</p><a class="back" href="#home">${t('back')}</a>`;
 document.title=b.title+' | '+C.siteName[lang];const L=b.links||{};
 const dl=(L.telegram?`<a class="btn main" href="${esc(L.telegram)}" target="_blank" rel="noopener">✈️ ${t('dlT')}</a>`:'')+(L.mediafire?`<a class="btn" href="${esc(L.mediafire)}" target="_blank" rel="noopener">⬇️ ${t('dlM')}</a>`:'');
 return `<article class="book">${cover(b)}<div><h1>${esc(b.title)}</h1><div class="by">${t('by')} ${esc(b.author)}</div>
 <div class="meta">${(b.cats||[]).map(c=>`<a class="tag" href="#c-${c}">${esc(catName(c))}</a>`).join(' ')}${b.pages?` &nbsp; ${esc(b.pages)} ${t('pages')}`:''}</div>
 <p class="desc">${esc(b.desc)}</p>${ad('book')}<div class="dl">${dl||`<p class="meta">${t('soon')}</p>`}</div>
 <p class="meta">${t('report')} <a href="#dmca">${t('dmca')}</a></p><a class="back" href="#home">${t('back')}</a></div></article>`}
const contactBtns=()=>`<div class="dl"><a class="btn main" href="mailto:${esc(C.email)}">✉️ ${t('emailUs')}</a><a class="btn" href="${tgUser}" target="_blank" rel="noopener">✈️ ${t('tgUs')}</a><a class="btn" href="${esc(C.channel)}" target="_blank" rel="noopener">📢 ${t('channel')}</a></div>`;
const PAGES={
 about:{ar:`<p>«${C.siteName.ar}» مكتبة رقمية تجمع الكتب والروايات بصيغة PDF في مكان واحد، مرتبة حسب التصنيف، مع لمحة عن كل كتاب وروابط تحميل مباشرة. نحن امتداد لقناتنا على تيليغرام.</p>`,en:`<p>${C.siteName.en} is a digital library that gathers PDF books and novels in one place, sorted by category, with a short summary and direct download links for each. We grew out of our Telegram channel.</p>`},
 contact:{ar:`<p>لاقتراح كتاب، الإبلاغ عن رابط لا يعمل، أو أي سؤال، تواصل معنا:</p>`,en:`<p>To suggest a book, report a broken link, or ask anything, reach us here:</p>`},
 privacy:{ar:`<p>لا نطلب منك إنشاء حساب ولا نجمع معلوماتك الشخصية. يحفظ الموقع في متصفحك فقط اختيارك للغة والوضع الليلي.</p><p>قد يعرض الموقع إعلانات من شركاء خارجيين يستعملون ملفات تعريف الارتباط (Cookies) لعرض إعلانات مناسبة، ويمكنك تعطيلها من إعدادات متصفحك.</p><p>روابط التحميل تقودك إلى مواقع خارجية (تيليغرام، ميديا فاير) ولكل منها سياسة خصوصيته.</p>`,en:`<p>We don't ask you to create an account and we don't collect personal information. The site only stores your language and theme choice in your browser.</p><p>The site may show ads from third-party partners who use cookies to show relevant ads; you can disable cookies in your browser settings.</p><p>Download links lead to external sites (Telegram, MediaFire), each with its own privacy policy.</p>`},
 terms:{ar:`<p>المحتوى مقدم للقراءة والاستعمال الشخصي فقط. يمنع إعادة بيع الكتب أو استعمالها تجاريا.</p><p>الملفات مستضافة على خدمات خارجية، ولا نتحمل مسؤولية توفرها الدائم. باستعمالك الموقع فأنت توافق على هذه الشروط.</p>`,en:`<p>Content is provided for personal reading only. Reselling books or using them commercially is not allowed.</p><p>Files are hosted on external services and we can't guarantee they stay available. By using the site you agree to these terms.</p>`},
 dmca:{ar:`<p>نحترم حقوق المؤلفين ودور النشر. إذا كنت صاحب حقوق كتاب منشور هنا ولا تريد نشره، راسلنا مع اسم الكتاب ورابط صفحته وما يثبت ملكيتك، وسنحذفه خلال 48 ساعة.</p>`,en:`<p>We respect the rights of authors and publishers. If you own the rights to a book listed here and don't want it shared, send us the book's title, its page link and proof of ownership, and we will remove it within 48 hours.</p>`}};
function page(k){return `<section class="page"><h1>${t(k)}</h1>${PAGES[k][lang]}${['contact','dmca'].includes(k)?contactBtns():''}<a class="back" href="#home">${t('back')}</a></section>`}
function render(){
 const h=decodeURIComponent(location.hash.slice(1))||'home';document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 $('#bn').textContent=C.siteName[lang];$('#langBtn').textContent=lang==='ar'?'EN':'ع';$('#tgBtn').href=C.channel;
 $('#fnav').innerHTML=['about','contact','privacy','terms','dmca'].map(k=>`<a href="#${k}">${t(k)}</a>`).join('')+`<a href="${esc(C.channel)}" target="_blank" rel="noopener">${t('channel')}</a>`;
 $('#copy').textContent=`© ${new Date().getFullYear()} ${C.siteName[lang]}. ${t('rights')}.`;
 document.title=C.siteName.ar+' | '+C.siteName.en;const app=$('#app');
 if(h.startsWith('b-'))app.innerHTML=book(h.slice(2));
 else if(PAGES[h])app.innerHTML=page(h);
 else{if(h.startsWith('c-'))cat=h.slice(2);app.innerHTML=home();list();
  $('#q').oninput=e=>{q=e.target.value;list()};
  $('#chips').onclick=e=>{const c=e.target.dataset.c;if(!c)return;cat=c;document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.dataset.c===c));list()}}
 if(!h.startsWith('c-'))scrollTo(0,0)}
$('#langBtn').onclick=()=>{lang=lang==='ar'?'en':'ar';try{localStorage.setItem('lang',lang)}catch(e){}render()};
const setIcon=()=>$('#themeBtn').textContent=document.documentElement.dataset.theme==='light'?'🌙':'☀️';
$('#themeBtn').onclick=()=>{const n=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}setIcon()};
addEventListener('hashchange',render);setIcon();render();
})();
