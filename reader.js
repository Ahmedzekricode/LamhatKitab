import * as pdfjs from './pdfjs.js';
pdfjs.GlobalWorkerOptions.workerSrc=new URL('./pdfjs-worker.js',import.meta.url).href;
const $=s=>document.querySelector(s);
const toast=m=>window.LK&&LK.toast(m);
const DB='lk-reader',ST='docs',KEEP_DAYS=30,DAY=864e5;
/* ---------- storage (IndexedDB, falls back to memory) ---------- */
const mem=new Map();let dbp=null;
const db=()=>dbp||(dbp=new Promise(res=>{try{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST,{keyPath:'key'});r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}}));
async function dget(k){const d=await db();if(!d)return mem.get(k);return new Promise(r=>{try{const q=d.transaction(ST).objectStore(ST).get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}})}
async function dput(v){const d=await db();if(!d){mem.set(v.key,v);return}return new Promise(r=>{try{const t=d.transaction(ST,'readwrite');t.objectStore(ST).put(v);t.oncomplete=()=>r();t.onerror=()=>r()}catch(e){r()}})}
async function purge(){const d=await db();if(!d)return;const cut=Date.now()-KEEP_DAYS*DAY;try{const t=d.transaction(ST,'readwrite'),s=t.objectStore(ST);s.openCursor().onsuccess=e=>{const c=e.target.result;if(!c)return;if((c.value.ts||0)<cut)c.delete();c.continue()}}catch(e){}}
/* ---------- state ---------- */
const sc=$('#pages'),inner=$('#inner');
let doc=null,rec=null,pages=[],zoom=1,mode='read',color='#111111',hl=false,hist=[],N=0,cur=1,baseAsp=1.414,io=null,saveT=0,open=false;
const MINZ=.5,MAXZ=4;
/* ---------- helpers ---------- */
function showEmpty(){open=false;$('#rempty').style.display='';$('#rview').style.display='none'}
function showView(){open=true;$('#rempty').style.display='none';$('#rview').style.display='flex'}
function lastInfo(){let l=null;try{l=JSON.parse(localStorage.getItem('lk_last')||'null')}catch(e){}const b=$('#lastBox');if(l&&l.name){b.hidden=false;b.textContent='آخر كتاب: '+l.name+' (صفحة '+l.page+'). اختره من جديد ليكمل من مكانك.'}else b.hidden=true}
function saveSoon(){clearTimeout(saveT);saveT=setTimeout(saveNow,500)}
function saveNow(){clearTimeout(saveT);if(!rec)return;rec.ts=Date.now();rec.page=cur;dput(rec);try{localStorage.setItem('lk_last',JSON.stringify({name:rec.name,page:cur}))}catch(e){}}
/* ---------- open / close ---------- */
async function openFile(f){
 showView();$('#load').style.display='flex';$('#rname').textContent=f.name;
 try{
  const buf=new Uint8Array(await f.arrayBuffer());
  const task=pdfjs.getDocument({data:buf});
  task.onPassword=(cb,reason)=>{const p=prompt(reason===2?'كلمة المرور غير صحيحة، حاول مرة أخرى':'هذا الكتاب محمي بكلمة مرور. اكتبها:');if(p==null){task.destroy();return}cb(p)};
  doc=await task.promise;
 }catch(e){$('#load').style.display='none';showEmpty();alert('تعذر فتح الملف. تأكد أنه ملف PDF سليم.');return}
 N=doc.numPages;const key=f.name+'|'+f.size;
 rec=await dget(key)||{key,name:f.name,page:1,ts:Date.now(),strokes:{}};rec.ts=Date.now();rec.strokes=rec.strokes||{};
 try{const p1=await doc.getPage(1);const v=p1.getViewport({scale:1});baseAsp=v.height/v.width}catch(e){}
 hist=[];undoBtn();setMode('read');zoom=1;build();
 $('#load').style.display='none';
 const pg=Math.min(Math.max(1,rec.page||1),N);
 if(pg>1){scrollToPage(pg);toast('كملنا من الصفحة '+pg)}
 cur=pg;updInd();saveNow();purge();
}
function closeBook(){
 saveNow();if(io){io.disconnect();io=null}
 pages.forEach(p=>release(p));pages=[];inner.innerHTML='';
 if(doc){try{doc.destroy()}catch(e){}doc=null}rec=null;
 showEmpty();lastInfo();
}
/* ---------- layout & render ---------- */
function pageW(){return Math.max(160,(sc.clientWidth-20)*zoom)}
function build(){
 inner.innerHTML='';pages=[];if(io)io.disconnect();
 io=new IntersectionObserver(es=>es.forEach(e=>{const p=pages[+e.target.dataset.i-1];if(!p)return;e.isIntersecting?render(p):release(p)}),{root:sc,rootMargin:'1400px 0px 1400px 0px'});
 const w=pageW();
 for(let i=1;i<=N;i++){const el=document.createElement('div');el.className='pg';el.dataset.i=i;const p={i,el,asp:baseAsp,state:0,tok:0};el.style.width=w+'px';el.style.height=(w*p.asp)+'px';inner.appendChild(el);pages.push(p);io.observe(el)}
}
function layout(){
 const w=pageW();pages.forEach(p=>{p.el.style.width=w+'px';p.el.style.height=(w*p.asp)+'px';release(p)});
 pages.forEach(p=>{io.unobserve(p.el);io.observe(p.el)});
}
function release(p){
 p.tok++;if(p.task){try{p.task.cancel()}catch(e){}p.task=null}
 if(p.cv){p.cv.width=0;p.cv.remove();p.cv=null}
 if(p.ov){p.ov.width=0;p.ov.remove();p.ov=null}
 p.state=0;
}
async function render(p){
 if(p.state||!doc)return;p.state=1;const tok=++p.tok;
 try{
  const pg=await doc.getPage(p.i);if(tok!==p.tok)return;
  const v0=pg.getViewport({scale:1});const asp=v0.height/v0.width;
  if(Math.abs(asp-p.asp)>.01){p.asp=asp;p.el.style.height=(p.el.clientWidth*asp)+'px'}
  const w=p.el.clientWidth;let dpr=Math.min(window.devicePixelRatio||1,2.5);
  while(w*dpr*w*dpr*asp>14e6&&dpr>1)dpr-=.25;
  const v=pg.getViewport({scale:w*dpr/v0.width});
  const cv=document.createElement('canvas');cv.width=Math.ceil(v.width);cv.height=Math.ceil(v.height);
  p.el.prepend(cv);p.cv=cv;
  p.task=pg.render({canvasContext:cv.getContext('2d'),viewport:v});
  await p.task.promise;if(tok!==p.tok)return;p.task=null;
  const ov=document.createElement('canvas');ov.className='ov';ov.width=cv.width;ov.height=cv.height;
  p.el.appendChild(ov);p.ov=ov;attach(p);redraw(p);p.state=2;
 }catch(e){if(tok===p.tok&&!(e&&e.name==='RenderingCancelledException'))p.state=0}
}
/* ---------- scrolling / indicator ---------- */
function updInd(){$('#pgi').textContent=cur+' / '+N}
function pageAtCenter(){
 const y=sc.scrollTop+sc.clientHeight*.35;let lo=0,hi=pages.length-1;
 while(lo<hi){const m=(lo+hi+1)>>1;if(pages[m].el.offsetTop<=y)lo=m;else hi=m-1}return lo+1;
}
function scrollToPage(n){const p=pages[n-1];if(p)sc.scrollTop=p.el.offsetTop-8}
let raf=0;sc.addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(!pages.length)return;const c=pageAtCenter();if(c!==cur){cur=c;updInd();saveSoon()}})},{passive:true});
$('#pgi').onclick=()=>{if(!doc)return;const v=prompt('اذهب إلى الصفحة (1 - '+N+')',cur);const n=parseInt(v,10);if(n>=1&&n<=N){scrollToPage(n)}};
/* ---------- zoom ---------- */
function setZoom(z,keep){
 z=Math.min(MAXZ,Math.max(MINZ,z));if(Math.abs(z-zoom)<.001)return;
 const a=keep||{fx:.5,fy:.5};
 const cx=(sc.scrollLeft+sc.clientWidth*a.fx)/inner.scrollWidth,cy=(sc.scrollTop+sc.clientHeight*a.fy)/inner.scrollHeight;
 zoom=z;layout();
 sc.scrollLeft=cx*inner.scrollWidth-sc.clientWidth*a.fx;sc.scrollTop=cy*inner.scrollHeight-sc.clientHeight*a.fy;
}
$('#zIn').onclick=()=>setZoom(zoom*1.25);$('#zOut').onclick=()=>setZoom(zoom/1.25);
// pinch (read mode)
{let d0=0,z0=1,mid=null,k=1;
 const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 sc.addEventListener('touchstart',e=>{if(mode!=='read'||e.touches.length!==2)return;d0=dist(e.touches);z0=zoom;k=1;const r=sc.getBoundingClientRect();mid={x:(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,y:(e.touches[0].clientY+e.touches[1].clientY)/2-r.top}},{passive:true});
 sc.addEventListener('touchmove',e=>{if(!d0||e.touches.length!==2)return;e.preventDefault();k=Math.min(MAXZ/z0,Math.max(MINZ/z0,dist(e.touches)/d0));inner.style.transformOrigin=(sc.scrollLeft+mid.x)+'px '+(sc.scrollTop+mid.y)+'px';inner.style.transform='scale('+k+')'},{passive:false});
 const end=()=>{if(!d0)return;const kk=k;d0=0;inner.style.transform='';inner.style.transformOrigin='';
  if(Math.abs(kk-1)>.02){const sl=sc.scrollLeft,st=sc.scrollTop,m=mid;setZoom(z0*kk,{fx:m.x/sc.clientWidth,fy:m.y/sc.clientHeight})}};
 sc.addEventListener('touchend',e=>{if(e.touches.length<2)end()});sc.addEventListener('touchcancel',end);
}
let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(open&&sc.clientWidth>0)layout()},250)});
/* ---------- drawing ---------- */
const PEN_W=.003,HL_W=.017,ER_R=.03;
function strokesOf(i){return rec.strokes[i]||(rec.strokes[i]=[])}
function drawStroke(ctx,s,W,H){
 const a=s.p;if(!a||a.length<2)return;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=s.c;ctx.fillStyle=s.c;ctx.globalAlpha=s.h?.38:1;ctx.lineWidth=Math.max(1.2,s.w*W);
 if(a.length===2){ctx.beginPath();ctx.arc(a[0]*W,a[1]*H,ctx.lineWidth/2,0,6.2832);ctx.fill();ctx.restore();return}
 ctx.beginPath();ctx.moveTo(a[0]*W,a[1]*H);
 for(let i=2;i<a.length-2;i+=2){const mx=(a[i]+a[i+2])/2*W,my=(a[i+1]+a[i+3])/2*H;ctx.quadraticCurveTo(a[i]*W,a[i+1]*H,mx,my)}
 ctx.lineTo(a[a.length-2]*W,a[a.length-1]*H);ctx.stroke();ctx.restore();
}
function redraw(p,extra){
 if(!p.ov||!rec)return;const ctx=p.ov.getContext('2d'),W=p.ov.width,H=p.ov.height;ctx.clearRect(0,0,W,H);
 (rec.strokes[p.i]||[]).forEach(s=>drawStroke(ctx,s,W,H));if(extra)drawStroke(ctx,extra,W,H);
}
function attach(p){
 const ov=p.ov;let st=null,removed=null;
 const pt=e=>{const r=ov.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
 const erase=(x,y)=>{const L=strokesOf(p.i),asp=p.asp;let hit=false;
  for(let k=L.length-1;k>=0;k--){const a=L[k].p;let near=false;for(let i=0;i<a.length;i+=2){if(Math.hypot(a[i]-x,(a[i+1]-y)*asp)<ER_R+(L[k].h?.01:0)){near=true;break}}
   if(near){removed.push({s:L[k]});L.splice(k,1);hit=true}}
  if(hit)redraw(p)};
 ov.addEventListener('pointerdown',e=>{
  if(mode==='read')return;e.preventDefault();ov.setPointerCapture(e.pointerId);const [x,y]=pt(e);
  if(mode==='eraser'){removed=[];erase(x,y);return}
  st={c:color,h:hl?1:0,w:hl?HL_W:PEN_W,p:[x,y]};redraw(p,st);
 });
 ov.addEventListener('pointermove',e=>{
  if(mode==='read')return;
  if(mode==='eraser'){if(removed){const [x,y]=pt(e);erase(x,y)}return}
  if(!st)return;const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  (evs.length?evs:[e]).forEach(ev=>{const [x,y]=pt(ev);const a=st.p;if(Math.hypot((x-a[a.length-2]),(y-a[a.length-1])*p.asp)>.0015)a.push(+x.toFixed(4),+y.toFixed(4))});
  redraw(p,st);
 });
 const up=()=>{
  if(mode==='eraser'){if(removed&&removed.length){hist.push({t:'d',i:p.i,list:removed});undoBtn();saveSoon()}removed=null;return}
  if(!st)return;const s=st;st=null;
  if(s.p.length===2)s.p.push(s.p[0],s.p[1]);
  strokesOf(p.i).push(s);hist.push({t:'a',i:p.i,s});undoBtn();redraw(p);saveSoon();
 };
 ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);
}
function undoBtn(){$('#tUn').disabled=!hist.length}
$('#tUn').onclick=()=>{
 const h=hist.pop();if(!h)return;
 if(h.t==='a'){const L=strokesOf(h.i),k=L.indexOf(h.s);if(k>=0)L.splice(k,1)}
 else h.list.forEach(o=>strokesOf(h.i).push(o.s));
 const p=pages[h.i-1];if(p)redraw(p);undoBtn();saveSoon();
};
function setMode(m){
 mode=m;sc.classList.toggle('draw',m!=='read');
 $('#tPen').classList.toggle('on',m==='pen');$('#tEr').classList.toggle('on',m==='eraser');
}
let hinted=false;
function toggle(m){const n=mode===m?'read':m;setMode(n);if(n!=='read'&&!hinted){hinted=true;toast('وضع الرسم: الإصبع يرسم. اضغط الأيقونة مرة أخرى للتمرير والقراءة.')}}
$('#tPen').onclick=()=>toggle('pen');$('#tEr').onclick=()=>toggle('eraser');
document.querySelectorAll('#dock .col').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('#dock .col').forEach(x=>x.classList.toggle('on',x===b));
 color=b.dataset.c;hl=!!b.dataset.h;if(mode!=='pen')toggle('pen');
});
/* ---------- wiring ---------- */
$('#openBtn').onclick=()=>$('#file').click();
$('#file').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)openFile(f)};
$('#rclose').onclick=closeBook;
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
addEventListener('pagehide',saveNow);
window.LK=window.LK||{};
LK.readerBack=()=>{if(open&&LK.tab&&LK.tab()==='rd'){closeBook();return true}return false};
LK._reader={openFile,get zoom(){return zoom},get rec(){return rec},get mode(){return mode}};
lastInfo();showEmpty();purge();
