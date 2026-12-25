// Web paneli: ana ekrandan tam ekran açılan sürümün bağlantısı. index.html'in betiğinden önce yüklenir.
// Mac bilgileri şifreleyip gizli nota koyar (09/kanal.py); burada çözülür. Anahtar yalnız Mac'te ve bu telefonda durur, GitHub'a gitmez.
// index.html'e Claude'daki kayıtla aynı biçimde db verir: panel ve islem nottan, ayar bu telefondan okunur.
'use strict';
(()=>{
const API='https://api.github.com',HAM='https://gist.githubusercontent.com/emrekizilkaya/';
const $=s=>document.querySelector(s),al=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},yaz=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const coz64=s=>Uint8Array.from(atob(s.replace(/\s/g,'').replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),yaz64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
const onalti=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),bekle=ms=>new Promise(r=>setTimeout(r,ms));
const tamEkran=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;

/* ---- bağlantı: karekoddaki 64 bayt (iki notun kimliği ve anahtar) ---- */
function ayikla(m){
  const b=(String(m||'').match(/(?:^|[#&]b=)([\w-]{86})(?:$|[&\s])/)||[])[1];if(!b)return null;
  try{const d=coz64(b);return d.length===64?b:null}catch{return null}
}
let bag=null,anahtar=null,hazirla;const hazir=new Promise(r=>hazirla=r);
async function bagla(b){
  const d=coz64(b);anahtar=await crypto.subtle.importKey('raw',d.slice(32),'AES-GCM',false,['encrypt','decrypt']);
  bag={p:onalti(d.slice(0,16)),i:onalti(d.slice(16,32))};hazirla(db);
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
const etag={};let kotu=false; // kotu: GitHub anahtarı kabul edilmiyor
const basliklar=()=>{const t=al('tp-gh');return{Accept:'application/vnd.github+json',...(t&&!kotu?{Authorization:'Bearer '+t}:{})}};
async function oku(id,dosyalar){ // değişmediyse undefined
  const h=basliklar();if(etag[id])h['If-None-Match']=etag[id];
  let r=await fetch(API+'/gists/'+id,{headers:h,cache:'no-store'});
  if(r.status===401&&h.Authorization){kotu=true;delete etag[id];r=await fetch(API+'/gists/'+id,{headers:basliklar(),cache:'no-store'})}
  if(r.status===304)return;
  if(r.ok){const f=(await r.json()).files||{};etag[id]=r.headers.get('etag')||'';return Object.fromEntries(Object.entries(f).map(([k,v])=>[k,v?.content||'']))}
  // Anahtarsız okumada GitHub saatte 60 isteğe izin verir; dolunca beş dakikaya kadar eski olabilen kopya okunur.
  if((r.status===403||r.status===429)&&dosyalar)return Object.fromEntries(await Promise.all(dosyalar.map(async d=>{r=await fetch(HAM+id+'/raw/'+d+'?n='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('GitHub '+r.status);return[d,await r.text()]})));
  throw Error('GitHub '+r.status);
}

/* ---- index.html'in beklediği kayıt ---- */
const veri={panel:null,ayar:al('tp-ayar')||{},islem:null},kim={panel:new Set,ayar:new Set,islem:new Set},durum={t:0,hata:''};
const goster=(a,once)=>{const s={docs:Object.entries(veri[a]||{}).filter(e=>e[1]).map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:!!once}};for(const f of kim[a])f(s)};
const db={
  collection:a=>({onSnapshot(f){kim[a].add(f);if(veri[a])queueMicrotask(()=>kim[a].has(f)&&goster(a));return()=>kim[a].delete(f)}}),
  doc:y=>{const[a,k]=y.split('/');return{
    async set(v){if(a==='ayar'){veri.ayar={...veri.ayar,[k]:v};if(!yaz('tp-ayar',veri.ayar))throw Error('yer yok');return}if(y!=='islem/istek')throw Error('yazılamaz');await istekKoy(v)},
    async delete(){if(a==='ayar'){delete veri.ayar[k];yaz('tp-ayar',veri.ayar)}}}}
};
const BOL=['ozet','stok','nabiz'];let mesgul=false,sonM={};
const coz=async m=>Object.fromEntries(await Promise.all(BOL.map(async k=>[k,sonM[k]===m[k]&&veri.panel?.[k]||await ac(k,m[k])])));
async function panelOku(){
  const n=await oku(bag.p,BOL.map(k=>k+'.txt'));durum.t=Date.now();durum.hata='';if(!n)return;
  const m=Object.fromEntries(BOL.map(k=>[k,n[k+'.txt']||'']));if(BOL.every(k=>m[k]===sonM[k]))return;
  const v=await coz(m);if(!v.ozet||!v.nabiz)return;
  // Beş dakikalık kopya, elimizdekinden eskiyse gösterilmez.
  if((veri.panel?.nabiz?.t||0)>(v.nabiz?.t||0))return;
  sonM=m;yaz('tp-son',m);veri.panel=v;goster('panel');
}
async function islemOku(){
  if(!al('tp-gh')||kotu)return;const n=await oku(bag.i);if(!n)return;
  const[q,d]=await Promise.all(['istek','durum'].map(k=>ac(k,n[k+'.txt']).catch(()=>null)));
  // Az önce yazdığımız istek GitHub'da henüz görünmüyorsa eskisi üstüne yazılmaz.
  veri.islem={istek:yolda&&q?.id!==yolda.id?yolda:q&&yolda&&JSON.stringify(q)!==JSON.stringify(yolda)&&Date.now()-yoldaT<20000?yolda:q,durum:d};goster('islem');
}
let yolda=null,yoldaT=0;
const suren=()=>{const q=veri.islem?.istek,d=veri.islem?.durum;return!!q&&Date.now()-q.t<24e5&&!(d?.id===q.id&&d.d==='bitti')&&!(q.onay==='vazgec'&&d?.id!==q.id)};
async function istekKoy(v){
  if(!al('tp-gh')||kotu){anahtarSor();throw Object.assign(Error('anahtar'),{sessiz:true})}
  const govde=JSON.stringify({files:{'istek.txt':{content:await kilitle('istek',v)}}});
  for(let i=0;;i++){
    const r=await fetch(API+'/gists/'+bag.i,{method:'PATCH',headers:{...basliklar(),'Content-Type':'application/json'},body:govde});
    if(r.ok)break;if(r.status===401||r.status===404){kotu=true;anahtarSor();throw Object.assign(Error('anahtar'),{sessiz:true})}
    if(r.status!==409||i>1)throw Error('GitHub '+r.status);await bekle(800);
  }
  yolda=v;yoldaT=Date.now();veri.islem={...veri.islem,istek:v};delete etag[bag.i];setTimeout(tur,2500);
}
let sonP=0,sonI=0,zam=0;
async function tur(zorla){
  clearTimeout(zam);if(mesgul||document.hidden||!bag)return;mesgul=true;
  const gh=!!al('tp-gh')&&!kotu,s=Date.now();
  try{
    if(zorla===true||s-sonP>=(gh?30000:75000)){sonP=s;await panelOku()}
    if(gh&&(zorla===true||s-sonI>=(suren()?3000:60000))){sonI=s;await islemOku()}
  }catch(e){durum.hata=String(e?.message||e).slice(0,60)}
  finally{mesgul=false;zam=setTimeout(tur,suren()?3000:10000)}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tur(Date.now()-sonP>8000)});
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
function anahtarSor(){
  ekran(`<h1>Telefondan işlem için anahtar</h1><p>Panelden Mac'e istek gönderebilmek için GitHub'dan bir kez anahtar alman gerekir. Panele bakmak için gerekmez.</p>${kotu?'<p class="or">Kayıtlı anahtar artık geçmiyor, yenisini al.</p>':''}<ol><li><a href="https://github.com/settings/tokens/new?scopes=gist&amp;description=TEKNOSER%20Paneli" target="_blank" rel="noopener">GitHub'ın anahtar sayfasını aç</a>. Yalnız <b>gist</b> seçili olsun.</li><li>En alttaki <b>Generate token</b> düğmesine bas, çıkan <b>ghp_</b> ile başlayan metni kopyala.</li><li>Buraya yapıştır.</li></ol><input id="tpg" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ghp_" aria-label="GitHub anahtarı"><button class="btn p" data-tp="gh">Kaydet</button><button class="btn" data-tp="kapat">Vazgeç</button><p class="ht" role="alert"></p>`);
}
async function anahtarKaydet(t){
  if(!/^ghp_\w{30,}$/.test(t))return hata('Anahtar ghp_ ile başlamalı. Metnin tamamını yapıştır.');
  hata('Deneniyor');
  try{
    const r=await fetch(API+'/gists/'+bag.i+'/star',{headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+t},cache:'no-store'}),y=(r.headers.get('x-oauth-scopes')||'').split(',').map(s=>s.trim()).filter(Boolean);
    if(r.status===401)return hata('GitHub bu anahtarı kabul etmedi.');
    if(y.length!==1||y[0]!=='gist')return hata(y.length?'Bu anahtarın yetkisi fazla. Yalnız gist seçili yeni bir anahtar al.':'Anahtarda gist yetkisi yok.');
    const s=await fetch(API+'/user',{headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+t},cache:'no-store'});
    if(s.ok&&(await s.json()).login!=='emrekizilkaya')return hata('Bu anahtar başka bir GitHub hesabının.');
  }catch{return hata('GitHub\'a ulaşılamadı, internetini kontrol et.')}
  kotu=false;yaz('tp-gh',t);ekran('');ayarYaz();tur(true);
}
const saat=t=>new Date(t).toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'});
const kart=()=>`<h2>Bağlantı</h2><div class="c"><span class="w">${durum.t?'Son kontrol '+saat(durum.t):'Henüz bağlanmadı'}</span><p class="l" style="margin:3px 0 10px">${durum.hata?'Bağlantı kurulamadı, yeniden denenecek.':al('tp-gh')&&!kotu?'Yarım dakikada bir yenilenir. Telefondan işlem açık.':'Bir iki dakikada bir yenilenir. Telefondan işlem için anahtar gerekir.'}</p><button class="btn" data-tp="ghac">${al('tp-gh')?'GitHub anahtarını değiştir':'GitHub anahtarı ekle'}</button>${al('tp-gh')?'<button class="btn" style="margin-top:8px" data-tp="ghsil">GitHub anahtarını sil</button>':''}<button class="btn" style="margin-top:8px" data-tp="sil">Bu telefonun bağlantısını sil</button></div><p class="l" style="margin-top:8px">Ayarların bu telefonda saklanır.</p>`;
const ayarYaz=()=>{const e=$('#tpk');if(e)e.innerHTML=kart()};
self.tpWeb={ayar:()=>`<div id="tpk">${kart()}</div>`};
document.addEventListener('click',async e=>{
  const d=e.target.closest('[data-tp]');if(!d)return;const k=d.dataset.tp;
  if(k==='kopya'){try{await navigator.clipboard.writeText(location.origin+location.pathname+'#b='+$('#tp').dataset.b);d.textContent='Kopyalandı'}catch{hata('Kopyalanamadı')}}
  else if(k==='burada')basla($('#tp').dataset.b);
  else if(k==='bagla'){const b=ayikla($('#tpb').value.trim());b?basla(b):hata('Bu bağlantı eksik ya da yanlış. Mac\'teki pencereden yeniden kopyala.')}
  else if(k==='gh')anahtarKaydet($('#tpg').value.trim());
  else if(k==='ghac')anahtarSor();
  else if(k==='ghsil'){yaz('tp-gh',null);kotu=false;ayarYaz()}
  else if(k==='kapat')ekran('');
  else if(k==='sil'){if(d.dataset.emin){for(const x of['tp-bag','tp-son','tp-gh','tp-ayar'])yaz(x,null);location.replace(location.pathname)}else{d.dataset.emin=1;d.textContent='Emin misin? Bir daha bas'}}
});
async function basla(b){
  try{await bagla(b)}catch{return baglantiEkrani()}
  yaz('tp-bag',b);history.replaceState(null,'',location.pathname);ekran('');
  // Önce son bilgiler görünür, sonra yenisi gelir.
  const m=al('tp-son');if(m)try{const v=await coz(m);if(v.ozet&&!veri.panel){veri.panel=v;sonM=m;goster('panel')}}catch{yaz('tp-son',null)}
  tur(true);
}
self.claude={use:k=>k==='db'?hazir:Promise.resolve(null)};
const gelen=ayikla(location.hash),kayitli=ayikla(al('tp-bag'));
// index.html açılışta adresteki bölümü okur; anahtar orada bölüm sanılmasın.
if(gelen&&tamEkran||!gelen&&kayitli){const b=gelen||kayitli;if(gelen)history.replaceState(null,'',location.pathname);basla(b)}
else addEventListener('DOMContentLoaded',()=>gelen?eklemeEkrani(gelen):baglantiEkrani());
// Sayfa açıkken karekod okutulursa Safari yalnız adresin sonunu değiştirir, sayfa yeniden yüklenmez.
addEventListener('hashchange',()=>{const b=ayikla(location.hash);if(b)tamEkran?basla(b):eklemeEkrani(b)});
if('serviceWorker'in navigator&&/^https:|^http:\/\/localhost/.test(location.href))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
