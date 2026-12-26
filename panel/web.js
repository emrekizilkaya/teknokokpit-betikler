// Web paneli: ana ekrandan tam ekran açılan sürümün bağlantısı. index.html'in betiğinden önce yüklenir.
// Mac bilgileri şifreleyip gizli nota koyar (09/kanal.py); burada çözülür. Anahtar yalnız Mac'te ve bu telefonda durur, GitHub'a gitmez.
// Telefondan işlem istekleri iki ntfy sunucusu üzerinden şifreli gider gelir (09/kanal.py ile aynı kural); hesap veya anahtar istemez.
// index.html'e Claude'daki kayıtla aynı biçimde db verir: panel nottan, islem aktarmadan, ayar bu telefondan okunur.
'use strict';
(()=>{
const API='https://api.github.com',HAM='https://gist.githubusercontent.com/emrekizilkaya/',AKTARMA=['https://ntfy.envs.net','https://ntfy.adminforge.de'];
const $=s=>document.querySelector(s),al=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},yaz=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const coz64=s=>Uint8Array.from(atob(s.replace(/\s/g,'').replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),yaz64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
const onalti=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),bekle=ms=>new Promise(r=>setTimeout(r,ms));
const SURUM=(document.currentScript?.src||'').split('?')[1]||'';
const tamEkran=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;

/* ---- bağlantı: karekoddaki 64 bayt (iki notun kimliği ve anahtar) ---- */
function ayikla(m){
  const b=(String(m||'').match(/(?:^|[#&]b=)([\w-]{86})(?:$|[&\s])/)||[])[1];if(!b)return null;
  try{const d=coz64(b);return d.length===64?b:null}catch{return null}
}
let bag=null,anahtar=null,hazirla;const hazir=new Promise(r=>hazirla=r);
async function bagla(b){
  const d=coz64(b);anahtar=await crypto.subtle.importKey('raw',d.slice(32),'AES-GCM',false,['encrypt','decrypt']);
  bag={p:onalti(d.slice(0,16)),i:onalti(d.slice(16,32)),tel:yaz64(new Uint8Array([...d.slice(0,16),...d.slice(32)])).replace(/\+/g,'-').replace(/\//g,'_')};
  bag.konu='ts'+onalti(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('teknoser-aktarma:'+bag.i)))).slice(0,40);hazirla(db);
}
const muhur=ad=>new TextEncoder().encode('teknoser-panel:'+ad),akis=(b,s)=>new Response(new Blob([b]).stream().pipeThrough(s));
async function ac(ad,m){
  if(!m||m.length<40)return null;const d=coz64(m);
  const b=await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12),additionalData:muhur(ad)},anahtar,d.slice(12));
  return akis(b,new DecompressionStream('gzip')).json();
}
async function kilitle(ad,o){
  const b=await akis(new TextEncoder().encode(JSON.stringify(o)),new CompressionStream('gzip')).arrayBuffer(),iv=crypto.getRandomValues(new Uint8Array(12));
  const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:muhur(ad)},anahtar,b)),h=new Uint8Array(12+c.length);h.set(iv);h.set(c,12);return yaz64(h);
}

/* ---- gizli not ---- */
const etag={};
async function oku(id,dosyalar){ // değişmediyse undefined
  let r=await fetch(API+'/gists/'+id,{headers:{Accept:'application/vnd.github+json',...(etag[id]?{'If-None-Match':etag[id]}:{})},cache:'no-store'});
  if(r.status===304)return;
  if(r.ok){const f=(await r.json()).files||{};etag[id]=r.headers.get('etag')||'';return Object.fromEntries(Object.entries(f).map(([k,v])=>[k,v?.content||'']))}
  // GitHub saatte 60 isteğe izin verir; dolunca beş dakikaya kadar eski olabilen kopya okunur.
  if((r.status===403||r.status===429)&&dosyalar)return Object.fromEntries(await Promise.all(dosyalar.map(async d=>{r=await fetch(HAM+id+'/raw/'+d+'?n='+Date.now(),{cache:'no-store'});if(r.status===404)return[d,''];if(!r.ok)throw Error('GitHub '+r.status);return[d,await r.text()]})));
  throw Error('GitHub '+r.status);
}

/* ---- index.html'in beklediği kayıt ---- */
const veri={panel:null,ayar:al('tp-ayar')||{},islem:al('tp-islem')},kim={panel:new Set,ayar:new Set,islem:new Set},durum={t:0,hata:''};
const goster=(a,once)=>{const s={docs:Object.entries(veri[a]||{}).filter(e=>e[1]).map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:!!once}};for(const f of kim[a])f(s)};
const db={
  collection:a=>({onSnapshot(f){kim[a].add(f);if(veri[a])queueMicrotask(()=>kim[a].has(f)&&goster(a));return()=>kim[a].delete(f)}}),
  doc:y=>{const[a,k]=y.split('/');return{
    async set(v){if(a==='ayar'){veri.ayar={...veri.ayar,[k]:v};if(!yaz('tp-ayar',veri.ayar))throw Error('yer yok');return}if(y!=='islem/istek')throw Error('yazılamaz');await istekKoy(v)},
    async delete(){if(a==='ayar'){delete veri.ayar[k];yaz('tp-ayar',veri.ayar)}}}}
};
// ozet, stok, nabiz Mac'ten; sonu 2 olanlar Mac susunca TeknoDesk'in açık olduğu telefondan gelir (kopru.js).
const BOL=['ozet','stok','nabiz','ozet2','stok2','nabiz2'],HAMB={};let mesgul=false,sonM={};
async function coz(m){
  const v={};await Promise.all(BOL.map(async k=>{v[k]=sonM[k]===m[k]&&HAMB[k]||await ac(k,m[k]).catch(e=>{if(k.endsWith('2'))return null;throw e})}));return v;
}
function birlestir(v){
  const mt=v.nabiz?.t||0,tt=v.nabiz2?.t||0,A=v.ozet,B=v.ozet2;
  if(!B?.isler||!(tt>mt))return A&&v.nabiz?{ozet:A,stok:v.stok,nabiz:v.nabiz}:null;
  // Telefonun bilmedikleri Mac'in son gönderdiğinden kalır: oranlar, haritadaki yer, önceki günlerin sayısı.
  const eski=new Map((A?.isler||[]).map(j=>[j.no,j])),H=new Map((A?.hafta||[]).map(h=>[h.g,h.n]));
  const isler=B.isler.map(j=>{const e=eski.get(j.no);return e&&(!('a'in j)||j.m&&!e.m)&&'a'in e&&e.adr===j.adr?{...j,a:e.a,o:e.o,m:e.m}:j});
  return{ozet:{...B,isler,hafta:(B.hafta||[]).map(h=>({...h,n:Math.max(h.n,H.get(h.g)||0)})),oran:A?.oran??null},stok:v.stok2?.env?.l?.length?{...v.stok2,depolar:v.stok2.depolar||v.stok?.depolar||null}:v.stok||v.stok2,nabiz:{t:tt,tel:1,mt,m:v.nabiz?.m}};
}
const koyPanel=(m,v,p)=>{sonM=m;Object.assign(HAMB,v);veri.panel=p;goster('panel')};
async function panelOku(){
  const n=await oku(bag.p,BOL.map(k=>k+'.txt'));durum.t=Date.now();durum.hata='';if(!n)return;
  const m=Object.fromEntries(BOL.map(k=>[k,n[k+'.txt']||'']));if(BOL.every(k=>m[k]===sonM[k]))return;
  const v=await coz(m),p=birlestir(v);if(!p)return;
  // Beş dakikalık kopya, elimizdekinden eskiyse gösterilmez.
  if((veri.panel?.nabiz?.t||0)>(p.nabiz.t||0))return;
  yaz('tp-son',m);koyPanel(m,v,p);
}
/* ---- telefondan işlem: şifreli istek gider, Mac'in cevapları canlı dinlenir ---- */
const suren=()=>{const q=veri.islem?.istek,d=veri.islem?.durum;return!!q&&Date.now()-q.t<24e5&&!(d?.id===q.id&&d.d==='bitti')&&!(q.onay==='vazgec'&&d?.id!==q.id)};
const islemKoy=v=>{veri.islem=v;yaz('tp-islem',v)};
let sira=0,dinleyen=[];
async function istekKoy(v){
  sira=Math.max(sira+1,Date.now());const m=await kilitle('istek',{...v,s:sira});
  // Cevap kaçmasın diye önce dinlemeye başlanır; istek gitmezse eskisine dönülür.
  const eski=veri.islem;islemKoy({...eski,istek:v});aktarmaDinle();
  try{await Promise.any(AKTARMA.map(async s=>{const r=await fetch(s+'/'+bag.konu+'i',{method:'POST',body:m,signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('aktarma '+r.status)}))}
  catch{islemKoy(eski);aktarmaDinle();throw Error('aktarma')}
}
function aktarmaDinle(){
  const ac_=!!bag&&suren()&&!document.hidden;
  if(!ac_){for(const e of dinleyen)e.close();dinleyen=[];return}
  if(dinleyen.length)return;
  dinleyen=AKTARMA.map(s=>{const e=new EventSource(s+'/'+bag.konu+'d/sse?since=30m');e.onmessage=o=>{try{durumGeldi(JSON.parse(o.data).message)}catch{}};return e});
}
async function durumGeldi(m){
  const d=await ac('durum',String(m||'')).catch(()=>null),v=veri.islem;
  // İki sunucu aynı cevabı ayrı ayrı getirir; yalnız bu isteğin daha yeni cevabı alınır.
  if(!d||d.id!==v?.istek?.id||v.durum?.id===d.id&&!((d.t||0)>(v.durum.t||0)))return;
  islemKoy({...v,durum:d});goster('islem');if(d.d==='bitti')aktarmaDinle();
}
let sonP=0,zam=0;
async function tur(zorla){
  clearTimeout(zam);if(mesgul||document.hidden||!bag)return;mesgul=true;
  try{if(zorla===true||Date.now()-sonP>=75000){sonP=Date.now();await panelOku()}aktarmaDinle()}
  catch(e){durum.hata=String(e?.message||e).slice(0,60)}
  finally{mesgul=false;zam=setTimeout(tur,10000)}
}
document.addEventListener('visibilitychange',()=>{aktarmaDinle();if(!document.hidden)tur(Date.now()-sonP>8000)});
addEventListener('online',()=>tur(true));

/* ---- ekranlar ---- */
// iPhone ana ekrandan açınca sayfayı durum çubuğu kadar kısa sayar, alttaki menü havada kalır; html o kadar uzatılır.
const stil=document.createElement('style');stil.textContent=`${tamEkran?'html{min-height:calc(100% + env(safe-area-inset-top,0px))}':''}#tp{position:fixed;inset:0;z-index:20;background:var(--bg);overflow-y:auto;padding:calc(22px + var(--ut)) 20px calc(24px + env(safe-area-inset-bottom,0px))}#tp>div{max-width:430px;margin:auto;display:flex;flex-direction:column;gap:14px}#tp h1{font-size:25px}#tp ol{padding-left:22px;line-height:1.5}#tp li{margin:8px 0}#tp textarea,#tp input{font:16px/1.4 system-ui;width:100%;background:var(--k);color:var(--t);border:1px solid var(--ln);border-radius:13px;padding:12px}#tp .ht{color:var(--r);min-height:20px}#tpk{display:contents}#tp img{width:64px;height:64px;border-radius:15px}#tp a{color:var(--b);text-decoration:underline}#tp a.btn{color:var(--t);text-decoration:none}#tp a.btn.p{color:var(--md)}`;document.head.append(stil);
function ekran(h){let e=$('#tp');if(!h){e?.remove();document.body.style.overflow='';return}if(!e){e=document.createElement('div');e.id='tp';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');document.body.append(e)}document.body.style.overflow='hidden';e.innerHTML=`<div>${h}</div>`;e.scrollTop=0;return e}
const hata=m=>{const e=$('#tp .ht');if(e)e.textContent=m};
// Safari'de: anahtar adreste kalır, böylece ana ekrana eklenen simge onu da taşır.
function eklemeEkrani(b){
  ekran(`<img src="simge.png" alt=""><h1>Panel hazır, ana ekrana ekle</h1><ol><li>Safari'de <b>Paylaş</b> düğmesine dokun. Görünmüyorsa ⋯ menüsünün içindedir.</li><li><b>Ana Ekrana Ekle</b>'yi seç.</li><li><b>Web Uygulaması Olarak Aç</b> açık kalsın, <b>Ekle</b>'ye dokun.</li></ol><p>Sonra TEKNOSER simgesinden aç. Bağlantı sorarsa aşağıdaki düğmeyle kopyalayıp oraya yapıştır.</p><button class="btn" data-tp="kopya">Bağlantıyı kopyala</button><button class="giz" data-tp="burada">Eklemeden burada aç</button><p class="ht" role="status"></p>`).dataset.b=b;
}
function baglantiEkrani(){
  ekran(`<img src="simge.png" alt=""><h1>Telefonu Mac'e bağla</h1><p>Mac'te açılan karekodu telefonunun kamerasıyla okut. Kopyaladığın bağlantı varsa buraya yapıştır.</p><textarea id="tpb" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Bağlantı"></textarea><button class="btn p" data-tp="bagla">Bağla</button><p class="ht" role="alert"></p>`);
}
const saat=t=>new Date(t).toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'});
const kart=()=>`<h2>Sürüm</h2><div class="c"><span class="w">Panel sürümü ${SURUM.slice(0,6)||'bilinmiyor'}</span><p class="l" style="margin:3px 0 10px">Yenisi çıkınca panel kendisi yenilenir.</p><button class="btn" data-tp="guncel">Şimdi denetle</button></div><h2>Bağlantı</h2><div class="c"><span class="w">${durum.t?'Son kontrol '+saat(durum.t):'Henüz bağlanmadı'}</span><p class="l" style="margin:3px 0 10px">${durum.hata?'Bağlantı kurulamadı, yeniden denenecek.':'Bir iki dakikada bir yenilenir.'}</p><button class="btn" data-tp="sil">Bu telefonun bağlantısını sil</button></div><p class="l" style="margin-top:8px">Ayarların bu telefonda saklanır.</p>`;
// TeknoDesk'in açık olduğu telefona yalnız paneli yenileme yetkisi gider: notun kimliği ve anahtar. İşlem isteğinin adresi (i) verilmez.
const iphone=/iPhone|iPad|iPod/.test(navigator.userAgent);
const telBagla=(liste,ffde)=>{if(!bag)return'';const u=liste+'#ts-panel='+bag.tel,n=veri.panel?.nabiz;return`<h2>Mac'siz yenileme</h2><div class="c">${n?.tel?`<span class="w">Bilgiler telefondan geliyor</span>`:''}<p class="l">Mac kapalıyken, TeknoDesk'in iş listesi Android telefonunda Firefox'ta açıldıkça bu panel de yenilenir. Bir kez bağlamak yeter. O telefonda Cihaz eşitleme açık olmalı.</p>${iphone?'':`<a class="btn p" style="margin-top:10px" href="${ffde(u)}">TeknoDesk'i bağla</a>`}<button class="btn" style="margin-top:10px" data-tp="telkopya">Bağlantıyı kopyala</button><p class="l" style="margin-top:6px">${iphone?'Android telefonuna gönder, orada Firefox\'ta aç.':'TeknoDesk başka telefondaysa bağlantıyı orada, Firefox\'ta aç.'} Kimseyle paylaşma.</p></div>`};
self.tpWeb={ayar:()=>`<div id="tpk">${kart()}</div>`,telBagla};
document.addEventListener('click',async e=>{
  const d=e.target.closest('[data-tp]');if(!d)return;const k=d.dataset.tp;
  if(k==='kopya'){try{await navigator.clipboard.writeText(location.origin+location.pathname+'#b='+$('#tp').dataset.b);d.textContent='Kopyalandı'}catch{hata('Kopyalanamadı')}}
  else if(k==='telkopya'){try{await navigator.clipboard.writeText('https://teknodesk.teknosergroup.com/TEKNODESK/SAPCONTENT/Forms/SapIsEmriDownloadAndList.aspx?operationtype=POS#ts-panel='+bag.tel);d.textContent='Kopyalandı'}catch{d.textContent='Kopyalanamadı'}}
  else if(k==='guncel'){d.textContent='Bakılıyor';const s=await denetle(true);if(d.isConnected)d.textContent=s==='yeni'?'Yeni sürüm iniyor':s==='ayni'?'En yeni sürüm bu':'Bakılamadı, bağlantını kontrol et'}
  else if(k==='burada')basla($('#tp').dataset.b);
  else if(k==='bagla'){const b=ayikla($('#tpb').value.trim());b?basla(b):hata('Bu bağlantı eksik ya da yanlış. Mac\'teki pencereden yeniden kopyala.')}
  else if(k==='sil'){if(d.dataset.emin){for(const x of['tp-bag','tp-son','tp-islem','tp-ayar'])yaz(x,null);location.replace(location.pathname)}else{d.dataset.emin=1;d.textContent='Emin misin? Bir daha bas'}}
});
async function basla(b){
  try{await bagla(b)}catch{return baglantiEkrani()}
  yaz('tp-bag',b);yaz('tp-gh',null);history.replaceState(null,'',location.pathname);ekran('');
  // Önce son bilgiler görünür, sonra yenisi gelir.
  const m=al('tp-son');if(m)try{const v=await coz(m),p=birlestir(v);if(p&&!veri.panel)koyPanel(m,v,p)}catch{yaz('tp-son',null)}
  tur(true);
}
self.claude={use:k=>k==='db'?hazir:Promise.resolve(null)};
const gelen=ayikla(location.hash),kayitli=ayikla(al('tp-bag'));
// index.html açılışta adresteki bölümü okur; anahtar orada bölüm sanılmasın.
if(gelen&&tamEkran||!gelen&&kayitli){const b=gelen||kayitli;if(gelen)history.replaceState(null,'',location.pathname);basla(b)}
else addEventListener('DOMContentLoaded',()=>gelen?eklemeEkrani(gelen):baglantiEkrani());
// Sayfa açıkken karekod okutulursa Safari yalnız adresin sonunu değiştirir, sayfa yeniden yüklenmez.
addEventListener('hashchange',()=>{const b=ayikla(location.hash);if(b)tamEkran?basla(b):eklemeEkrani(b)});
/* ---- yeni sürüm: iPhone uygulamayı arkada açık tutar, geri dönünce sayfayı yeniden yüklemez. Her dönüşte bakılır, inince panel boştayken yenilenir. ---- */
const SW=/^https:|^http:\/\/localhost/.test(location.href)?navigator.serviceWorker:null;let sonDenet=0,sonDok=0;
async function denetle(zorla){
  if(!SW||!zorla&&(document.hidden||Date.now()-sonDenet<6e4))return'';sonDenet=Date.now();
  try{const r=await SW.getRegistration();if(!r)return'';await r.update();return r.installing||r.waiting||r.active?.state==='activating'?'yeni':'ayni'}catch{return''}
}
if(SW){
  let vardi=!!SW.controller,yenileniyor=false;
  const yenile=()=>{if(yenileniyor)return;if(self.tpWeb.bos?.()&&(document.hidden||Date.now()-sonDok>1500)){yenileniyor=true;location.reload()}else setTimeout(yenile,1500)};
  SW.addEventListener('controllerchange',()=>{if(vardi)yenile();vardi=true});
  addEventListener('pointerdown',()=>{sonDok=Date.now()},{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>denetle());addEventListener('pageshow',()=>denetle());setInterval(denetle,6e5);
  SW.register('sw.js').catch(()=>{});
}
})();
