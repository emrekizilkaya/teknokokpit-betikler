// 01'deki kamera penceresinden üretildi (web/uret.cjs), elle değiştirme.
'use strict';
const TS_OKUYUCU={k:'https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/',
  js:['iife/reader/index.js','456a27a109cfc6019695f19de634e8aac9e92b0b984757036de467a3c4f31057'],
  wasm:['reader/zxing_reader.wasm','98354cd653ca45dd875673c34ab4b0e995672f3eda758d6ab79a1ed8b77811f1']};
let tsOkuyucuSoz=null;
function tsOkuyucu(){
  const al=async([yol,iz])=>{
    const u=TS_OKUYUCU.k+yol;let kap=null,r=null;
    try{kap=await caches.open('ts-okuyucu');r=await kap.match(u);}catch(e){}
    const sakli=!!r;if(!r)r=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Error('indirilemedi');
    const b=await r.arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
    if(h!==iz){try{await kap?.delete(u);}catch(e){}throw Error('parmak izi tutmadı');}
    if(kap&&!sakli)try{await kap.put(u,new Response(b));}catch(e){}
    return b;
  };
  return tsOkuyucuSoz||(tsOkuyucuSoz=(async()=>{
    const [js,wasm]=await Promise.all([tsBetik(TS_OKUYUCU.js),al(TS_OKUYUCU.wasm)]);
    const Z=js;
    await Z.prepareZXingModule({overrides:{wasmBinary:wasm},fireImmediately:true});
    return Z;
  })().catch(e=>{tsOkuyucuSoz=null;throw e;}));
}
// Etikette birkaç kod yan yana durur; yalnız seri numarası alınır (kullanıcı isteği, 2026-12-27: "üsttekini okumasın, elimle kapatmak istemiyorum").
// Parça numarası (Ingenico PN, Verifone Product No / HW ID), IMEI ve adresli QR seri değildir. Biçimler kullanıcının stokundan çıkarıldı.
const TS_PN=/^[A-Z]{3}\d{8}[A-Z]$|^[A-Z]{3}\d{3}-\d\d[A-Z]\d{4}[A-Z]$|^(?:[MH]|LBL)\d{3}-/,
  TS_SERI=/^\d{3}([-*]?)\d{3}\1\d{3}$|^\d{24}$|^\d{16}$|^\d{12}$|^\d{5}[A-Z]{2}\d{8}$|^[A-Z]{2}\d{8}$|^\d[A-Z]\d{6}$|^[A-Z]\d{11}$|^\d{3}[A-Z]{3}\d{6}$/;
// SAP, Ingenico'nun 24 haneli barkodunun son 16 hanesini tutar; karşılaştırma onunla yapılır.
const tsSeriSade=t=>String(t).toUpperCase().replace(/[^0-9A-Z]/g,'').slice(-16);
const tsImei=t=>/^\d{15}$/.test(t)&&[...t].reduce((a,c,i)=>{const n=c*(i%2?2:1);return a+(n>9?n-9:n);},0)%10===0;
const tsStokSeri=()=>new Set((self.tsSeriler?.()||[]).map(tsSeriSade));
// 3: seri · 1: tanınmayan · 0: parça numarası, IMEI ya da başka bilgi
const tsKodTur=(t,stok)=>stok?.has(tsSeriSade(t))?3:/\s|:|\/\//.test(t)||t.length<4||t.length>40||TS_PN.test(t)||tsImei(t)?0:TS_SERI.test(t)?3:1;
// Klavyedeki okuyucunun kuralı: 713-108-114 ve 713108114 → 713*108*114 (SAP'taki yazılışı).
const tsSeriYaz=t=>t.replace(/^(\d{3})[-*]?(\d{3})[-*]?(\d{3})$/,'$1*$2*$3');
// Okunan kodlar → {t,tur,p}. Karekodun içinde alt alta yazan bilgilerden yalnız seri alınır.
function tsKodlar(L,stok){
  return L.filter(r=>r.isValid).map(r=>{
    const S=r.text.split(/[\u0000-\u001f\u007f]+/).map(x=>x.trim()).filter(Boolean),t=S.length>1?S.find(x=>tsKodTur(x,stok)===3)||'':S[0]||'';
    return{t,p:r.position,f:r.format,tur:t?tsKodTur(t,stok):0};
  });
}
// Çerçevedeki kodlardan hangisi: önce seri biçimindekiler, onların içinde çizginin üstündeki. İki ayrı seri varken hiçbiri çizgide değilse seçilmez.
function tsKodSec(K,orta){
  const u=Math.max(0,...K.map(k=>k.tur));if(!u)return{ne:K.length?'degil':'yok'};
  const y=k=>[k.p.topLeft.y,k.p.topRight.y,k.p.bottomLeft.y,k.p.bottomRight.y],ustte=k=>Math.min(...y(k))-4<=orta&&Math.max(...y(k))+4>=orta,uzak=k=>Math.abs(y(k).reduce((a,b)=>a+b)/4-orta);
  const A=K.filter(k=>k.tur===u).sort((a,b)=>uzak(a)-uzak(b)),farkli=new Set(A.map(k=>k.t)).size>1,sec=A.find(ustte)||(!farkli&&u===3?A[0]:null);
  return sec?{ne:'sec',sec}:{ne:farkli?'cok':'cizgi'};
}
const TS_KOD_AYAR={formats:['Code128','Code39','Code93','ITF','Codabar','DataMatrix','QRCode'],tryHarder:true,tryRotate:false,tryInvert:false,maxNumberOfSymbols:8};
// Karanlık ya da soluk görüntüde siyahla beyazın arası açılır; yoksa okuyucu 24 tondan az farkı düz zemin sayar.
function tsKareAc(g){
  const b=g.data,n=b.length/4,H=new Uint32Array(256),ton=j=>(b[j]*77+b[j+1]*150+b[j+2]*29)>>8;
  for(let j=0;j<b.length;j+=4)H[ton(j)]++;
  let a=0,z=255,t=0;for(;a<255&&(t+=H[a])<n*.02;)a++;t=0;for(;z>0&&(t+=H[z])<n*.02;)z--;
  const k=255/Math.max(6,z-a);for(let j=0;j<b.length;j+=4)b[j]=b[j+1]=b[j+2]=(ton(j)-a)*k;
  return g;
}
// Dört satır tek satırda toplanır, yanlar hafifçe yumuşar: çubuklar boyunca çizgiler kalır, karanlığın kumlanması silinir (ölçüm: olağan okumada 0/16 olan karanlık barkodun hepsi okundu).
function tsKareSik(g){
  const w=g.width,h=g.height>>2,b=g.data,o=new ImageData(w,h),q=o.data,F=new Float32Array(w);
  for(let y=0,j=0;y<h;y++){
    F.fill(0);for(let k=0,u=y*16*w;k<4;k++)for(let x=0;x<w;x++,u+=4)F[x]+=b[u]*77+b[u+1]*150+b[u+2]*29;
    // Toplam 4 satır × 256; ayrıntı kaybolmasın diye koyu tonlar üç katına çıkar.
    for(let x=0;x<w;x++,j+=4){q[j]=q[j+1]=q[j+2]=(F[x?x-1:0]+2*F[x]+F[x<w-1?x+1:x])*3/4096;q[j+3]=255;}
  }
  return tsKareAc(o);
}
// Harici kamerayla çekilen fotoğraftan okuma: önce tamamı, çıkmazsa şerit şerit (uzaktan çekilmiş ya da çizik etiket ancak yakından okunuyor), en son aydınlatılmış hali.
async function tsFotoOku(Z,kaynak,W,H,stok){
  const k=Math.min(1,2600/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k),c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(kaynak,0,0,w,h);
  const bak=async(g,ek)=>tsKodlar(await Z.readBarcodes(g,{...TS_KOD_AYAR,...ek}),stok).filter(r=>r.tur);
  const tek=L=>[...new Map(L.map(r=>[tsSeriSade(r.t),r])).values()],iyi=L=>{const s=L.filter(r=>r.tur===3);return tek(s.length?s:L);},var3=L=>L.some(r=>r.tur===3);
  let L=await bak(x.getImageData(0,0,w,h),{tryRotate:true,tryInvert:true});if(var3(L))return iyi(L);
  const b=Math.round(h*.16);
  for(const en of [.5,.8])for(let y=0;y+b<=h;y+=Math.round(b*.5)){
    const e=Math.round(w*en);L=L.concat(await bak(x.getImageData(Math.round((w-e)/2),y,e,b),{tryInvert:y%2===1}));if(var3(L))return iyi(L);
  }
  // Fotoğrafın ortası kendi çözünürlüğünde: küçük barkod küçültülünce çizgileri birbirine karışır.
  if(k<1){const e=Math.min(W,2600),f=Math.min(H,1400);c.width=e;c.height=f;x.drawImage(kaynak,(W-e)/2,(H-f)/2,e,f,0,0,e,f);L=L.concat(await bak(x.getImageData(0,0,e,f),{tryRotate:true}));if(var3(L))return iyi(L);c.width=w;c.height=h;x.drawImage(kaynak,0,0,w,h);}
  L=L.concat(await bak(tsKareSik(x.getImageData(0,0,w,h)),{}));if(var3(L))return iyi(L);
  return iyi(L.concat(await bak(tsKareAc(x.getImageData(0,0,w,h)),{tryRotate:true})));
}
// Canlı flaş düğmesi yalnız ışığı açabilen tarayıcıda çıkar (Chrome, yeni Safari). Firefox'ta kamera flaşı hiç yok (kaynağında `torch` geçmiyor; 162 ve 164, 27.12.2026);
// orada "Harici Kamera" telefonun kendi kamerasını açar (kullanıcı isteği, 2026-12-27: "flaş butonu cidden çalışmıyo… Harici Kamera butonu gibi bişey yap").
function tsKameraIsik(iz,dugme,uyar=()=>{}){
  let destek;
  try{destek=iz.getCapabilities?.().torch;}catch(e){}
  const durum=()=>{try{return iz.getSettings?.().torch;}catch(e){}};
  const varMi=(Array.isArray(destek)?destek.includes(true):destek??(typeof durum()==='boolean'))&&typeof iz.applyConstraints==='function';
  const goster=ac=>{
    dugme.hidden=!varMi;dugme.disabled=false;
    dugme.setAttribute('aria-pressed',ac==null?'mixed':String(ac));
    dugme.setAttribute('aria-label',ac===false?'Flaşı aç':'Flaşı kapat');
    dugme.removeAttribute('data-on');
  };
  goster(varMi&&durum()===true);
  dugme.onclick=async()=>{
    if(!varMi||dugme.disabled||iz.readyState==='ended')return;
    const ac=dugme.getAttribute('aria-pressed')==='false';
    dugme.disabled=true;
    // Tarayıcı bir kısıtı hata vermeden atlayabilir. Kameranın yanıtını kontrol et.
    let kabul=false;
    for(const ayar of [{torch:{exact:ac}},{advanced:[{torch:ac}]}]){
      try{await iz.applyConstraints(ayar);kabul=true;}catch(e){continue;}
      if(iz.readyState==='ended')return;
      if(durum()!==ac)await new Promise(r=>setTimeout(r,240));
      if(iz.readyState==='ended')return;
      if(durum()===ac)return goster(ac);
    }
    if(iz.readyState==='ended')return;
    const son=durum()??(kabul?null:!ac);
    goster(son);
    if(son!==ac)uyar(son===null?'Kamera flaş durumunu bildirmedi.':ac?'Flaş açılamadı. Tekrar dene.':'Flaş kapanmadı. Okuyucuyu kapatabilirsin.');
  };
}
const TS_KAMERA_CSS=`:host{all:initial}
dialog{--m:#98e4c5;--md:#112b24;--t:#eaf5f1;--s:#c3d5d0;--k:#10181bcc;--c:#ffffff30;color-scheme:dark;box-sizing:border-box;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;outline:0;overflow:hidden;background:#000;color:var(--t);font:16px/1.35 system-ui,-apple-system,sans-serif;touch-action:none;overscroll-behavior:contain}
*{box-sizing:border-box}[hidden]{display:none!important}
video,canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.b :is(video,canvas){object-fit:cover}
button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}button:active{opacity:.7}button:focus-visible{outline:3px solid var(--m);outline-offset:2px}
svg{display:block;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.u{position:absolute;z-index:2;top:0;left:0;right:0;display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 12px}
.u b{flex:1;min-width:0;padding:11px 16px;border-radius:18px;background:var(--k);font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.y{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:50%;background:var(--k);border:1px solid var(--c)}.y[aria-pressed=true]{background:var(--m);color:var(--md)}
.h{--r:#fff;position:absolute;left:6%;right:6%;top:40%;height:150px;transform:translateY(-50%);border:4px solid var(--r);border-radius:20px;box-shadow:0 0 0 200vmax #0009}
.h::after{content:"";position:absolute;left:12px;right:12px;top:50%;height:3px;margin-top:-1.5px;border-radius:2px;background:var(--r)}
.h[data-h=degil],.h[data-h=cok]{--r:#ffc56b}.h[data-h=oku],.h[data-h=tamam]{--r:var(--m)}.h[data-h=tamam]{border-width:7px}.h[data-h=tamam]::after{display:none}
.iz{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;stroke-width:3}.iz polygon{fill:#98e4c540;stroke:var(--m)}.iz [data-t="0"]{fill:#ffc56b2e;stroke:#ffc56b;stroke-dasharray:7 6}
.n[data-k=degil]{background:#4a3719;color:#ffd49a}.n[data-k=oku]{background:#1d4637;color:#b8efd5}
/* Okundu ekranı (kullanıcı seçimi B, 2026-12-27): barkodun çevresinde kart; üstü okunan barkodun kendisi, altı ne olduğu. */
.et{position:absolute;z-index:1;left:5%;right:5%;max-width:520px;margin:0 auto;border:4px solid var(--m);border-radius:30px;overflow:hidden;box-shadow:0 0 0 200vmax #0a0f11c4,0 0 44px #98e4c566}
.et .g{padding:18px;background:radial-gradient(90% 120% at 100% 0,#98e4c538,transparent 70%),#10191c}
.et .s1{display:flex;align-items:center;justify-content:space-between;gap:12px}.et strong{min-width:0;font:700 30px/1 system-ui;letter-spacing:.3px;font-variant-numeric:tabular-nums;white-space:nowrap}.et em{font-style:normal;font-weight:800;font-size:1.47em;color:#ffb454}
.et strong[data-u="1"]{font-size:21px;letter-spacing:0}.et strong[data-u="2"]{font-size:15px;letter-spacing:-.2px}
.et .t{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:50%;background:var(--m);color:var(--md)}.et .t svg{width:31px;height:31px;stroke-width:3.2}
.et .s2{display:flex;flex-wrap:wrap;align-items:center;gap:8px 9px;margin-top:16px;font-weight:700;font-size:18px;white-space:nowrap}.et .s2 i{padding:5px 12px;border-radius:15px;color:#fff;font:700 14px/20px system-ui;max-width:100%;overflow:hidden;text-overflow:ellipsis}.et .s2 small{margin-left:auto;color:#b8efd5;font-weight:600;font-size:15px}.et .s2 small[data-d=yok]{margin-left:0;color:var(--s)}.et .s2 small[data-d=supheli]{color:#ffe08a}.et .s2 small[data-d=arizali]{color:#ffb3a8}
@media(prefers-reduced-motion:no-preference){.et{animation:et .2s ease-out}.et .t svg{animation:tk .28s .06s ease-out backwards}}@keyframes et{from{opacity:0;transform:scale(.96)}}@keyframes tk{from{transform:scale(.3)}}
.y[data-on],.d[data-on]{border:2px solid #ffc56b}.q{display:grid;gap:8px;width:100%}.d.g{width:100%}.sr .q{box-sizing:border-box;max-width:560px;padding:0 14px}.sr .a>button{width:calc(100% - 28px);max-width:532px}
@media(min-width:360px){.b .y[data-is=isik]{width:auto;min-width:112px;padding:0 14px;display:flex;align-items:center;justify-content:center;gap:5px;border-radius:18px;font-size:14px;font-weight:650}.b .y[data-is=isik]::after{content:attr(aria-label)}}
/* Peş peşe okutma: altta son okunanlar ve bitirme düğmesi durur, en yenisi büyüktür. */
.sr .h{top:29%;height:136px}.sr .a{padding:0;gap:12px}
.tp{width:100%;max-width:560px;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px));border-radius:26px 26px 0 0;background:#10191c;box-shadow:0 -1px 0 var(--c)}
.tp .r{display:flex;align-items:center;gap:12px;min-height:46px;padding:0 0 0 4px;color:var(--s)}.tp .r+.r{border-top:1px solid #ffffff1c}
.tp .r>div{flex:1;min-width:0}.tp strong{display:block;font:700 17px/1.25 system-ui;font-variant-numeric:tabular-nums;color:var(--t);overflow-wrap:anywhere}.tp em{display:inline-block;font-style:normal;color:#ffb454}
.tp p{display:none;margin:5px 0 0;font:600 15px/1.35 system-ui}.tp p i{display:inline-block;margin-right:7px;padding:2px 9px;border-radius:10px;color:#fff;font:700 13px/18px system-ui}.tp p b{margin-right:7px;color:var(--t)}
.tp .r:first-child{min-height:74px;padding-bottom:10px}.tp .r:first-child strong{font-size:25px}.tp .r:first-child strong[data-u]{font-size:clamp(16px,4.8vw,20px)}.tp .r:first-child p{display:block}
.tp .r>span{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#1d4637;color:var(--m);font:800 19px/1 system-ui}.tp .r:first-child>span{width:44px;height:44px;background:var(--m);color:var(--md)}
.tp .r>span svg{width:60%;height:60%;stroke-width:3}.tp .r:not([data-h=yeni])>span{background:#5a4218!important;color:#ffd49a!important}
.tp .r button{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;color:var(--s)}.tp .r button svg{width:21px;height:21px}
.tp .d{width:100%;margin-top:10px;font-size:17px}
@media(prefers-reduced-motion:no-preference){.tp[data-yeni] .r:first-child>span{animation:tk .28s ease-out}}
.d svg{width:22px;height:22px;flex:none}
.a{position:absolute;z-index:2;left:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;gap:14px;padding:16px 16px calc(22px + env(safe-area-inset-bottom,0px))}
.n{max-width:100%;padding:11px 16px;border-radius:18px;background:var(--k);text-align:center;font-weight:600}.n[data-k=hata]{background:#54272b;color:#ffc9c3}
.s{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px;width:100%}.s>:first-child{justify-self:start}
.c{width:80px;height:80px;border-radius:50%;background:#fff;border:6px solid #000;box-shadow:0 0 0 4px #fff}
.d{display:flex;align-items:center;justify-content:center;gap:8px;min-height:56px;padding:0 20px;border-radius:20px;background:var(--k);border:1px solid var(--c);font-weight:700;text-align:center}.d.m{background:var(--m);color:var(--md);border-color:transparent}
.o{display:grid;grid-template-columns:1fr 1.4fr;gap:10px;width:100%}
@media(orientation:landscape){.h{top:46%;height:34%}}
@media print{:host{display:none!important}}`;
function tsKameraAc(tur,o){
  document.activeElement?.blur?.();
  return new Promise(cevap=>{
    const barkod=tur==='barkod',host=document.createElement('ts-kamera'),kok=host.attachShadow({mode:'open'});
    kok.innerHTML='<style>'+TS_KAMERA_CSS+'</style><dialog'+(barkod?' class="b'+(o.seri?' sr':'')+'"':'')+'><video playsinline muted autoplay></video><canvas hidden></canvas>'+(barkod?'<div class="h" hidden></div><svg class="iz" aria-hidden="true"></svg>':'')+
      '<div class="u"><b></b><button type="button" class="y" data-is="isik" aria-label="Flaş" aria-pressed="false" hidden><svg viewBox="0 0 24 24"><path d="M13 2 5 14h6l-1 8 9-13h-6z"/></svg></button><button type="button" class="y" data-is="kapat" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>'+
      '<div class="a"><div class="n" role="status">Kamera açılıyor…</div>'+(barkod?'<div class="q" hidden></div><button type="button" class="d g" data-is="harici" hidden><svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>Harici Kamera</button><input type="file" accept="image/*" capture="environment" hidden>'+(o.seri?'<div class="tp"><div class="rl"></div><button type="button" class="d" data-is="kapat">Kapat</button></div>':''):'<div class="s" hidden><button type="button" class="d" data-is="dosya">Dosya seç</button><button type="button" class="c" data-is="cek" aria-label="Fotoğraf çek"></button><span></span></div><div class="o" hidden><button type="button" class="d" data-is="tekrar">Tekrar çek</button><button type="button" class="d m" data-is="kullan">Kullan</button></div>')+'</div></dialog>';
    const $=s=>kok.querySelector(s),d=$('dialog'),v=$('video'),tuval=$('canvas'),not=$('.n');$('.u b').textContent=o.ad||(barkod?'Barkod okut':'Fotoğraf çek');
    let akis=null,iz=null,bitti=false,zaman=0,nesil=0,ses=null,disari=false;
    const stok=barkod?tsStokSeri():null,isik=$('[data-is=isik]'),harici=$('[data-is=harici]'),dosya=$('input'),dokunmatik=navigator.maxTouchPoints>0;
    const yaz=(t,k)=>{if(not.textContent!==t)not.textContent=t;not.hidden=!t;not.dataset.k=k||'';};
    const sondur=()=>{nesil++;clearTimeout(zaman);akis?.getTracks().forEach(t=>t.stop());akis=null;};
    const kaldir=()=>{document.removeEventListener('visibilitychange',arka);removeEventListener('pagehide',cik);ses?.close().catch(()=>{});ses=null;if(d.open)d.close();host.remove();};
    const bitir=sonuc=>{if(bitti)return kaldir();bitti=true;sondur();v.srcObject=null;kaldir();cevap(sonuc??null);};
    const cik=()=>bitir(null),arka=()=>{
      if(document.hidden){if(!disari)cik();}
      // Harici kameradan fotoğrafsız dönülür de tarayıcı bunu bildirmezse canlı okuma kendisi sürer.
      else if(disari)setTimeout(()=>{if(disari&&!bitti&&!document.hidden)canli();},2500);
    };
    const bip=(hz,sn)=>{try{if(ses){const g=ses.createGain(),q=ses.createOscillator();q.frequency.value=hz;g.gain.value=.12;q.connect(g).connect(ses.destination);q.start();q.stop(ses.currentTime+sn);}}catch(e){}};
    // Peş peşe okutma: numara çağırana sorulur, kamera açık kalır. o.seri(no) → {hal:'yeni'|'var'|'yok',ad,banka,renk,alt}; o.geri(no) seçimi geri alır; o.say() seçili sayısı.
    let tepsi=[],sonT='',sonG=0,sus=0;
    const tepsiCiz=yeni=>{
      const k=$('.tp'),n=o.say(),y=(e,t,c)=>{const x=document.createElement(e);if(t)x.textContent=t;if(c)x.className=c;return x;};
      k.toggleAttribute('data-yeni',!!yeni);
      $('.rl').replaceChildren(...tepsi.slice(0,3).map(r=>{
        const d=y('div','','r'),i=y('span'),m=y('div'),st=y('strong',r.no.slice(0,-3)),p=y('p');d.dataset.h=r.hal;if(r.no.length>15)st.dataset.u=1;st.append(y('em',r.no.slice(-3)));
        i.innerHTML=r.hal==='yeni'?'<svg viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>':'!';
        if(r.ad)p.append(y('b',r.ad));if(r.banka){const b=y('i',r.banka);b.style.background=r.renk;p.append(b);}if(r.alt)p.append(r.alt);m.append(st,p);d.append(i,m);
        if(r.hal==='yeni'){const x=y('button');x.type='button';x.dataset.is='geri';x.dataset.no=r.no;x.setAttribute('aria-label',r.no+' seçimini geri al');x.innerHTML='<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>';d.append(x);}
        return d;
      }));
      const b=k.querySelector('.d');b.textContent=n?'Bitti · '+n+' seçili':'Kapat';b.classList.toggle('m',!!n);
    };
    const ardisik=t=>{
      let no=tsSeriYaz(t);if(/^\d{24}$/.test(no))no=no.slice(-16);
      const r=o.seri(no)||{hal:'yok'};sonT=t;sonG=performance.now();sus=sonG+1100;
      // Seçilmeyenin satırı yalnız en üstte bir kez durur; seçilenler sırasını korur.
      tepsi=[{...r,no},...tepsi.filter(x=>x.no!==no&&x.hal==='yeni')];tepsiCiz(true);
      const iyi=r.hal==='yeni';$('.h').dataset.h=iyi?'tamam':'degil';yaz(iyi?'Seçildi, sıradaki cihaz':r.hal==='var'?'Bunu zaten seçtin':r.alt||'Listede yok',iyi?'oku':'degil');
      try{navigator.vibrate?.(iyi?[70,40,70]:r.hal==='var'?60:260);}catch(e){}bip(iyi?1760:r.hal==='var'?1175:330,iyi?.11:.24);
      if(iz?.readyState!=='live')ac();
    };
    // Numara hemen verilir; sonuç bir an ekranda kalır, dokununca kapanır.
    const okundu=t=>{
      if(bitti)return;if(o.seri)return ardisik(t);bitti=true;
      // Kamera kapanınca görüntü kaybolmasın diye son kare tuvale alınır.
      const kare=!!(v.srcObject&&v.videoWidth);if(kare)try{tuval.width=v.videoWidth;tuval.height=v.videoHeight;tuval.getContext('2d').drawImage(v,0,0);tuval.hidden=false;}catch(e){}
      try{v.pause();}catch(e){}sondur();
      const no=tsSeriYaz(t);cevap(o.liste?tsSeriSade(no):no);
      try{navigator.vibrate?.([70,40,70]);}catch(e){}
      bip(1760,.11);
      $('.h').hidden=false;$('.iz').replaceChildren();
      // Barkodun olduğu yer açık kalır; altında yalnız stok kaydından bilinen yazar, bilinmeyen uydurulmaz.
      const hr=$('.h').getBoundingClientRect(),n=stok.size?window.tsStokNe?.(no):null,w=document.createElement('div');w.className='et';w.setAttribute('role','status');
      w.innerHTML='<div class="p"></div><div class="g"><div class="s1"><strong></strong><span class="t"><svg viewBox="0 0 24 24" role="img" aria-label="Okundu"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg></span></div><div class="s2" hidden></div></div>';
      const em=document.createElement('em'),st=w.querySelector('strong'),s2=w.querySelector('.s2'),ek=(e,t)=>{const x=document.createElement(e);x.textContent=t;s2.append(x);return x;};
      em.textContent=no.slice(-3);st.append(no.slice(0,-3),em);st.dataset.u=no.length>18?2:no.length>12?1:0;
      if(n){if(n.model)ek('span',n.model);if(n.banka)ek('i',n.banka).style.background=n.renk;ek('small','Stokunda, '+({saglam:'sağlam',supheli:'şüpheli',arizali:'arızalı'}[n.durum]||'türü belli değil')).dataset.d=n.durum;}
      else if(stok.size)ek('small',stok.has(tsSeriSade(no))?'Stokunda var':'Stokunda yok').dataset.d=stok.has(tsSeriSade(no))?'':'yok';
      s2.hidden=!s2.childElementCount;
      if(kare){w.style.top=hr.top+'px';w.querySelector('.p').style.height=hr.height+'px';}else w.style.top='34%';
      $('.h').hidden=true;$('.a').replaceChildren();d.append(w);d.addEventListener('click',kaldir);setTimeout(kaldir,o.sure||1700);
    };
    const hata=t=>{yaz(t,'hata');if(!barkod){$('.s').hidden=false;$('.c').hidden=true;}else{harici.hidden=!dokunmatik;$('.h').hidden=true;$('.iz').replaceChildren();}};
    kok.addEventListener('click',e=>{
      const is=e.target.closest('[data-is]')?.dataset.is;if(!is)return;e.preventDefault();
      if(is==='kapat')cik();
      // Telefonun kamerası iki uygulamada birden açılmaz; önce buradaki kapanır.
      else if(is==='harici'){disari=true;sondur();v.srcObject=null;$('.h').hidden=true;$('.iz').replaceChildren();$('.q').hidden=true;isik.hidden=true;yaz('Flaşı telefonun kamerasında aç, barkodu çek');dosya.value='';dosya.click();}
      else if(is==='sec'){$('.q').hidden=true;okundu(e.target.closest('button').dataset.no);}
      else if(is==='canli')canli();
      else if(is==='geri'){const no=e.target.closest('button').dataset.no;o.geri(no);tepsi=tepsi.filter(x=>x.no!==no);tepsiCiz();}
      else if(is==='dosya')bitir('dosya');
      else if(is==='cek'){
        if(!v.videoWidth)return;tuval.width=v.videoWidth;tuval.height=v.videoHeight;tuval.getContext('2d').drawImage(v,0,0);
        tuval.hidden=false;v.hidden=true;$('.s').hidden=true;$('.o').hidden=false;yaz('Yazılar okunuyor mu?');
      }
      else if(is==='tekrar'){tuval.hidden=true;v.hidden=false;$('.o').hidden=true;$('.s').hidden=false;yaz('');}
      else if(is==='kullan')tuval.toBlob(b=>{if(!b){yaz('Fotoğraf kaydedilemedi, tekrar çek.','hata');return;}bitir(new File([b],o.dosya||'fotograf.jpg',{type:'image/jpeg',lastModified:Date.now()}));},'image/jpeg',.9);
    });
    d.addEventListener('cancel',e=>{e.preventDefault();cik();});
    document.addEventListener('visibilitychange',arka);addEventListener('pagehide',cik);
    document.documentElement.append(host);d.tabIndex=-1;d.showModal();d.focus();
    if(barkod)try{ses=new AudioContext();}catch(e){}
    if(o.seri)tepsiCiz();
    let okuyucu=barkod?tsOkuyucu():null;okuyucu?.catch(()=>{});
    const canli=t=>{disari=false;$('.q').hidden=true;if(t)sus=performance.now()+4500;ac();if(t)yaz(t,'hata');};
    dosya?.addEventListener('cancel',()=>{if(!bitti)canli();});
    dosya?.addEventListener('change',async()=>{
      const f=dosya.files[0];if(!f||bitti)return;disari=false;sondur();v.srcObject=null;$('.h').hidden=true;yaz('Fotoğraf okunuyor…');
      let L=null;
      try{const Z=await(okuyucu=okuyucu.catch(()=>tsOkuyucu())),b=await createImageBitmap(f);L=await tsFotoOku(Z,b,b.width,b.height,stok);b.close?.();}catch(e){}
      if(bitti)return;
      const S=(L||[]).filter(r=>r.tur===3);
      // Listeyle okutmada bir fotoğraftaki bütün seriler sırayla sorulur; seçilen yine alttaki listede görünür.
      if(o.seri&&S.length){for(const r of S.slice(0,8))okundu(r.t);return;}
      if(S.length===1&&L.length===1)return okundu(S[0].t);
      if(!L?.length)return canli(L?'Fotoğrafta seri barkodu bulunamadı. Yaklaşıp yeniden çek.':'Fotoğraf okunamadı. Yeniden dene.');
      yaz(L.length>1?'Birkaç numara çıktı, doğrusunu seç':'Bu numara mı?');
      const q=$('.q'),dg=(t,is,c)=>{const y=document.createElement('button');y.type='button';y.className=c;y.dataset.is=is;y.textContent=t;return y;};
      q.replaceChildren(...L.slice(0,4).map(r=>{const y=dg(tsSeriYaz(r.t),'sec','d m');y.dataset.no=r.t;return y;}),dg('Hiçbiri','canli','d'));q.hidden=false;
    });
    const ac=()=>{const benim=++nesil;yaz('Kamera açılıyor…');navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:barkod?1920:2560},height:{ideal:barkod?1080:1440}}}).then(async s=>{
      if(bitti||benim!==nesil){s.getTracks().forEach(t=>t.stop());return;}
      akis=s;iz=s.getVideoTracks()[0];iz.addEventListener('ended',()=>{if(!bitti&&benim===nesil)hata('Kamera kapandı. Pencereyi kapatıp yeniden aç.');});
      v.srcObject=s;try{await v.play();}catch(e){}
      if(bitti)return;
      tsKameraIsik(iz,isik,t=>{if(!bitti&&benim===nesil&&barkod){sus=performance.now()+4000;yaz(t,'hata');harici.hidden=!dokunmatik;}});
      if(harici)harici.hidden=!dokunmatik||!isik.hidden;
      // Sürekli netleme isteğe bağlıdır; desteklemeyen tarayıcı atlar.
      try{if(iz.getCapabilities?.().focusMode?.includes?.('continuous'))iz.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});}catch(e){}
      if(!barkod){yaz('');$('.s').hidden=false;return;}
      $('.h').hidden=false;if(!(performance.now()<sus))yaz('Barkod okuyucu hazırlanıyor…');
      let Z;try{Z=await okuyucu;}catch(e){if(!bitti)hata('Barkod okuyucu indirilemedi. İnterneti kontrol et ya da klavyedeki okuyucuyla devam et.');return;}
      if(!bitti&&benim===nesil){if(performance.now()>=sus)yaz('Barkodu çizginin üstüne getir');tara(Z,benim);}
    }).catch(e=>{
      if(bitti||benim!==nesil)return;
      hata(/NotAllowed|Security/.test(e?.name)?'Kamera izni verilmedi. Adres çubuğundaki kilit simgesinden bu site için Kamera iznini aç.':/NotFound|Overconstrained/.test(e?.name)?'Kamera bulunamadı.':'Kamera açılamadı. Başka bir uygulama kullanıyor olabilir.');
    });};
    // Çerçevenin yüksekliği, görüntünün bütün genişliği okunur (geniş etiket yanlardan taşsa da okunsun). Aynı numara üst üste iki kez okunmadan kabul edilmez (denetim basamağı olmayan türlerde üç kez);
    // tanınmayan biçimde daha uzun beklenir ki yandaki asıl seri görünebilsin. Ürün barkodu (EAN/UPC) okunmaz.
    function tara(Z,benim){
      const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),cer=$('.h'),cizim=$('.iz');
      let son='',kez=0,ilk=0,sira=0,gordu=performance.now(),bas=gordu;
      const hal=(h,t,k)=>{if(performance.now()<sus)return;cer.dataset.h=h;yaz(t,k);};
      const tur=async()=>{
        if(bitti||benim!==nesil)return;const t0=performance.now();
        try{
          const vr=v.getBoundingClientRect(),hr=cer.getBoundingClientRect(),W=v.videoWidth,H=v.videoHeight;
          if(W&&H&&vr.width){
            const s=Math.max(vr.width/W,vr.height/H),ox=(vr.width-W*s)/2,oy=(vr.height-H*s)/2;
            // Dönüşümlü bakılır: bütün genişlik, ortası kendi çözünürlüğünde (küçük barkod), ters renkli, yan duran barkod. Karanlıkta görüntü aydınlatılır.
            const tip=++sira%4,yakin=tip%2===1&&W>1500,sw=yakin?1200:W,sx=(W-sw)/2,sy=Math.max(0,(hr.top-vr.top-oy)/s),sh=Math.min(H-sy,hr.height/s),k=Math.min(1,1400/sw);
            c.width=Math.round(sw*k);c.height=Math.round(sh*k);x.drawImage(v,sx,sy,sw,sh,0,0,c.width,c.height);
            let g=x.getImageData(0,0,c.width,c.height),dk=1,is=0,m=0;for(let i=0;i<g.data.length;i+=4096){is+=g.data[i]+g.data[i+1]+g.data[i+2];m+=3;}
            if(is/m<80){if(tip<3){g=tsKareSik(g);dk=4;}else tsKareAc(g);}
            const K=tsKodlar(await Z.readBarcodes(g,{...TS_KOD_AYAR,tryInvert:tip===2,tryRotate:tip===3}),stok),S=tsKodSec(K,g.height/2),z=performance.now();
            if(bitti||benim!==nesil)return;
            const n=q=>Math.round(vr.left+ox+(sx+q.x/k)*s)+','+Math.round(vr.top+oy+(sy+q.y*dk/k)*s);
            cizim.innerHTML=K.map(r=>'<polygon data-t="'+(r.tur?1:0)+'" points="'+[r.p.topLeft,r.p.topRight,r.p.bottomRight,r.p.bottomLeft].map(n).join(' ')+'"/>').join('');
            if(S.ne!=='yok')gordu=z;
            // Az önce seçilen cihaz çerçevede durdukça yeniden sayılmaz; çekilip tekrar gösterilirse sorulur.
            if(o.seri&&S.ne==='sec'&&S.sec.t===sonT&&z-sonG<1500){sonG=z;son='';kez=0;}
            else if(S.ne==='sec'){
              const r=S.sec;if(r.t===son)kez++;else{son=r.t;kez=1;ilk=z;}
              hal('oku','Okunuyor, sabit tut','oku');
              if(r.tur===3?kez>=(/39|ITF|Codabar/i.test(r.f)?3:2):kez>=5&&z-ilk>700){okundu(r.t);if(!o.seri)return;son='';kez=0;}
            }else if(S.ne==='degil')hal('degil',K.some(r=>tsImei(r.t))?'Bu IMEI. Seri barkodunu çerçeveye al':'Bu seri numarası değil. Seri barkodunu çerçeveye al','degil');
            else if(S.ne==='cok')hal('cok','Birden çok seri var. Çizgiyi okutacağının üstüne getir','degil');
            else if(S.ne==='cizgi')hal('cok','Çizgiyi barkodun üstüne getir','degil');
            else if(z-gordu>500){
              const karanlik=is/m<45,oner=!isik.hidden&&isik.getAttribute('aria-pressed')==='false';
              isik.toggleAttribute('data-on',karanlik&&oner);harici.toggleAttribute('data-on',karanlik&&!harici.hidden);
              hal('ara',karanlik?(oner?'Burası karanlık, flaşı aç':harici.hidden?'Burası karanlık. Barkodu ışığa tut.':'Burası karanlık. Harici Kamera\'da flaşı aç'):z-Math.max(bas,gordu)>5000?'Okunmuyorsa biraz uzaklaştır, parlamayı azalt':'Barkodu çizginin üstüne getir');
            }
          }
        }catch(e){}
        zaman=setTimeout(tur,Math.max(25,100-(performance.now()-t0)));
      };
      tur();
    }
    ac();
  });
}
function tsBetik([yol,iz]){
  return new Promise((ok,olmadi)=>{
    if(self.ZXingWASM)return ok(self.ZXingWASM);
    const b=document.createElement('script');b.src=TS_OKUYUCU.k+yol;b.crossOrigin='anonymous';b.referrerPolicy='no-referrer';b.integrity='sha256-'+btoa(String.fromCharCode(...iz.match(/../g).map(x=>parseInt(x,16))));
    b.onload=()=>ok(self.ZXingWASM);b.onerror=()=>{b.remove();olmadi(Error('indirilemedi'))};document.head.append(b);
  });
}
