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
const SW=/^https:|^http:\/\/localhost/.test(location.href)?navigator.serviceWorker:null;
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
const KAP_EK=['ad','mus','tip','mc','trm','sn','uno','adr','ilce','ac','a','o','m','op','su','bk']; // 09 panel.py KAPANAN_EK ile aynı
function birlestir(v){
  const mt=v.nabiz?.t||0,tt=v.nabiz2?.t||0,A=v.ozet,B=v.ozet2;
  if(!B?.isler||!(tt>mt))return A&&v.nabiz?{ozet:A,stok:v.stok,nabiz:v.nabiz}:null;
  // Telefonun bilmedikleri Mac'in son gönderdiğinden kalır: oranlar, haritadaki yer, önceki günlerin sayısı.
  const eski=new Map((A?.isler||[]).map(j=>[j.no,j])),H=new Map((A?.hafta||[]).map(h=>[h.g,h.n]));
  const isler=B.isler.map(j=>{const e=eski.get(j.no);return e&&(!('a'in j)||j.m&&!e.m)&&'a'in e&&e.adr===j.adr?{...j,a:e.a,o:e.o,m:e.m}:j});
  // Kapanan işin adı, adresi ve ayrıntıları da Mac'in son bildiğinden tamamlanır; telefonun yazdığı ezilmez.
  const yalin=n=>String(n).replace(/^0+/,''),bilinen=new Map([...(A?.isler||[]),...(A?.kapanan||[])].map(j=>[yalin(j.no),j]));
  const kapanan=(B.kapanan||[]).map(k=>{const e=bilinen.get(yalin(k.no)),r={...k};if(e)for(const a of KAP_EK)if(!r[a]&&e[a])r[a]=e[a];return r});
  return{ozet:{...B,isler,kapanan,hafta:(B.hafta||[]).map(h=>({...h,n:Math.max(h.n,H.get(h.g)||0)})),oran:A?.oran??null,ara:B.ara||A?.ara||[],...(A?.ev?{ev:A.ev}:{}),...(A?.isy?{isy:A.isy}:{})},stok:v.stok2?.env?.l?.length?{...v.stok2,depolar:v.stok2.depolar||v.stok?.depolar||null}:v.stok||v.stok2,nabiz:{t:tt,tel:1,mt,m:v.nabiz?.m}};
}
const koyPanel=(m,v,p)=>{sonM=m;Object.assign(HAMB,v);veri.panel=p;goster('panel')};
async function panelOku(){
  const n=await oku(bag.p,BOL.map(k=>k+'.txt'));durum.t=Date.now();durum.hata='';if(!n)return 'ayni';
  const m=Object.fromEntries(BOL.map(k=>[k,n[k+'.txt']||'']));if(BOL.every(k=>m[k]===sonM[k]))return 'ayni';
  const v=await coz(m),p=birlestir(v);if(!p){delete etag[bag.p];return 'hata';}
  // Beş dakikalık kopya, elimizdekinden eskiyse gösterilmez.
  if((veri.panel?.nabiz?.t||0)>(p.nabiz.t||0))return;
  yaz('tp-son',m);koyPanel(m,v,p);return 'yeni';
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
/* ---- zil: Mac nota yeni bilgi yazınca haber verir (09 kanal.zil), sıradaki bakış beklenmez. Zil duyuluyorken not seyrek okunur, GitHub'ın saatlik 60 isteği yeni bilgiye kalır. ---- */
let zilE=[],zilZ=0,zilT=0,zilN=0;const bakis=[],zilAcik=()=>zilE.some(e=>e.readyState===1);
function zilDinle(){
  if(document.hidden||!bag){for(const e of zilE)e.close();zilE=[];return}
  if(zilE.length&&!zilE.every(e=>e.readyState===2))return;
  zilE=AKTARMA.map(s=>{const e=new EventSource(s+'/'+bag.konu+'p/sse?since=60s');e.onmessage=o=>{try{zilGeldi(JSON.parse(o.data).message)}catch{}};return e});
}
async function zilGeldi(m){
  const d=await ac('zil',String(m||'')).catch(()=>null);if(!d||!(d.t>Math.max(zilT,veri.panel?.nabiz?.t||0)))return;
  zilT=d.t;zilN=0;clearTimeout(zilZ);zilZ=setTimeout(tur,Math.max(700,8000-(Date.now()-sonP)));
}
// Not bazen birkaç saniye geç yenilenir: aynı zil için en çok üç kez bakılır.
function zilCaldi(){
  while(bakis.length&&Date.now()-bakis[0]>36e5)bakis.shift();
  return zilT>(veri.panel?.nabiz?.t||0)&&zilN<3&&bakis.length<50&&Date.now()-sonP>=7000&&++zilN>0;
}
let sonP=0,zam=0;
async function tur(zorla){
  if(mesgul)return 'mesgul';
  if(document.hidden||!bag)return;
  clearTimeout(zam);mesgul=true;let sonuc;
  try{zilDinle();if(zorla===true||zilCaldi()||Date.now()-sonP>=(zilAcik()?24e4:75000)){sonP=Date.now();bakis.push(sonP);sonuc=await panelOku()}aktarmaDinle();gitDinle();return sonuc}
  catch(e){durum.hata=String(e?.message||e).slice(0,60)}
  finally{mesgul=false;zam=setTimeout(tur,10000)}
}
/* ---- Mozilla'dan Git: Android'deki iş kartında Git'e basınca iş burada açılır. Yalnız karekod bir kez gösterildiyse dinlenir. ---- */
let gitE=[],gitN=0,sonDok2={};
const ozet64=async s=>onalti(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))),gitKonu=async()=>'tg'+(await ozet64('teknoser-git:'+onalti(coz64(bag.tel).slice(16)))).slice(0,40);
// Gün özetinin sesi (gun.js): yeri panelin notundaki gs.txt'te, eksik cümle Mac'ten şifreli istenir
// Cihazdan gelen son geçerli ölçüm. Çevrimdışı kullanım için yalnız şifreli mesaj saklanır.
async function samsung(){
  if(!bag)return {};
  let en=null,mesaj='',ok=false;
  async function ekle(m){
    if(!m||m.length>1024)return;
    try{
      const p=await ac('samsung',m);
      if(!p||![p.a,p.o,p.t,p.r].every(Number.isFinite)||Math.abs(p.a)>85||Math.abs(p.o)>180||p.r<0||p.t>Date.now()+60000||Date.now()-p.t>6048e5)return;
      if(!en||p.t>en.t){en=p;mesaj=m}
    }catch{}
  }
  const once=al('tp-samsung');await ekle(once);
  const k=await gitKonu();
  await Promise.all(AKTARMA.map(async s=>{
    try{
      const r=await fetch(s+'/'+k+'f/json?poll=1&since=all',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(8000)});
      if(!r.ok)return;
      const satir=(await r.text()).split('\n').reverse();ok=true;
      for(const l of satir){try{const j=JSON.parse(l);if(j.event==='message')await ekle(j.message)}catch{}}
    }catch{}
  }));
  await ekle(al('tp-samsung'));
  if(mesaj!==once)yaz('tp-samsung',mesaj||null);
  return {p:en,ok};
}
const sesKaynak=async()=>bag&&{p:bag.p,ac,kilitle,konu:await gitKonu(),S:AKTARMA,iste:s=>gitYaz('s','ses-iste',{t:Date.now(),s})};
const gitYaz=async(son,ad,o)=>{const m=await kilitle(ad,o),k=await gitKonu();return Promise.any(AKTARMA.map(async s=>{const r=await fetch(s+'/'+k+son,{method:'POST',body:m,signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('aktarma '+r.status)}))};
// Tersi: panelde + işi Android'deki Mozilla'da açar (01). Cevap: acildi, soruldu, bekliyor (Firefox arkada; on dakika içinde öne gelirse açılır), gitmedi, bag (hiç bağlanmamış).
async function mozAc(no){
  if(!bag||al('tp-git')==null)return'bag';
  const t=Date.now(),konu=await gitKonu();let coz;const cevap=new Promise(r=>coz=r),E=AKTARMA.map(s=>{const e=new EventSource(s+'/'+konu+'k/sse?since=30s');e.onmessage=o=>{try{ac('is-onay',JSON.parse(o.data).message).then(d=>{if(d.t===t)coz(d.k==='acildi'?'acildi':'soruldu')}).catch(()=>{})}catch{}};return e});
  try{await gitYaz('a','is-ac',{no:String(no),t});return await Promise.race([cevap,new Promise(r=>setTimeout(r,5000,'bekliyor'))])}catch{return'gitmedi'}finally{for(const e of E)e.close()}
}
async function gitDinle(){
  if(!bag||al('tp-git')!==1||document.hidden){for(const e of gitE)e.close();gitE=[];return}
  if(gitE.length)return;gitE=[{close(){}}];
  const konu=await gitKonu();
  if(document.hidden){gitE=[];return}
  gitE=AKTARMA.map(s=>{const e=new EventSource(s+'/'+konu+'/sse?since=10m');e.onmessage=o=>{try{gitGeldi(JSON.parse(o.data).message)}catch{}};return e});
}
// Gidilecek yer iş numarasıdır; Mozilla haritasındaki Ev "ev", İş yerim "isy" gelir (konumları bu panelde durur). Oradaki yer işareti "bul"dur, konumu ve adıyla aynı şifreli mesajda gelir (kullanıcı isteği, 2027-01-01).
const hedefMi=d=>/^(\d{4,14}|ev|isy)$/.test(d?.no)||d?.no==='bul'&&Number.isFinite(d.yer?.a)&&Number.isFinite(d.yer.o)&&Math.abs(d.yer.a)<85&&Math.abs(d.yer.o)<=180;
async function gitGeldi(m){
  const d=await ac('git',String(m||'')).catch(()=>null);
  // İki sunucu aynı isteği ayrı ayrı getirir; sayfa yeniden açılınca eskisi de gelir. Her istek bir kez uygulanır.
  if(!hedefMi(d)||!(d.t>(al('tp-git-son')||0)))return;
  // Telefon "aldım"ı görünce bildirim göndermez.
  if(!document.hidden&&Date.now()-d.t<6e4)gitYaz('o','git-onay',{t:d.t}).catch(()=>{});
  gitAc(d);
}
function gitAc(d){
  $('#tpb')?.remove();yaz('tp-git-son',Math.max(d.t,al('tp-git-son')||0));sonDok2={t:d.t,z:Date.now()};
  SW?.getRegistration?.().then(r=>r?.getNotifications?.()).then(l=>l?.forEach(n=>n.tag==='git'&&n.close())).catch(()=>{});
  if(d.no==='bul')self.tpWeb.yer=d.yer;
  acDene('git',d.no);
}
// Bildirimden açılınca sayfanın betiği (tpWeb.git, tpWeb.is) ve bilgiler biraz sonra hazır olur; o zamana kadar sık denenir.
function acDene(ad,no){
  const s=++gitN,ARA=[60,120,240,900,900,900,900,900],dene=n=>{
    if(s!==gitN)return; // Beklerken yeni bir hedef geldiyse eskisini açma.
    const son=n===ARA.length;if((self.tpWeb[ad]?self.tpWeb[ad](no,son):false)===false&&!son){if(n===3)tur(true);setTimeout(dene,ARA[n],n+1)}
  };dene(0);
}
// Bildirime dokunuldu (sw.js). Aynı iş aktarmadan da geldiyse ikinci kez açılmaz.
async function dokunulan(){
  if(!bag||!self.caches)return;
  try{
    const c=await caches.open('git'),i=await c.match('is');
    // İş bildirimi: kartı açılır, birkaç iş birlikteyse liste. Açılamadan kalmış eski dokunuş sonradan iş açmaz.
    if(i){const d=await i.json();if(await c.delete('is')&&/^\d{0,20}$/.test(d.no)&&Date.now()-d.z<12e4)acDene('is',d.no)}
    const r=await c.match('git');if(!r)return;const d=await r.json();if(!await c.delete('git'))return;
    if(hedefMi(d)&&!(sonDok2.t===d.t&&Date.now()-sonDok2.z<2e4))gitAc(d);
  }catch{}
}
/* ---- Git bildirimi: panel kapalıyken Android doğrudan bu iPhone'a bildirim gönderir (Web Push). İş bildirimlerini Mac aynı yoldan gönderir (09 `sifre it`); s:2 bu sayfanın onları tanıdığını söyler. Adresi yalnız Android'e ve Mac'e, şifreli verilir; sunucular on iki saat saklar, panel açıldıkça yenilenir. ---- */
const bilVar=()=>tamEkran&&!!SW&&'PushManager'in self&&'Notification'in self,bilAcik=()=>bilVar()&&al('tp-bil')?.d===1&&Notification.permission==='granted';
let bilHata='';
async function bilAnahtar(){
  let k=al('tp-bil-anahtar');if(k?.d)return k;
  const c=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']),j=await crypto.subtle.exportKey('jwk',c.privateKey);k={x:j.x,y:j.y,d:j.d};yaz('tp-bil-anahtar',k);return k;
}
async function bilGonder(zorla){
  if(!bag||!bilAcik())return;const k=await bilAnahtar(),r=await SW.ready;let a=await r.pushManager.getSubscription();
  if(!a)a=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:new Uint8Array([4,...coz64(k.x),...coz64(k.y)])});
  const s=al('tp-bil');if(!zorla&&s.s===2&&s.e===a.endpoint&&Date.now()-(s.t||0)<108e5)return;
  const t=Date.now(),j=a.toJSON().keys;await gitYaz('b','git-cihaz',{t,s:2,e:a.endpoint,p:j.p256dh,a:j.auth,...k});yaz('tp-bil',{d:1,t,s:2,e:a.endpoint});
}
async function bilAc(){
  bilHata='';
  try{
    if(await Notification.requestPermission()!=='granted'){bilHata='Bildirim izni kapalı. iPhone Ayarlar, Bildirimler, TEKNOSER\'den aç.';return false}
    yaz('tp-bil',{d:1});if(al('tp-git')!==1){yaz('tp-git',1);gitDinle()}
    await bilGonder(true);return true;
  }catch{yaz('tp-bil',{d:0});bilHata='Bildirim açılamadı. Bağlantını kontrol edip yeniden dene.';return false}
}
async function bilKapat(){
  yaz('tp-bil',{d:0});bilHata='';
  await gitYaz('b','git-cihaz',{t:Date.now()}).catch(()=>{});await SW.getRegistration().then(r=>r?.pushManager.getSubscription()).then(a=>a?.unsubscribe()).catch(()=>{});
}
// Bir kez sorulur: Git bağlıysa ve panel boştayken. "Gerek yok" denirse yalnız Ayarlar'da kalır.
function bilSor(){
  const e=$('#tpb');if(e||!bag||!bilVar()||al('tp-git')!==1||al('tp-bil')||Notification.permission==='denied'||!self.tpWeb.bos?.())return;
  const k=document.createElement('div');k.id='tpb';k.setAttribute('role','region');k.setAttribute('aria-label','Git bildirimi');
  k.innerHTML='<b>Panel kapalıyken de haber vereyim mi?</b><p>Yeni iş, SLA ve Git bildirimleri buradan gelir. Dokununca o iş açılır.</p><div><button class="btn" data-tp="bilyok">Gerek yok</button><button class="btn p" data-tp="bil">Bildirimi aç</button></div>';document.body.append(k);
}
const bilCiz=()=>{const e=$('#tpg');if(e)e.innerHTML=gitKart()};
SW?.addEventListener?.('message',e=>{if(e.data?.git)dokunulan()});
document.addEventListener('visibilitychange',()=>{aktarmaDinle();gitDinle();zilDinle();if(!document.hidden){dokunulan();bilGonder().catch(()=>{});setTimeout(bilSor,1500)}if(!document.hidden)tur(Date.now()-sonP>8000)});
addEventListener('online',()=>tur(true));

/* ---- ekranlar ---- */
// iPhone ana ekrandan açınca sayfayı durum çubuğu kadar kısa sayar, alttaki menü havada kalır; html o kadar uzatılır.
const stil=document.createElement('style');stil.textContent=`${tamEkran?'html{min-height:calc(100% + env(safe-area-inset-top,0px))}':''}#tp{position:fixed;inset:0;z-index:20;background:var(--bg);overflow-y:auto;padding:calc(22px + var(--ut)) 20px calc(24px + env(safe-area-inset-bottom,0px))}#tp>div{max-width:430px;margin:auto;display:flex;flex-direction:column;gap:14px}#tp h1{font-size:25px}#tp ol{padding-left:22px;line-height:1.5}#tp li{margin:8px 0}#tp textarea,#tp input{font:16px/1.4 system-ui;width:100%;background:var(--k);color:var(--t);border:1px solid var(--ln);border-radius:13px;padding:12px}#tp .ht{color:var(--r);min-height:20px}#tpk{display:contents}#tp img{width:64px;height:64px;border-radius:15px}#tp a{color:var(--b);text-decoration:underline}#tp a.btn{color:var(--t);text-decoration:none}#tp a.btn.p{color:var(--md)}#tpb{position:fixed;z-index:6;left:12px;right:12px;bottom:calc(88px + env(safe-area-inset-bottom,0px));max-width:446px;margin:auto;padding:14px;border-radius:20px;background:#223238;color:#fff;box-shadow:inset 0 0 0 1px #ffffff24,0 12px 34px #000a}#tpb b{font-size:16px}#tpb p{margin:4px 0 12px;font-size:14px;line-height:1.4;color:#c3cfd4}#tpb div{display:grid;grid-template-columns:1fr 1.3fr;gap:8px}#tpb .btn{min-height:46px;font-size:15px}#tpy{position:fixed;z-index:6;left:12px;right:12px;bottom:calc(88px + env(safe-area-inset-bottom,0px));max-width:446px;margin:auto;padding:8px 8px 8px 16px;border-radius:18px;background:#223238;color:#fff;box-shadow:inset 0 0 0 1px #ffffff24,0 12px 34px #000a;display:flex;align-items:center;gap:12px}#tpy span{flex:1;min-width:0;font-size:15px;font-weight:680;line-height:1.25}#tpy small{display:block;font-size:13px;font-weight:400;color:#c3cfd4}#tpy .btn{flex:none;width:auto;min-height:46px;padding:0 18px;font-size:15px}#tpy.h{bottom:auto;top:calc(66px + var(--ut));left:14px;right:66px;margin:0}body:has(#hkn:not([hidden])) #tpy.h{top:calc(116px + var(--ut))}body:has(#tpy) main{padding-bottom:calc(178px + env(safe-area-inset-bottom,0px))}body:has(.sbar) #tpy{bottom:calc(154px + env(safe-area-inset-bottom,0px))}body:has(.sbar):has(#tpy) main{padding-bottom:calc(200px + env(safe-area-inset-bottom,0px))}`;document.head.append(stil);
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
const kart=()=>`<h2>Sürüm</h2><div class="c"><span class="w">Panel sürümü ${SURUM.slice(0,6)||'bilinmiyor'}</span><p class="l" style="margin:3px 0 10px">Yenisi çıkınca panel kendisi yenilenir. Harita ve transferde Güncelle düğmesi çıkar.</p><button class="btn" data-tp="guncel">Şimdi denetle</button></div><h2>Bağlantı</h2><div class="c"><span class="w">${durum.t?'Son kontrol '+saat(durum.t):'Henüz bağlanmadı'}</span><p class="l" style="margin:3px 0 10px">${durum.hata?'Bağlantı kurulamadı, yeniden denenecek.':'Bir iki dakikada bir yenilenir.'}</p><button class="btn" data-tp="sil">Bu telefonun bağlantısını sil</button></div><p class="l" style="margin-top:8px">Ayarların bu telefonda saklanır.</p>`;
// TeknoDesk'in açık olduğu telefona yalnız paneli yenileme yetkisi gider: notun kimliği ve anahtar. İşlem isteğinin adresi (i) verilmez.
const iphone=/iPhone|iPad|iPod/.test(navigator.userAgent);
const iphoneAcik=()=>!!bag&&al('tp-iphone-izin')===bag.p;
let konumMesgul=false;
async function iphoneGonder(elle=false){
  if(konumMesgul||!iphoneAcik()||document.hidden||navigator.onLine===false||(!elle&&Date.now()-Number(al('tp-iphone-son'))<120000))return;
  konumMesgul=true;
  try{
    const p=await new Promise((ok,hata)=>navigator.geolocation.getCurrentPosition(ok,hata,{enableHighAccuracy:true,timeout:15000,maximumAge:15000}));
    if(!iphoneAcik()||document.hidden)return;
    const {latitude:a,longitude:o,accuracy:r}=p.coords;
    await gitYaz('j','iphone',{a,o,r,t:Math.floor(p.timestamp)});
    yaz('tp-iphone-son',Date.now());
  }catch(e){
    if(e?.code===1)yaz('tp-iphone-izin',null);
    if(elle)alert(e?.code===1?'Konum izni verilmedi, paylaşım kapatıldı.':'Konum gönderilemedi. Panel açıkken yeniden denenecek.');
  }finally{konumMesgul=false;iphoneCiz()}
}
function iphoneKart(){
  if(!bag||!iphone)return'';
  const ac=iphoneAcik(),t=al('tp-iphone-son');
  return `<h2>iPhone konumu</h2><div class="c"><p class="l">Panel ekranda açıkken yaklaşık iki dakikada bir Samsung ve Mac’e şifreli gönderilir. Son konum bu cihazlarda 7 güne kadar gösterilebilir.</p><button class="btn ${ac?'':'p'}" style="margin-top:10px" data-tp="iphone" aria-pressed="${ac}">${ac?'Paylaşımı kapat':'Konum paylaş'}</button>${ac?`<p class="l" style="margin-top:8px">${konumMesgul?'Gönderiliyor…':t?'Son gönderim '+new Date(t).toLocaleString('tr-TR'):'Konum bekleniyor'}</p>`:''}</div>`;
}
function iphoneCiz(){const e=$('#tpiphone');if(e)e.innerHTML=iphoneKart()}
if(iphone){
  const dene=()=>{if(iphoneAcik())iphoneGonder()};
  document.addEventListener('visibilitychange',dene);setInterval(dene,60000);
}
const telBagla=(liste,ffde)=>{if(!bag)return'';const u=liste+'#ts-panel='+bag.tel,n=veri.panel?.nabiz;return`<h2>Mac'siz yenileme</h2><div class="c">${n?.tel?`<span class="w">Bilgiler telefondan geliyor</span>`:''}<p class="l">Mac kapalıyken, TeknoDesk'in iş listesi Android telefonunda Firefox'ta açıldıkça bu panel de yenilenir. Bir kez bağlamak yeter. O telefonda Cihaz eşitleme açık olmalı.</p>${iphone?'':`<a class="btn p" style="margin-top:10px" href="${ffde(u)}">TeknoDesk'i bağla</a>`}<button class="btn" style="margin-top:10px" data-tp="telkopya">Bağlantıyı kopyala</button><p class="l" style="margin-top:6px">${iphone?'Android telefonuna gönder, orada Firefox\'ta aç.':'TeknoDesk başka telefondaysa bağlantıyı orada, Firefox\'ta aç.'} Kimseyle paylaşma.</p></div>`};
/* Karekod: bayt kipi, L düzeyi, sürüm 1-10 (271 karaktere kadar). */
function kare(yazi){
  const E=[7,10,15,20,26,18,20,24,30,18],BL=[1,1,1,1,1,2,2,2,2,4],TP=[26,44,70,100,134,172,196,242,292,346],D=new TextEncoder().encode(yazi);
  let v=1;while(v<=10&&D.length+(v>9?3:2)>TP[v-1]-E[v-1]*BL[v-1])v++;if(v>10)return null;
  const n=17+4*v,ec=E[v-1],b=BL[v-1],top=TP[v-1]-ec*b,bit=[],it=(x,k)=>{while(k--)bit.push(x>>k&1)};
  it(4,4);it(D.length,v>9?16:8);for(const x of D)it(x,8);it(0,Math.min(4,top*8-bit.length));while(bit.length%8)bit.push(0);
  const V=[];for(let i=0;i<bit.length;i+=8)V.push(bit.slice(i,i+8).reduce((a,x)=>a*2+x,0));for(let i=0;V.length<top;i++)V.push(i%2?17:236);
  const carp=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>7)*285;if(y>>i&1)z^=x}return z};
  let g=Array(ec).fill(0);g[ec-1]=1;for(let i=0,r=1;i<ec;i++,r=carp(r,2))for(let j=0;j<ec;j++){g[j]=carp(g[j],r);if(j+1<ec)g[j]^=g[j+1]}
  const kisa=Math.floor(top/b),uzun=top%b,A=[],B=[];for(let i=0,p=0;i<b;i++){const u=kisa+(i>=b-uzun?1:0),d=V.slice(p,p+=u),r=Array(ec).fill(0);for(const x of d){const f=x^r.shift();r.push(0);g.forEach((c,j)=>r[j]^=carp(c,f))}A.push(d);B.push(r)}
  const son=[];for(let i=0;i<=kisa;i++)for(const d of A)if(i<d.length)son.push(d[i]);for(let i=0;i<ec;i++)for(const r of B)son.push(r[i]);
  const M=Array.from({length:n},()=>Array(n).fill(0)),F=M.map(r=>r.map(()=>0)),koy=(x,y,k)=>{if(x>=0&&y>=0&&x<n&&y<n){M[y][x]=k?1:0;F[y][x]=1}};
  for(let i=0;i<n;i++){koy(6,i,i%2===0);koy(i,6,i%2===0)}
  for(const[cx,cy]of[[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const u=Math.max(Math.abs(x),Math.abs(y));koy(cx+x,cy+y,u!==2&&u!==4)}
  const H=v<2?[]:v<7?[6,n-7]:[6,Math.floor((n-1)/2),n-7];for(const x of H)for(const y of H)if(!(x===6&&y===6||x===6&&y===n-7||x===n-7&&y===6))for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)koy(x+i,y+j,Math.max(Math.abs(i),Math.abs(j))!==1);
  let r=8;for(let i=0;i<10;i++)r=r<<1^(r>>9)*1335;const f=(8<<10|r)^21522,fb=i=>f>>i&1; // L düzeyi, maske 0
  for(let i=0;i<6;i++)koy(8,i,fb(i));koy(8,7,fb(6));koy(8,8,fb(7));koy(7,8,fb(8));for(let i=9;i<15;i++)koy(14-i,8,fb(i));for(let i=0;i<8;i++)koy(n-1-i,8,fb(i));for(let i=8;i<15;i++)koy(8,n-15+i,fb(i));koy(8,n-8,1);
  if(v>6){let q=v;for(let i=0;i<12;i++)q=q<<1^(q>>11)*7973;const w=v<<12|q;for(let i=0;i<18;i++){const a=n-11+i%3,c=Math.floor(i/3);koy(a,c,w>>i&1);koy(c,a,w>>i&1)}}
  let k=0;for(let s=n-1;s>0;s-=2){if(s===6)s=5;for(let t=0;t<n;t++)for(let j=0;j<2;j++){const x=s-j,y=(s+1&2)===0?n-1-t:t;if(!F[y][x]){const bt=k<son.length*8?son[k>>3]>>(7-(k&7))&1:0;k++;M[y][x]=bt^((x+y)%2===0?1:0)}}}
  return M;
}
const kareSvg=m=>`<svg viewBox="-3 -3 ${m.length+6} ${m.length+6}" role="img" aria-label="Bağlantı karekodu" shape-rendering="crispEdges" style="display:block;width:100%;max-width:320px;margin:12px auto 0;background:#fff;border-radius:14px"><path fill="#000" d="${m.map((r,y)=>r.map((x,i)=>x?`M${i} ${y}h1v1h-1z`:'').join('')).join('')}"/></svg>`;
const TD='https://teknodesk.teknosergroup.com/TEKNODESK/SAPCONTENT/Forms/SapIsEmriDownloadAndList.aspx?operationtype=POS#ts-panel=';
let kareAcik=false;
const bilKart=()=>al('tp-git')!==1?'':!bilVar()?(iphone?`<p class="l" style="margin-top:6px">Bildirim için panel ana ekrandan açılmalı ve iPhone en az iOS 16.4 olmalı.</p>`:''):`<button class="an" role="switch" aria-checked="${bilAcik()}" data-tp="bil" style="margin-top:6px"><span class="f1">Bildirim gelsin (yeni iş, SLA, Git)</span><i></i></button>${bilHata?`<p class="l" role="alert" style="margin:2px 0 6px;color:var(--r)">${bilHata}</p>`:''}`;
const gitKart=()=>!bag?'':`<h2>Mozilla'dan Git</h2><div class="c"><p class="l">Android'deki iş kartında Git'e basınca navigasyon burada açılır. Burada işin içindeki + ise işi oradaki Mozilla'da açar. ${bilAcik()?'Panel kapalıysa bildirim gelir, dokununca açılır.':'Panel o sırada kapalıysa, on dakika içinde açınca gelir.'}</p>${bilKart()}${al('tp-git')==null?'':`<button class="an" role="switch" aria-checked="${al('tp-git')===1}" data-tp="git" style="margin-top:6px"><span class="f1">Mozilla'dan gelen Git</span><i></i></button>`}${kareAcik?`<p style="margin-top:10px">Android telefonunun kamerasıyla okut ve Firefox'ta aç. Kimseye gösterme.</p>${kareSvg(kare(TD+bag.tel))}<button class="btn" style="margin-top:12px" data-tp="telkopya">Bağlantıyı kopyala</button>`:''}<button class="btn${kareAcik?'':' p'}" style="margin-top:10px" data-tp="kare">${kareAcik?'Karekodu gizle':'Android\'i bağla: Karekodu göster'}</button></div>`;
self.tpWeb={samsung,ayar:()=>`<div id="tpiphone">${iphoneKart()}</div><div id="tpg">${gitKart()}</div><div id="tpk">${kart()}</div>`,kare,telBagla,mozAc,sesKaynak,tazele:()=>tur(true)};
document.addEventListener('click',async e=>{
  if($('#tpb'))setTimeout(()=>{if(self.tpWeb.bos?.()===false)$('#tpb')?.remove()},300);
  const d=e.target.closest('[data-tp]');if(!d)return;const k=d.dataset.tp;
  if(k==='kopya'){try{await navigator.clipboard.writeText(location.origin+location.pathname+'#b='+$('#tp').dataset.b);d.textContent='Kopyalandı'}catch{hata('Kopyalanamadı')}}
  else if(k==='iphone'&&iphone&&bag){
    if(iphoneAcik()){yaz('tp-iphone-izin',null);yaz('tp-iphone-son',null)}
    else if(navigator.geolocation){yaz('tp-iphone-izin',bag.p);iphoneGonder(true)}
    else alert('Bu cihazda konum desteklenmiyor.');
    iphoneCiz();
  }
  else if(k==='telkopya'){try{await navigator.clipboard.writeText(TD+bag.tel);if(al('tp-git')==null)yaz('tp-git',1);gitDinle();d.textContent='Kopyalandı'}catch{d.textContent='Kopyalanamadı'}}
  else if(k==='kare'||k==='git'){if(k==='kare'){kareAcik=!kareAcik;if(kareAcik&&al('tp-git')==null)yaz('tp-git',1)}else yaz('tp-git',al('tp-git')===1?0:1);const e=$('#tpg');if(e)e.innerHTML=gitKart();gitDinle()}
  else if(k==='bil'){const b=$('#tpb');if(b)d.disabled=true;if(!b&&bilAcik())await bilKapat();else await bilAc();b?.remove();if(b&&bilHata)alert(bilHata);bilCiz()}
  else if(k==='bilyok'){yaz('tp-bil',{d:0});$('#tpb')?.remove();bilCiz()}
  else if(k==='guncel'){d.textContent='Bakılıyor';const s=await denetle(true);if(d.isConnected)d.textContent=s==='yeni'?'Yeni sürüm iniyor':s==='ayni'?'En yeni sürüm bu':'Bakılamadı, bağlantını kontrol et'}
  else if(k==='yenile'){d.disabled=true;d.textContent='Yenileniyor';location.reload()}
  else if(k==='kapan')self.tpWeb.burada?.();
  else if(k==='burada')basla($('#tp').dataset.b);
  else if(k==='bagla'){const b=ayikla($('#tpb').value.trim());b?basla(b):hata('Bu bağlantı eksik ya da yanlış. Mac\'teki pencereden yeniden kopyala.')}
  else if(k==='sil'){if(d.dataset.emin){if(bilAcik())await Promise.race([bilKapat(),bekle(3000)]);for(const x of['tp-bag','tp-iphone-izin','tp-iphone-son','tp-samsung','tp-son','tp-islem','tp-ayar','tp-git','tp-git-son','tp-bil','tp-bil-anahtar'])yaz(x,null);location.replace(location.pathname)}else{d.dataset.emin=1;d.textContent='Emin misin? Bir daha bas'}}
});
async function basla(b){
  try{await bagla(b)}catch{return baglantiEkrani()}
  yaz('tp-bag',b);yaz('tp-gh',null);history.replaceState(null,'',location.pathname);ekran('');
  // Önce son bilgiler görünür, sonra yenisi gelir.
  const m=al('tp-son');if(m)try{const v=await coz(m),p=birlestir(v);if(p&&!veri.panel)koyPanel(m,v,p)}catch{yaz('tp-son',null)}
  if(iphone&&iphoneAcik())iphoneGonder();
  tur(true);dokunulan();bilGonder().catch(()=>{});setTimeout(bilSor,1500);
}
self.claude={use:k=>k==='db'?hazir:Promise.resolve(null)};
/* ---- Burada aç (kullanıcı isteği, 2026-12-27): Android'deki iş kartından bu sayfa yeni sekmede açılır, yalnız navigasyonu gösterir (01 `tsBurada`).
   Bilgi TeknoDesk sekmesinden doğrudan bu sekmeye geçer: adrese yazılmaz, sunucuya gitmez, sekme kapanınca silinir. Karekod ve Mac gerekmez. ---- */
const TDO='https://teknodesk.teknosergroup.com',bOku=()=>{try{return JSON.parse(sessionStorage.getItem('tp-burada'))}catch{return null}},sade=x=>String(x).replace(/^0+/,'');
function buradaBasla(){
  const acan=self.opener,ben=Date.now()+Math.random(),kanal=self.BroadcastChannel?new BroadcastChannel('tp-burada'):null;let geldi=false,z=0;
  const don=(b,y)=>ekran(`<img src="simge.png" alt=""><h1>${b}</h1><p>${y}</p><button class="btn p" data-tp="kapan">TeknoDesk'e dön</button>`);
  const kapan=()=>{try{sessionStorage.removeItem('tp-burada')}catch{}self.close();setTimeout(don,400,'Navigasyon kapandı','Bu sekmeyi kapatabilirsin.')};
  self.tpWeb.burada=kapan;document.body.classList.add('bu');
  // Aynı anda tek navigasyon: yenisi açılınca eski sekme kapanır.
  if(kanal){kanal.onmessage=e=>{if(e.data!==ben)kapan()};kanal.postMessage(ben)}
  if(location.hash==='#burada')yaz('ts-gez',null);
  ekran('<img src="simge.png" alt=""><h1>Navigasyon açılıyor</h1><p>İş bilgisi TeknoDesk sekmesinden alınıyor.</p>');
  const kur=d=>{
    const L=d?.veri?.ozet?.isler;if(geldi||!Array.isArray(L)||!hedefMi(d))return;geldi=true;const is=/^\d/.test(d.no);clearInterval(z);
    try{sessionStorage.setItem('tp-burada',JSON.stringify({no:d.no,veri:d.veri,yer:d.yer}))}catch{}try{self.opener=null}catch{}
    if(d.no==='bul')self.tpWeb.yer=d.yer;
    if(is&&!L.some(j=>sade(j?.no)===sade(d.no)))return don('Bu iş açık işlerinde yok','İş kapanmış ya da liste yenilenmemiş olabilir. TeknoDesk\'te listeyi yenileyip tekrar dene.');
    veri.panel={ozet:d.veri.ozet,stok:d.veri.stok,nabiz:{t:Date.now(),tel:1}};hazirla(db);goster('panel');
    const dene=n=>{if((self.tpWeb.git?self.tpWeb.git(d.no,n>40):false)===false&&n<=40)return setTimeout(dene,150,n+1);ekran('')};dene(0);
  };
  addEventListener('message',e=>{if(e.origin===TDO&&e.source===acan&&e.data?.ts==='burada')kur(e.data)});
  const iste=()=>{try{acan.postMessage('burada-hazir',TDO)}catch{}},eski=bOku();
  if(acan){iste();z=setInterval(iste,500)}
  setTimeout(()=>{if(geldi)return;clearInterval(z);if(eski)return kur(eski);don('İş bilgisi gelmedi','TeknoDesk\'e dönüp iş kartında Burada düğmesine yeniden bas.')},acan?6000:0);
}
// Scriptable paneli: bağlantı anahtarı dışarıdan alınmaz, yalnız iş numarası okunur.
const bildirim=/^#is=(\d{1,20})$/.exec(location.hash);
if(bildirim||location.hash==='#widget'){
  self.tpWeb.widget=true;self.tpWeb.bildirimNo=bildirim?.[1]||'';
}
const gelen=ayikla(location.hash),kayitli=ayikla(al('tp-bag'));
// index.html açılışta adresteki bölümü okur; anahtar orada bölüm sanılmasın.
if(location.hash==='#burada'||!self.tpWeb.widget&&!gelen&&bOku())addEventListener('DOMContentLoaded',buradaBasla);
else if(gelen&&tamEkran||!gelen&&kayitli){const b=gelen||kayitli;if(gelen)history.replaceState(null,'',location.pathname);basla(b)}
else addEventListener('DOMContentLoaded',()=>gelen?eklemeEkrani(gelen):baglantiEkrani());
// Sayfa açıkken karekod okutulursa Safari yalnız adresin sonunu değiştirir, sayfa yeniden yüklenmez.
addEventListener('hashchange',()=>{const b=ayikla(location.hash);if(b)tamEkran?basla(b):eklemeEkrani(b)});
/* ---- yeni sürüm: iPhone uygulamayı arkada açık tutar, geri dönünce sayfayı yeniden yüklemez. Her dönüşte bakılır, inince panel boştayken yenilenir. ---- */
let sonDenet=0,sonDok=0;
// Harita ve transferde panel kendisi yenilenmez, düğme çıkar (kullanıcı isteği, 2027-01-01). k: '' yok, 'h' harita (üstte durur), öteki ekranlarda yenilenince neyin sıfırlanacağı.
function guncelleSor(k){
  const e=$('#tpy');if(!k||$('#tpb'))return e?.remove();if(e?.dataset.k===k)return;e?.remove();
  const y=document.createElement('div');y.id='tpy';y.dataset.k=k;if(k==='h')y.className='h';y.setAttribute('role','status');
  y.innerHTML=`<span>Yeni sürüm hazır${k==='h'?'':`<small>${k}</small>`}</span><button class="btn p" data-tp="yenile">Güncelle</button>`;document.body.append(y);
}
async function denetle(zorla){
  if(!SW||!zorla&&(document.hidden||Date.now()-sonDenet<6e4))return'';sonDenet=Date.now();
  try{const r=await SW.getRegistration();if(!r)return'';await r.update();return r.installing||r.waiting||r.active?.state==='activating'?'yeni':'ayni'}catch{return''}
}
if(SW){
  let vardi=!!SW.controller,yenileniyor=false;
  const yenile=()=>{if(yenileniyor)return;if(self.tpWeb.bos?.()&&(document.hidden||Date.now()-sonDok>1500)){yenileniyor=true;location.reload()}else{guncelleSor(self.tpWeb.bekler?.()||'');setTimeout(yenile,1500)}};
  SW.addEventListener('controllerchange',()=>{if(vardi)yenile();vardi=true});
  addEventListener('pointerdown',()=>{sonDok=Date.now()},{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>denetle());addEventListener('pageshow',()=>denetle());setInterval(denetle,6e5);
  SW.register('sw.js').catch(()=>{});
}
})();
