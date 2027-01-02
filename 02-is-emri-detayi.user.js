// ==UserScript==
// @name         TeknoKokpit - İş Emri Detayı
// @namespace    teknodesk-aktar
// @version      6.0.22
// @updateURL    https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/02-is-emri-detayi.user.js
// @downloadURL  https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/02-is-emri-detayi.user.js
// @description  İş emri detay ekranı, banka, malzeme, cihaz, barkod ve kapanış bağlantısı.
// @match        https://teknodesk.teknosergroup.com/*
// @grant        none
// @noframes
// @run-at       document-start
// ==/UserScript==

// Yazı boyutu (yazdırmada ve yazdırma sayfalarında devre dışı, fiş biçimi korunur): TEKNOSER açıkken sayfadaki tüm yazılar %85 boyutunda, zaten küçük olanlar (12 px ve altı) %90 (kullanıcı isteği, 2026-12-27; ortak blok; birden çok betik yüklense de bir kez çalışır, OFF'ta geri alınır).
(function tsFontScale(){
  if(window.__tsFs||/print/i.test(location.pathname))return;window.__tsFs=1;
  const F=0.85,MK='tdk_tab_mode_557',done=new Map(),sheets=new WeakMap(),docs=new WeakSet();
  let active=false,queued=false,printing=false;
  const on=()=>{try{let s=sessionStorage.getItem(MK);const o=window.opener;if(s==null&&o&&!o.closed&&o.location.origin===location.origin)s=o.sessionStorage.getItem(MK);return s!=='off'}catch(e){return true}};
  const scale=v=>{v=String(v||'').trim();let m=/^(-?\d*\.?\d+)(px|rem|pt|vw|vh|vmin|vmax)$/i.exec(v);if(m)return +(/px/i.test(m[2])?m[1]<=12?m[1]*.9:Math.max(10.8,m[1]*F):m[1]*F).toFixed(3)+m[2];if(/^(calc|clamp|min|max)\(/i.test(v)&&!/\d(em|%)|var\(/i.test(v))return 'calc('+v+' * '+F+')';return ''};
  function fix(st){
    const cur=st.getPropertyValue('font-size'),d=done.get(st);if(!cur||(d&&d[2]===cur))return;
    const nv=scale(cur);if(!nv)return;const pr=st.getPropertyPriority('font-size');
    st.setProperty('font-size',nv,pr);done.set(st,[cur,pr,st.getPropertyValue('font-size')]);
  }
  function walk(rules){for(const r of rules){if(r.style)fix(r.style);if(r.cssRules&&!r.style)walk(r.cssRules)}}
  function scan(doc){
    for(const sh of doc.styleSheets){if(sh.ownerNode&&sh.ownerNode.closest&&sh.ownerNode.closest('#tk-progress'))continue;let rs;try{rs=sh.cssRules}catch(e){continue}if(!rs||sheets.get(sh)===rs.length)continue;walk(rs);sheets.set(sh,rs.length)}
    for(const el of doc.querySelectorAll('[style*="font"]'))if(!el.closest('#tk-progress'))fix(el.style);
    for(const f of doc.querySelectorAll('iframe,frame')){try{const d=f.contentDocument;if(d&&d.documentElement)hook(d)}catch(e){}if(!f.__tsFs){f.__tsFs=1;f.addEventListener('load',run)}}
  }
  function revert(){for(const [st,[v,pr,mine]] of done)if(st.getPropertyValue('font-size')===mine)st.setProperty('font-size',v,pr);done.clear()}
  function run(){
    queued=false;tsLast=performance.now();const want=on()&&!printing;
    if(!want){if(active){revert();active=false}return}
    if(!active){active=true;for(const d of [document])sheetsReset(d)}
    try{scan(document)}catch(e){}
    for(const f of document.querySelectorAll('iframe,frame')){try{const d=f.contentDocument;if(d&&d.documentElement)scan(d)}catch(e){}}
  }
  function sheetsReset(){/* OFF→ON dönüşünde tüm kurallar baştan işlenir */for(const sh of document.styleSheets)sheets.delete(sh);for(const f of document.querySelectorAll('iframe,frame')){try{for(const sh of f.contentDocument.styleSheets)sheets.delete(sh)}catch(e){}}}
  let tsLast=0;const kick=()=>{if(queued)return;queued=true;const w=performance.now()<4000?0:tsLast+150-performance.now();if(w>0)setTimeout(()=>requestAnimationFrame(run),w);else requestAnimationFrame(run)};
  // Yalnız yazı boyutu getirebilecek değişiklikte taranır: yeni öğe, yeni biçim metni ya da öğenin kendi yazı boyutu. Sayaç ve kaydırma çubuğu tetiklemez.
  const needs=m=>{if(m.type!=='attributes'){for(const n of m.addedNodes)if(n.nodeType===1||m.target.nodeName==='STYLE')return true;return false}const st=m.target.style,v=st&&st.fontSize;if(!v)return false;const d=done.get(st);return !d||d[2]!==v};
  function hook(doc){if(docs.has(doc))return;docs.add(doc);new MutationObserver(r=>{if(!queued&&r.some(needs))kick()}).observe(doc,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});doc.addEventListener('load',kick,true);const w=doc.defaultView;if(w){w.addEventListener('beforeprint',()=>{printing=true;run()});w.addEventListener('afterprint',()=>{printing=false;kick()})}}
  hook(document);addEventListener('tdk-mode-557',kick);addEventListener('pageshow',kick);addEventListener('focus',kick);kick();
})();

(function () {
'use strict';
// Döngü koruması: bilgilendirme sayfası kısa sürede tekrar tekrar yüklenirse betik bu sayfada 2 dk çalışmaz, site kendi hâliyle kalır.
if(/popupposinfirmation\.aspx$/i.test(location.pathname)){try{const K='ts-info-loop-02',now=Date.now();let o=JSON.parse(sessionStorage.getItem(K)||'{}');if(o.off&&now-o.off<120000)return;const h=(o.h||[]).filter(t=>now-t<12000);h.push(now);if(h.length>=3){sessionStorage.setItem(K,JSON.stringify({off:now}));console.warn('[TEKNOSER] bilgilendirme döngüsü, betik bu sayfada durduruldu');return;}sessionStorage.setItem(K,JSON.stringify({h}));}catch(e){}}
var listPage = /\/SapIsEmriDownloadAndList\.aspx$/i.test(location.pathname) &&
  (!new URLSearchParams(location.search).has('operationtype') ||
   /^pos$/i.test(new URLSearchParams(location.search).get('operationtype')));
function cockpitTabKind(tab,text) {
  var fold=function(v){return String(v||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();};
  if(text!=null)return fold(text);
  var selected=tab&&tab.querySelector('.rtsSelected,[aria-selected="true"]');return selected?fold(selected.textContent):'';
}
function cockpitPrimary(tab){
  if(!tab)return '';
  var li=Array.from(tab.querySelectorAll('.rtsLI')).find(function(n){
    var k=cockpitTabKind(tab,n.textContent);return k&&!/^(dosyalar|harita)/.test(k)&&n.style.display!=='none'&&!n.hidden;
  });
  return li?cockpitTabKind(tab,li.textContent):'';
}
// Scope the preference to this tab and its same-origin task windows.
var modeKey='tdk_tab_mode_557', modeEvent='tdk-mode-557', memoryMode=true;
function modeOwner(){
  try{
    var parent=window.opener;
    if(parent && !parent.closed && parent.location.origin===location.origin &&
       /\/popup\/|\/(?:popup)?isemridetaypos(?:bankalar)?\.aspx$/i.test(location.pathname))return parent;
  }catch(e){}
  return window;
}
function preferredModeOn() {
  try{
    var owner=modeOwner();
    return (owner===window?sessionStorage:owner.sessionStorage).getItem(modeKey)!=='off';
  }catch(e){return memoryMode;}
}
function saveMode(on){
  var owner=modeOwner(),value=on?'on':'off';
  memoryMode=on;
  try{sessionStorage.setItem(modeKey,value);}catch(e){}
  if(owner!==window){
    owner.sessionStorage.setItem(modeKey,value);
    owner.dispatchEvent(new owner.Event(modeEvent));
  }
}
function modeOn() { return detailModeAtOpen === null || detailModeAtOpen === undefined ? preferredModeOn() : detailModeAtOpen; }
if (window.top !== window) return;
function serviceFormPath(path) {
  return /\/popup(?:Print|POS)ServiceForm\.aspx$/i.test(path);
}
var detailRoute = /\/popup\/|\/(?:popup)?isemridetaypos(?:bankalar)?\.aspx$|\/[^/]*bankalar[^/]*\.aspx$/i.test(location.pathname);
if (listPage || !detailRoute || serviceFormPath(location.pathname)) return;
var loginPage = /^\/teknodesk\/login\.aspx$/i.test(location.pathname);
var homePage = /^(?:\/|\/teknodesk(?:\/(?:default|index|home|main|anasayfa|dashboard)\.aspx|\/?)?)$/i.test(location.pathname);
var loginKey = 'tdk_manual_pos_once';
// A user-initiated logout ends the previous login attempt's cooldown.
if(!loginPage && (homePage || listPage)){
  document.addEventListener('click',function(e){
    if(!e.isTrusted || !e.target.closest)return;
    var el=e.target.closest('a,button,[role="menuitem"],[onclick],li');
    if(el && /^(oturumu kapat|oturumdan cikis yap|cikis yap|guvenli cikis|cikis)$/.test(authFold(el.textContent))){
      try{sessionStorage.removeItem('tdk_auto_login_try548');}catch(err){}
    }
  },true);
}
function takeLogin() {
  try {
    var stamp = Number(sessionStorage.getItem(loginKey));
    sessionStorage.removeItem(loginKey);
    return stamp > 0 && Date.now() >= stamp && Date.now() - stamp < 90000;
  } catch (e) { return false; }
}
var fromLoginSubmission = takeLogin();
var detailPopup = /\/(?:popup)?isemridetaypos(?:bankalar)?\.aspx$/i.test(location.pathname);
var botStyle=document.createElement('style');
botStyle.textContent=`
:is([id*="teknobot" i],[class*="teknobot" i],[id*="chatbot" i],[class*="chatbot" i],
[id*="tekno-bot" i],[class*="tekno-bot" i],[aria-label*="teknobot" i],[title*="teknobot" i],
img[src*="teknobot" i],img[src*="chatbot" i],img[src*="robot" i],iframe[src*="teknobot" i],iframe[src*="chatbot" i]),
:is(a,button,div[style*="fixed"]):has(>img:is([src*="teknobot" i],[src*="chatbot" i],[src*="robot" i],[alt*="teknobot" i])){display:none!important}`;
(document.head||document.documentElement).appendChild(botStyle);
// 01 ve 02 bağımsız yüklenir. Geçici pencere ve asıl sayfa aynı göstergeyi kullanır.
// Özet kartı yalnız Durum Detay adımı ekrandayken (dar ekranda) beklenir; diğer adımlarda (Bankalar, Malzemeler...) beklenmez.
function tsNeedSummary(){
  if(!matchMedia('(max-width: 768px)').matches)return false;
  const dd=document.getElementById('ddlDurumDetay_pwDurumDetay'),pd=document.getElementById('pwDurumDetay');
  return !!(dd&&pd&&pd.getClientRects().length&&dd.getClientRects().length);
}
// Üst sabit alanın (başlık + sekmeler + İleri/Geri) alt kenarı: perde bunun altından başlar, üst kısım görünür kalır.
function tsDockBottom(){
  let b=0;
  for(const id of ['tdk-topnav','ctl00_ContentPlaceHolder1_RadTabPos','tdk-quick']){
    const el=document.getElementById(id);if(!el||!el.getClientRects().length)continue;
    const r=el.getBoundingClientRect();if(r.bottom>b&&r.bottom<innerHeight*.6)b=r.bottom;
  }
  b=Math.round(b);
  try{if(b)sessionStorage.setItem('ts-dock-bottom',String(b));}catch{}
  return b;
}
// Silüet: Durum Detay seçilince gelen yeni sayfa hazır olana kadar boş ekran yerine, ekrandaki kutular kendi yerinde soluk durur ve
// üstlerinden ışık geçer (kullanıcı isteği, 2026-12-27; renk ve ışık 01'deki açılışla aynı). Sayfa giderken yalnız kutuların yeri,
// boyu ve köşesi saklanır; yazı saklanmaz. Ölçü ekran enine göre çizilir, sayfa açılınca düğmeler silüetin tam üstüne gelir.
function tsSilOlc(){
  const W=innerWidth,H=innerHeight,k=[],y=[],n=v=>Math.round(v*4)/4,ust=document.documentElement.hasAttribute('data-ts-dock');
  const dolu=c=>c!=='transparent'&&!/,\s*0\)$/.test(c);
  const renk=c=>{const m=(c.match(/[\d.]+/g)||[]).map(Number);return m.length<3?[0,0,0,0]:[m[0],m[1],m[2],m[3]??1];},tam=document.documentElement.clientWidth-2;
  const bak=(e,sabit,kes,zemin)=>{
    if(k.length>70||e.id==='ts-dock-space')return;
    const r=e.getBoundingClientRect();if(!r.width||!r.height){if(getComputedStyle(e).display!=='contents')return;}
    const c=getComputedStyle(e);if(c.visibility!=='visible'||+c.opacity<.1||c.clipPath.startsWith('inset(50%'))return;
    const t=r.top+(sabit?0:scrollY);if(t>H)return;
    const cer=['Top','Right','Bottom','Left'].map(x=>parseFloat(c['border'+x+'Width'])>0&&c['border'+x+'Style']!=='none'&&dolu(c['border'+x+'Color']));
    // Zeminiyle aynı renkteki veya köşeli sarmalayıcılar ile bütün bölümü kaplayan zemin gözle seçilmez, çizilmez.
    const q=renk(c.backgroundColor),ayni=q[3]<.04||q[3]>.6&&zemin&&q.slice(0,3).every((v,i)=>Math.abs(v-zemin[i])<9);if(q[3]>.6)zemin=q;
    if(r.width>20&&r.height>18&&(!ayni&&(parseFloat(c.borderTopLeftRadius)>0||parseFloat(c.borderBottomLeftRadius)>0||sabit)||cer[0]||cer[2])&&!(r.height>H*.5&&(!cer.some(Boolean)||r.left<=1&&r.width>=tam))){
      const kose=[c.borderTopLeftRadius,c.borderTopRightRadius,c.borderBottomRightRadius,c.borderBottomLeftRadius].map(x=>Math.min(parseFloat(x)||0,r.height/2));
      k.push([n(r.left),n(t),n(r.width),n(r.height),kose.map(n),cer.map(Number).join(''),sabit&&r.width>=W-20?c.backgroundColor:'']);
    }
    if(/^(SELECT|INPUT|TEXTAREA|SVG)$/i.test(e.tagName))return;
    // Kapalı açıklamanın gizli satırları gibi taşan yazılar kutunun dışına çizilmez.
    if(c.overflowX!=='visible'||c.overflowY!=='visible')kes=[Math.max(kes[0],r.left),Math.max(kes[1],r.top),Math.min(kes[2],r.right),Math.min(kes[3],r.bottom)];
    for(const d of e.childNodes){
      if(e.tagName==='DETAILS'&&!e.open&&d.tagName!=='SUMMARY')continue;
      if(d.nodeType===1)bak(d,sabit||ust&&/^(tdk-topnav|tdk-quick|ctl00_ContentPlaceHolder1_RadTabPos)$/.test(d.id),kes,zemin);
      else if(d.nodeType===3&&d.data.trim()&&y.length<60){
        const a=document.createRange();a.selectNodeContents(d);
        for(const q of a.getClientRects()){
          const x0=Math.max(q.left,kes[0]),x1=Math.min(q.right,kes[2]),b=q.height*.56,z=q.top+(q.height-b)/2;
          if(x1-x0>8&&q.height>8&&z>=kes[1]&&z+b<=kes[3]+1&&z+(sabit?0:scrollY)<H)y.push([n(x0),n(z+(sabit?0:scrollY)),n(x1-x0),n(b)]);
        }
      }
    }
  };
  const nav=document.getElementById('tdk-topnav'),is=document.getElementById('sap_incident_screen');
  const acik=[0,-1e6,W,1e6];if(nav)bak(nav,true,acik);if(is)bak(is,false,acik);
  return k.length>5?{w:W,k,y}:null;
}
function tsSilCiz(s){
  const acik=jobTheme()!=='dark',el=document.createElement('div'),say=v=>Number.isFinite(+v)?+v:0,u=v=>'calc(var(--u)*'+say(v)+')';
  const yer=b=>'left:'+u(b[0])+';top:'+u(b[1])+';width:'+u(b[2])+';height:'+u(b[3]);
  const kose=b=>';border-radius:'+b[4].map(u).join(' ');
  const icte=(b,L)=>L.some(o=>o!==b&&!o[6]&&o[4].some(v=>v>0)&&o[0]<=b[0]&&o[1]<=b[1]&&o[0]+o[2]>=b[0]+b[2]&&o[1]+o[3]>=b[1]+b[3]&&o[2]*o[3]>b[2]*b[3]);
  const kart=s.k.filter(b=>!b[6]&&b[4].some(v=>v>0)&&b[2]>s.w*.7&&b[3]>56),isik=kart.filter(b=>!icte(b,kart)).slice(0,5);
  el.id='ts-siluet';el.setAttribute('aria-hidden','true');el.style.setProperty('--u','calc(100vw/'+(say(s.w)||360)+')');
  el.innerHTML='<style>#ts-siluet{'+(acik?'--k:#ffffffe0;--n:#15332c0f;--c:#c3d8ce;--i:#15332c1c;--p:#98e4c561':'--k:#ffffff17;--n:#ffffff17;--c:#ffffff24;--i:#ffffff1f;--p:#98e4c52e')+
    ';position:fixed!important;inset:0!important;z-index:2147483640!important;overflow:hidden!important;pointer-events:none!important;display:block!important}'+
    '#ts-siluet i{position:absolute;box-sizing:border-box;display:block;margin:0}#ts-siluet .k{background:var(--k);border:1px solid var(--c)}#ts-siluet .n{background:var(--n)}#ts-siluet .y{background:var(--i);border-radius:7px}'+
    '#ts-siluet .p{overflow:hidden}#ts-siluet .p::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 28%,var(--p) 50%,transparent 72%);transform:translateX(-100%);animation:tsSil 1.7s linear infinite}'+
    '@keyframes tsSil{to{transform:translateX(100%)}}@media(prefers-reduced-motion:reduce){#ts-siluet .p::after{animation:none}}</style>'+
    s.k.map(b=>b[6]?'<i style="'+yer(b)+';background:'+(/^rgba?\([\d., /%]+\)$/.test(b[6])?b[6]:'none')+'"></i>':
      '<i class="k'+(icte(b,s.k)?' n':'')+'" style="'+yer(b)+kose(b)+(/0/.test(b[5])?';border-width:'+[...b[5]].map(x=>x==='1'?'1px':'0').join(' '):'')+'"></i>').join('')+
    s.y.map(b=>'<i class="y" style="'+yer(b)+'"></i>').join('')+isik.map(b=>'<i class="p" style="'+yer(b)+kose(b)+'"></i>').join('');
  document.documentElement.append(el);
  return ()=>el.remove();
}
// Hafif soluklaşma: sayfa görünür kalır, yalnız soluklaşır ve üstte ince bir çizgi akar (orijinal sitedeki gibi). Perde yok.
function tsBusy(on){
  const root=document.documentElement;
  if(!document.getElementById('ts-busy-css')){
    const st=document.createElement('style');st.id='ts-busy-css';
    st.textContent='html[data-ts-busy] #sap_incident_screen{opacity:.72!important;pointer-events:none!important;transition:opacity .12s}'+
      'html[data-ts-busy]::after{content:"";position:fixed;left:0;right:0;top:0;height:3px;z-index:2147483647;background:linear-gradient(90deg,transparent,#2e956f,transparent);background-size:50% 100%;background-repeat:no-repeat;animation:tsbusy .9s linear infinite;pointer-events:none}'+
      '@keyframes tsbusy{from{background-position:-50% 0}to{background-position:150% 0}}@media(prefers-reduced-motion:reduce){html[data-ts-busy]::after{animation:none;background:#2e956f}}';
    (document.head||root).appendChild(st);
  }
  if(on)root.setAttribute('data-ts-busy','');else root.removeAttribute('data-ts-busy');
  return ()=>root.removeAttribute('data-ts-busy');
}
function showJobLoading(doc,message,opts){
  const root=doc.documentElement;
  const host=doc.createElement('div');
  host.id='ts-job-opening';
  // Perde sayfanın temasında açılır; koyuda beyaz parlama olmasın.
  const koyu=jobTheme()==='dark';
  const top=opts&&opts.top>0?Math.round(opts.top):0,part=!!top,silent=!!(opts&&opts.silent);
  host.style.cssText='position:fixed!important;inset:'+top+'px 0 0 0!important;display:grid!important;place-items:'+(part?'start center':'center')+'!important;padding-top:'+(part?'18vh':'0')+'!important;box-sizing:border-box!important;visibility:visible!important;z-index:'+(part?'2147483000':'2147483647')+'!important;overflow:auto!important;background:'+(koyu?'#0f1619':'#edf3f0')+'!important';
  if(part)host.dataset.part='1';
  const panel=host.attachShadow({mode:'open'});
  panel.innerHTML=`<style>
    section{box-sizing:border-box;width:94vw;max-width:420px;overflow-wrap:anywhere;font:650 17px/1.4 system-ui;text-align:center;padding:12px 0;color:${koyu?'#98e4c5':'#17382d'}}
    progress{display:block;width:260px;max-width:70vw;height:10px;accent-color:#2e956f;margin:14px auto 6px}
    b{display:block;font:700 14px system-ui;opacity:.8}
    button{background:transparent;color:inherit;border:1px solid currentColor;border-radius:10px;padding:10px 16px;font:600 16px system-ui;margin-top:10px}
    ${part?'section{font-size:16px} progress{width:min(200px,56vw);height:8px;margin:12px auto}':''}
    ${silent?'section{visibility:hidden}':''}
  </style><section><span role="status">${message||'İş emri açılıyor…'}</span>
  <progress max="100" value="0" aria-label="İş emri yükleniyor"></progress><b></b><button hidden type="button">Sayfayı göster</button></section>`;
  const button=panel.querySelector('button');
  // Yüzde: açılış başlangıcından (liste penceresinde başlar, iş emri sayfasında devam eder) geçen süreye göre ilerler, %95'te bekler.
  const win=doc.defaultView||window;let t0=Date.now();
  try{const v=+win.sessionStorage.getItem('ts-open-t0');if(v&&Date.now()-v<30000)t0=v;else win.sessionStorage.setItem('ts-open-t0',String(t0));}catch(_){}
  const bar=panel.querySelector('progress'),pct=panel.querySelector('b');
  const tick=()=>{const p=Math.min(95,Math.round(95*(1-Math.exp(-(Date.now()-t0)/2500))));bar.value=p;pct.textContent='%'+p;};
  tick();const iv=setInterval(tick,120);
  const slow=setTimeout(()=>{button.hidden=false;},8000);
  function close(){
    clearTimeout(slow);clearInterval(iv);
    host.remove();
  }
  button.onclick=close;
  root.append(host);
  return close;
}
var detailModeAtOpen = detailPopup ? preferredModeOn() : null;
var orderModeKey='tdk_order_mode_559:'+location.pathname+location.search;
if(detailPopup){
  try{
    var orderMode=sessionStorage.getItem(orderModeKey);
    if(orderMode==='off'||orderMode==='on')detailModeAtOpen=orderMode==='on';
  }catch(error){}
}
function authFold(t) { return tsFolded(t,0); }
function tsFoldLabel(t) { return tsFolded(t,1); }
// Aynı kısa etiketler her görünüm turunda yüzlerce kez sadeleştiriliyordu: sonucu saklanır. 1: sondaki ":" de atılır.
function tsFolded(t,label){
  var s=String(t||''),kept=s.length>160?null:(tsFolded.kept||(tsFolded.kept=[new Map(),new Map()]))[label],r=kept?kept.get(s):undefined;
  if(r!==undefined)return r;
  r=s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/\s+/g,' ');
  if(label)r=r.replace(/\s*:\s*$/,'');
  r=r.trim();
  if(kept){if(kept.size>1500)kept.clear();kept.set(s,r);}
  return r;
}
// Arıza tipi seçilmemiş mi? Boş seçenek çoğu zaman "Seçiniz" ve değeri 0 / -1.
function tsFaultEmpty(el){
  const o=el.options[el.selectedIndex];
  return !o || /^(?:lutfen)?(?:seciniz|seciminiz|secim|secin|sec|bos)?$/.test(authFold(o.label||o.text).replace(/[^a-z]/g,''));
}
// Kapattığım işler: betikle kapatılan işin no'su localStorage'a (01 menüsünde listelenir, servis formu bağlantısıyla).
function tsMarkNotClosed(why){
  var no=String((document.querySelector('[id$="inputBildirimNo"]')||{}).value||new URLSearchParams(location.search).get('bildirimno')||'').trim();
  if(!/^\d{6,14}$/.test(no))return;
  try{var n=JSON.parse(localStorage.getItem('ts-not-closed')||'{}')||{},now=Date.now();if(n[no])return;
    Object.keys(n).forEach(function(k){if(!n[k]||now-n[k].t>14*86400000)delete n[k];});
    n[no]={t:now,why:why};localStorage.setItem('ts-not-closed',JSON.stringify(n));
    var m=JSON.parse(localStorage.getItem('ts-closed-mine')||'{}')||{};if(m[no]){delete m[no];localStorage.setItem('ts-closed-mine',JSON.stringify(m));}}catch(e){}
}
// Hem kapanış adımı hem başarı penceresi kullanır; bu yüzden iki bölümün de gördüğü yerde durur.
function appointmentVisible(){
  const type=document.querySelector('select[id$="ddlDurumDetay_pwDurumDetay"]');
  if(/randevu/.test(authFold(type?.selectedOptions[0]?.textContent)))return true;
  return [...document.querySelectorAll('form .controls-panel, form [id*="randevu" i]')].some(el=>
    el.getClientRects().length&&getComputedStyle(el).visibility==='visible'&&
    (/randevu/.test(authFold(el.id))||/^randevu (?:tarih|saat|neden|sebeb)/.test(authFold(el.querySelector('label')?.textContent||el.firstElementChild?.textContent))));
}
// Bu iki sorun nedeninde SAP servis formu istemez, yüklemeyi de reddeder ("İmza gerektirmeyen Sorunlu Kapama Kodu"; kullanıcı isteği, 2026-12-24).
// ts-sorun: iş emrinde seçili neden. ts-formsuz: Kapat'a basıldığı andaki karar; site sayfayı yenileyince seçim silinebilir.
const TS_FORMSUZ=/surekli.*kapali|adres.{0,4}tel.*(?:hatali|eksik)/;
function tsFormless(no,live){
  try{const k=String(no||'').trim().replace(/^0+/,''),done=live?null:sessionStorage.getItem('ts-formsuz:'+k);
    return !!k&&(done===null?TS_FORMSUZ.test(sessionStorage.getItem('ts-sorun:'+k)||''):done==='1');}catch(e){return false;}
}
// Durum Detay'da randevu seçili mi? appointmentVisible ilk ekrandaki eski randevu bilgisini de sayar; düğme adı için kesin seçim gerekir.
function tsDurum(){const t=authFold(document.querySelector('select[id$="ddlDurumDetay_pwDurumDetay"]')?.selectedOptions[0]?.textContent||'');return /^sec/.test(t)?'':t;}
function tsRandevu(){
  const t=tsDurum();
  return t?/randevu/.test(t):!!document.getElementById('ddl_randevunedeni')?.getClientRects().length;
}
// "Servis formu yazdır" yalnız İşi Kapat düğmesinin olduğu adımda durur, iş kapandıktan sonra da yalnız o adımda kalır.
// Başka sayfada çıkmaz: kullanıcı 20.12 ve 26.12'de istemedi, 23.12'deki kapanış düzeltmesi geri getirmişti (test/yazdir.test.cjs).
function tsStep(){for(const p of document.querySelectorAll('[id^="pw"]'))if(p.id!=='pw_gonext'&&p.nodeName==='DIV'&&p.getClientRects().length&&getComputedStyle(p).visibility==='visible')return p.id;return '';}
// Kapanıştan sonra site sayfayı yeniden yükler ve başka adımda açabilir: gerçekten kapanan işte yalnız ilk açılan o adım da sayılır (10 dakika).
let tsLanding='';
function tsPrintHere(no,atEnd,step,locked){
  if(!tsLanding)tsLanding=step;
  if(atEnd)return true;
  if(!step||!tsWasFinished(no))return false;
  try{
    if(step===(sessionStorage.getItem('ts-bitir-adim:'+no)||'pwEksikAriza'))return true;
    const m=(JSON.parse(localStorage.getItem('ts-closed-mine')||'{}')||{})[no],t=+sessionStorage.getItem('ts-bitir:'+no);
    return step===tsLanding&&!!t&&Date.now()-t<600000&&(locked||!!m&&m.src==='kapat');
  }catch(e){return false;}
}
function tsMarkFinish(no){no=String(no||'').trim();if(/^\d{6,14}$/.test(no))try{sessionStorage.setItem('ts-bitir-adim:'+no,tsStep());sessionStorage.setItem('ts-formsuz:'+no.replace(/^0+/,''),tsFormless(no,true)?'1':'0');sessionStorage.setItem('ts-bitir:'+no,String(Date.now()));}catch(e){}}
function tsWasFinished(no){try{if(sessionStorage.getItem('ts-bitir:'+no))return true;const m=JSON.parse(localStorage.getItem('ts-closed-mine')||'{}')||{};return !!(m[no]||m[no.replace(/^0+/,'')]);}catch(e){return false;}}
function tsRememberClosed(no){no=String(no||'').trim();if(!/^\d{6,14}$/.test(no))return;try{var nc=JSON.parse(localStorage.getItem('ts-not-closed')||'{}')||{};if(nc[no]){delete nc[no];localStorage.setItem('ts-not-closed',JSON.stringify(nc));}}catch(e){}try{const m=JSON.parse(localStorage.getItem('ts-closed-mine')||'{}')||{};const name=(document.querySelector('[id$="inputIsyeriAdi"],[id$="input_isyeriadi"]')||{}).value||(m[no]&&m[no].name)||'';const v=s=>String((document.querySelector(s)||{}).value||'').trim();const dd=document.querySelector('select[id$="ddlDurumDetay_pwDurumDetay"]');const durum=dd&&dd.selectedIndex>=0?String(dd.options[dd.selectedIndex].text||'').trim():'';const old=m[no]||{};m[no]={t:Date.now(),src:'kapat',name:String(name).trim().slice(0,80),term:v('[id$="inputTerminalNo"]')||v('[id$="inputTerminalNumarasi"]')||v('[id$="input_terminalno"]')||old.term||'',durum:old.durum||'',printed:old.printed||0,nf:tsFormless(no)?Date.now():-Date.now()};localStorage.setItem('ts-closed-mine',JSON.stringify(m));}catch(e){}}
// Servis formu YENİ SEKMEDE açılır (dokunuşun içinde, gecikmesiz). Engellenirse aynı sekmeye yedek yönlendirme.
// Az önce dokunuşla açıldıysa sitenin ikinci açma isteği yutulur (çift sekme olmasın).
(function tsNewTabServiceForm(){
  const native=window.open;
  const dummy=()=>({closed:false,focus(){},blur(){},close(){}});
  window.__tsOpenServiceForm=function(href){
    window.__tsSfOpened={t:Date.now(),href:href};
    let w=null;try{w=native.call(window,href,'_blank');}catch(e){}
    if(!w){location.assign(href);return dummy();}
    return w;
  };
  window.open=function(u){
    try{
      if(u&&modeOn()&&!/\/SAPIncidentTechinicanClose\.aspx$/i.test(location.pathname)){
        const d=new URL(u,location.href);
        if(d.origin===location.origin&&/\/popup(?:POS|Print)ServiceForm\.aspx$/i.test(d.pathname)){
          const o=window.__tsSfOpened;
          if(o&&Date.now()-o.t<15000)return dummy();
          // Form istemeyen kapanışta ve randevuda site formu kendisi açmaya kalkarsa açılmaz.
          let no='';d.searchParams.forEach((v,k)=>{if(k.toLowerCase()==='bildirimno')no=v.trim();});
          if(tsFormless(no)||tsRandevu())return dummy();
          return window.__tsOpenServiceForm(d.href);
        }
      }
    }catch(e){}
    return native.apply(this,arguments);
  };
})();
const detailEdits=new Map();let tsGenelDolar=false;
function editKey(kind){
  const order=document.querySelector('[id$="inputBildirimNo"]')?.value||location.search;
  return order+'|'+kind;
}
// İş emri de sitenin geri kalanıyla aynı temada açılır (seçimi 01 tutar); 21.12'den beri hep açık renkteydi.
function jobTheme(){try{return localStorage.getItem('teknoser-theme')==='dark'?'dark':'light';}catch(e){return 'light';}}
function startDetailSession(){
if(detailPopup){
  document.documentElement.toggleAttribute('data-job-native',!modeOn());
  if(modeOn())document.documentElement.dataset.tsTheme=jobTheme();
}
const flowDialogs='.tdk-info-panel,.sweet-alert,.swal-modal,.swal2-popup,.modal-content,.tdk-uyari,.ui-dialog,.jconfirm-box,.rwDialog,.rwWindowContent,dialog[open],[role=dialog],[role=alertdialog],[data-ts-current-alert]';
const visible=el=>!!el?.getClientRects().length&&getComputedStyle(el).visibility==='visible'&&!el.closest('[hidden],[aria-hidden=true]');
let tsOrtuTut=()=>{};
const flowBusy=()=>!!window.Sys?.WebForms?.PageRequestManager?.getInstance?.()?.get_isInAsyncPostBack?.();
const successStatus=field=>field?.value==='BŞRL'||authFold(field?.selectedOptions?.[0]?.textContent)==='basarili kapama';
let shortcut=null,shortcutTimer=0;
function cancelShortcut(){
  clearTimeout(shortcutTimer);shortcut=null;
  document.getElementById('ts-files-next')?.removeAttribute('aria-busy');
}
// Sadece kullanıcının başlattığı tek geçiş. Tam yenilemede aynı iş ve aynı adım doğrulanır.
const flowOrder=new URLSearchParams(location.search.toLowerCase()).get('bildirimno');
function armShortcut(kind,until=Date.now()+15000){
  cancelShortcut();
  if(!modeOn()||!['status','files'].includes(kind)||!Number.isFinite(until)||until<=Date.now())return;
  shortcut={kind,until,order:flowOrder};
  const root=document.documentElement;
  let stable=0;
  function check(){
    if(!shortcut||!modeOn()||Date.now()>=until||document.hidden)return cancelShortcut();
    const later=()=>{shortcutTimer=setTimeout(check,90);};
    if(document.readyState!=='complete'||flowBusy()||root.matches('[data-tdk-loading],[data-ts-step-hide],[data-ts-busy],[data-ts-theme-guard]')||document.getElementById('ts-job-opening')){
      stable=0;return later();
    }
    if(root.hasAttribute('data-ts-dialog-cover')||[...document.querySelectorAll(flowDialogs+',.alert-danger,.validation-summary-errors,[role=alert]')].some(el=>visible(el)&&el.textContent.trim()))return cancelShortcut();
    if(visible(document.getElementById('pwBankalar')))return cancelShortcut();
    const pane=document.getElementById({status:'pwDurumDetay',files:'pwGenel'}[kind]);
    if(!visible(pane)||visible(document.getElementById('pwDosyalar'))){stable=0;return later();}
    const dd=pane.querySelector('[id$="ddlDurumDetay_pwDurumDetay"]');
    if(kind==='status'&&!successStatus(dd))return cancelShortcut();
    if(kind==='files'&&(visible(document.getElementById('pwDurumDetay'))||document.querySelector('select[data-job-answer]')?.getClientRects().length))return cancelShortcut();
    const next=document.getElementById('tdk-ileri'),native=document.querySelector('#pw_gonext,.Navigations input.button_skin_next');
    if(!visible(next)||!visible(native)||[next,native].some(b=>b.matches(':disabled,[aria-disabled=true],.aspNetDisabled,[data-off="1"]'))){stable=0;return later();}
    if(visible(document.getElementById('tdk-kapat'))||native.hasAttribute('data-tdk-ghost')||/kapat|bitir|kaydet|tamamla/.test(authFold(native.value||native.textContent)))return cancelShortcut();
    if(++stable<3)return later();
    cancelShortcut();
    if(kind==='files'){
      const invalid=[...pane.querySelectorAll('input:invalid,textarea:invalid,select:invalid,[aria-invalid=true]')].find(visible);
      if(invalid){invalid.focus();invalid.reportValidity?.();return;}
    }
    next.click();
  }
  shortcutTimer=setTimeout(check,100);
}
// Aynı değerin yeniden yazılması da kayıt üretir; gerçek değişiklik olmayan kayıtlar iş başlatmasın (attributeOldValue gerekir).
// Sitenin kaydırma çubuğu (nicescroll) kaydırırken her karede biçim yazar; o da bir şey açmaz ya da kapatmaz.
const tsRail=el=>/^ascrail/.test(el.id||el.parentElement?.id||'');
const tsChanged=m=>m.type!=='attributes'||m.oldValue!==m.target.getAttribute(m.attributeName)&&!(m.attributeName==='style'&&tsRail(m.target));
const activeObserver=fn=>new MutationObserver((...args)=>{if(modeOn())fn(...args)});
// Keep the original WebForms fields and Telerik page view alive during view changes.
const jobInline=new Map(), jobPickers=new Map();
function jobStyle(){
  const el=document.createElement('style');el.dataset.jobSkin='';
  if(detailPopup&&!modeOn())el.media='not all';
  return el;
}
function jobHide(el,priority=''){
  if(!modeOn())return;
  if(!jobInline.has(el))jobInline.set(el,[el.style.display,el.style.getPropertyPriority('display')]);
  if(el.style.display!=='none'||el.style.getPropertyPriority('display')!==priority)el.style.setProperty('display','none',priority);
}
function switchJob(on){
  detailModeAtOpen=on;
  const root=document.documentElement;
  root.toggleAttribute('data-job-native',!on);
  if(on)root.dataset.tsTheme=jobTheme();
  else cancelShortcut();
  if(!on){
    document.querySelectorAll('[data-extra-open] .ts-extra-close').forEach(b=>b.click());
    document.getElementById('tdk-status-dialog')?.close();
    document.querySelectorAll('.ts-shade,.ts-close button').forEach(b=>{if(b.isConnected)b.click()});
    for(const [el,[val,p]] of jobInline)if(el.isConnected&&el.style.display==='none')el.style.setProperty('display',val,p);
    jobInline.clear();
  }
  for(const [el,attrs] of jobPickers){
    if(!el.isConnected){jobPickers.delete(el);continue}
    for(const [k,v] of Object.entries(on?{tabindex:'-1','aria-hidden':'true'}:attrs))v==null?el.removeAttribute(k):el.setAttribute(k,v);
  }
  document.querySelectorAll('style[data-job-skin]').forEach(el=>el.media=on?'all':'not all');
  if(on){scheduleLayout();window.dispatchEvent(new Event('resize'))}
}
function installNativeView(){
  const style=document.createElement('style');
  style.textContent='html[data-job-native] body :is(#ts-files-next,#ts-dosya-alt,#ts-durum,#ts-yrd-sec,#tdk-upload-status,#tk-slips,#tdk-ftype,#tk-reset-detail,.ts-bank-picks,.ts-bfo,#tk-complete,#tk-final-action,#ts-rnd-sla,[data-tdk-qty-one],#tdk-quick,#tdk-hdr,#tdk-ids,#tdk-topnav,#tdk-sla,#tdk-cihaz,#tdk-top,#tdk-call,#tdk-job-summary-v535,#tdk-job-calls-v535,#tdk-job-pins-v535,#tdk-description,#tdk-client-more-v544,#tdk-status-label-v544,#tdk-phones-out,#tdk-saatgir,.tdk-status-trigger,.ts-rare,.ts-extra-btn,.tdk39-notice,.tdk-phone-v544,[data-job-mirror],#ts-detail-notice,#ts-job-update,.tdk35-summary,.tdk35-head,.tdk35-title,.tdk35-auth){display:none!important}';
  document.head.append(style);
}


function stylePortalNotices(){
  var style=jobStyle();
  style.textContent=`
  html body :is(.sweet-alert,.swal2-popup,.modal.show .modal-content,dialog[open]:has(button):not([id^="tdk-"]),[role="alertdialog"]:not([id^="tdk-"])){
    box-sizing:border-box;background:#f3f8f5!important;color:#20362e!important;
    border:1px solid #a8c7ba!important;border-radius:16px!important;box-shadow:0 14px 40px #10291f50!important;
  }
  html body :is(.sweet-alert,.swal2-popup,.modal.show .modal-content,[role="alertdialog"]) :is(h2,p,.swal2-html-container){color:#20362e!important}
  html body :is(.sweet-alert,.swal2-popup,.modal.show .modal-content,[role="alertdialog"]) button:not(.swal2-close){
    min-height:46px!important;min-width:82px!important;border-radius:9px!important;font-weight:700!important;
  }`;
  style.textContent+=`
  html .tdk-info-panel.tdk-info-panel :is(h1,h2,h3,.rwTitle,.swal2-title){font:800 19px/1.25 system-ui!important;margin:6px auto 12px!important;color:#193d30!important}
  html body .tdk-info-panel.tdk-info-panel:is(.sweet-alert,.swal2-popup){width:min(92vw,390px)!important;max-width:92vw!important}
  html body .tdk-info-panel.tdk-info-panel:is(.sweet-alert){margin-left:0!important;left:50%!important;transform:translateX(-50%)!important}
  html .tdk-info-panel.tdk-info-panel :is(.confirm,.swal2-confirm,.rwPopupButton,input[type=submit]){background:#9adfbc!important;color:#163427!important;border:0!important;border-radius:10px!important;min-width:120px!important;min-height:44px!important}
  html body.tdk-info-panel,html body .tdk-info-panel.tdk-info-panel{
    background:#edf8f2!important;color:#17392a!important;box-sizing:border-box!important;padding:16px!important;
    border-radius:15px!important;font:15px/1.5 system-ui!important
  }
  html body .tdk-info-panel.tdk-info-panel :is(h2,h3,p,.rwTitle,.rwAlertMessage,.swal2-html-container,.tdk-info-preview){color:#17392a!important;overflow-wrap:anywhere}
  html .tdk-info-panel .tdk-info-preview{display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:3;
    line-height:1.5!important;max-height:4.5em!important;overflow:hidden!important;cursor:pointer}
  html .tdk-info-panel .tdk-info-toggle:not([hidden]){
    display:block!important;width:100%!important;min-height:44px!important;border:1px solid #8fbda6!important;
    border-radius:10px!important;background:#cfeadb!important;color:#17392a!important;font:700 14px system-ui!important;margin:8px 0!important
  }`;
  // Sayfanın genel açık tema kuralları çok kimlikli; kutu rengi onların üstünde kalsın.
  const mrcBox='#pwYrdMalzemeler'.repeat(9)+' tr[data-ts-mrc]';
  style.textContent+=` 

  html body .tdk-info-panel.tdk-info-panel.tdk-info-panel.tdk-info-panel :is(h1,h2,h3,h4,.rwTitle,.modal-title,.swal-title,.swal2-title,.swal-text,p,.rwAlertMessage,.rwAlertText,.modal-body,.swal2-html-container,.tdk-info-preview):not(button),
  html body.tdk-info-panel.tdk-info-panel :is(h1,h2,h3,h4,p,.rwAlertMessage,.rwAlertText,.tdk-info-preview){
    color:#f7faf9!important;-webkit-text-fill-color:currentColor!important;opacity:1!important;text-shadow:none!important;font:550 16px/1.48 system-ui!important}
  html body .tdk-info-panel.tdk-info-panel.tdk-info-panel.tdk-info-panel :is(h1,h2,h3,h4,.rwTitle,.modal-title,.swal-title,.swal2-title),
  html body.tdk-info-panel.tdk-info-panel :is(h1,h2,h3,h4){
    color:#adffda!important;font:800 clamp(16px,4.6vw,19px)/1.3 system-ui!important}
  html .tdk-info-panel.tdk-info-panel.tdk-info-panel.tdk-info-panel :is(h1,h2,h3,h4,p,.swal-text,.swal2-html-container,.rwAlertMessage,.modal-body) :is(span,b,strong,font,em):not(button *){
    color:inherit!important;opacity:1!important;-webkit-text-fill-color:currentColor!important;font-size:inherit!important}
  html body :is(#tdk-ids#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535){gap:6px!important;min-width:0!important;box-sizing:border-box!important}
  html body :is(#tdk-ids#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535)>button{
    flex:1 1 0!important;display:grid!important;grid-template-columns:minmax(0,1fr)!important;align-content:center!important;text-align:left!important;gap:2px!important;min-width:0!important;container-type:inline-size;
    background:#342b21!important;color:#ffd296!important;border:1px solid #89643a!important;border-left:3px solid #f3b96d!important;border-radius:11px!important;height:44px!important;min-height:44px!important;box-sizing:border-box!important;padding:3px 7px!important;box-shadow:none!important}
  html body :is(#tdk-ids#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535)>button:is(.tdk35-terminal,[data-tdk-pin-type=terminal]){background:#222f3e!important;color:#b8dfff!important;border-color:#476582!important;border-left-color:#85c5fb!important}
  html body :is(#tdk-ids#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535)>button>span{color:inherit!important;font:700 11px/1.12 system-ui!important}
  html body :is(#tdk-ids#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535)>button>strong{color:white!important;font:650 12px/1.2 monospace!important;font-size:clamp(10px,11cqi,15px)!important;white-space:nowrap!important;overflow-x:auto!important;min-width:0!important;scrollbar-width:none;letter-spacing:0!important}
  /* Açık tema: Üye işyeri / Terminal kutuları ters çevirme filtresine bağlı kalmadan kendi açık renkleriyle çizilir (güncelleme anında koyu parlamasın). */
  html[data-ts-theme=light] body :is(#tdk-ids#tdk-ids#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535){filter:none!important;background:transparent!important}
  html[data-ts-theme=light] body :is(#tdk-ids#tdk-ids#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535)>button{filter:none!important;background:#fffaf4!important;color:#7a4a1e!important;-webkit-text-fill-color:#7a4a1e!important;border-color:#d2a06c!important;border-left-color:#c27a32!important}
  html[data-ts-theme=light] body :is(#tdk-ids#tdk-ids#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535)>button:is(.tdk35-terminal,[data-tdk-pin-type=terminal]){background:#f5f9ff!important;color:#2b5c8a!important;-webkit-text-fill-color:#2b5c8a!important;border-color:#8fb6dc!important;border-left-color:#3f86c9!important}
  html[data-ts-theme=light] body :is(#tdk-ids#tdk-ids#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535)>button>strong{color:#1d2a27!important;-webkit-text-fill-color:#1d2a27!important}
  html body #pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen>.controls-panel[data-ts-clock]{
    flex:0 0 calc((100% - 102px)/2)!important;min-width:0!important;max-width:calc((100% - 102px)/2)!important;box-sizing:border-box!important;align-self:flex-start!important}
  html body #pwGenel#pwGenel [data-ts-clock] :is(.controls-items-panel,.RadPicker,.RadInput,.rcTable){box-sizing:border-box!important;float:none!important;width:100%!important;min-width:0!important;max-width:100%!important;margin:0!important}
  html body #pwGenel#pwGenel [data-ts-clock] .rcTable{table-layout:fixed!important}
  html body #pwGenel#pwGenel [data-ts-clock] :is(label:first-child,div:first-child:not(.controls-items-panel):not(.RadPicker)){font:700 clamp(9px,2.6vw,11px)/1.3 system-ui!important;white-space:nowrap!important;display:block;min-height:16px}
  html body #pwGenel#pwGenel [data-ts-clock=start] #tdk-saatgir{display:block!important;clear:both!important;width:100%!important;box-sizing:border-box!important;min-width:0!important;margin:5px 0 0!important;padding:5px 2px!important;font-size:clamp(11px,3vw,13px)!important;white-space:normal!important}
  #ts-job-update{position:fixed!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;pointer-events:none!important;z-index:2147483000!important;width:min(232px,85vw)!important;padding:15px 18px!important;background:#1c2826!important;color:#f6fffb!important;border:1px solid #557266!important;border-radius:16px!important;box-shadow:0 6px 24px #0004!important;text-align:center!important;font:650 14px/1.4 system-ui!important;box-sizing:border-box!important}
  #ts-job-update>div{margin-top:11px;height:3px;background:#3b5149;overflow:hidden;border-radius:3px}
  #ts-job-update>div:before{content:"";display:block;background:#93e6bd;height:100%;width:46%;border-radius:3px;animation:tsJobLine .95s ease-in-out infinite alternate}
  @keyframes tsJobLine{from{transform:translateX(0)}to{transform:translateX(117%)}}
  @media(prefers-reduced-motion:reduce){#ts-job-update>div:before{animation:none;width:100%}}
  html[data-ts-theme=light]:not([data-job-native]) body [data-ts-light-loader] :not(progress,[role=progressbar],[class*=bar i]){
    color:#143628!important;-webkit-text-fill-color:currentColor!important}
  html[data-ts-theme=light]:not([data-job-native]) body [data-ts-light-loader],
  html[data-ts-theme=light]:not([data-job-native]) body #ts-job-update#ts-job-update{
    background:#fff!important;color:#143628!important;border-color:#9fcdb6!important;-webkit-text-fill-color:currentColor!important;filter:none!important;
    box-shadow:0 4px 16px #1436281a!important}
  html[data-ts-theme=light]:not([data-job-native]) body :is(.raDiv,.blockOverlay,.modalBackground,.RadAjax .raColor,[data-ts-light-veil]){
    background-color:rgba(228,241,236,.55)!important;opacity:1!important}
  /* Açık tema ters çevirme filtresiyle çalışır: geçişte panellere açık zemin vermek filtre altında siyaha dönüyordu.
     Geçiş sırasında zemin değiştirilmez (normal hâli korunur), yalnız geçiş efekti kapatılır. */
  html[data-ts-theme=light]:not([data-job-native]):is([data-tdk-nav],[data-tdk-loading],[data-ts-job-shell]) body
    :is(#sap_incident_screen,#pwGenel,#pwDurumDetay,#pwMalzemeler,#pwYrdMalzemeler,#pwBankalar,#pwDosyalar){
    transition:none!important}
  html[data-ts-theme=light] body #ts-job-update>div{background:#cfe6da}
  /* Koyu tema: sitenin yükleme perdeleri siyah parlamasın; sekme/adım geçişinde zemin koyu yeşil kalsın. */
  html:not([data-ts-theme=light]):not([data-job-native]) body :is(.raDiv,.blockOverlay,.RadAjax .raColor){
    background-color:rgba(18,41,36,.22)!important;opacity:1!important}
  html:not([data-ts-theme=light]):not([data-job-native]):is([data-tdk-nav],[data-tdk-loading],[data-ts-job-shell]) body
    :is(#sap_incident_screen,#pwGenel,#pwDurumDetay,#pwMalzemeler,#pwYrdMalzemeler,#pwBankalar,#pwDosyalar){
    background:var(--step-bg,#142129)!important;transition:none!important}
  html[data-ts-theme=light],html[data-ts-theme=light] body,html[data-ts-theme=light] body :is(#wrapper,#form1,#page-wrapper){background:#edf3f0!important;background-image:none!important}
  html[data-ts-theme=light] body #tdk-kart-btn{background:linear-gradient(#fff,#e3efe9)!important;color:#17332b!important;box-shadow:0 3px 12px #1a3a2a33,inset 0 0 0 1px #9fcdb6!important}
  html[data-ts-theme=light] body #ts-job-update>div:before{background:#2f9e6c}
  html[data-ts-theme=light] body #tdk-status-dialog#tdk-status-dialog::backdrop{background:rgba(20,40,30,.12)!important}
  html[data-ts-theme=light] body :is(.rwOverlay,.rwModalBackground,.TelerikModalOverlay){background:rgba(20,40,30,.12)!important;opacity:1!important}

  html[data-tdk-files-active] body #tdk-quick#tdk-quick>div>button:is(#tdk-geri,#tdk-ileri){display:none!important}
  html[data-tdk-files-active] body #tdk-quick#tdk-quick>div>button#tdk-term{grid-column:1/-1!important;width:100%!important;max-width:none!important;flex:1!important}
  html body.tdk-info-panel,html body .tdk-info-panel.tdk-info-panel.tdk-info-panel{
    background:#20282b!important;border:1px solid #40544f!important;border-top:3px solid #89dab5!important;
    color:#f2f7f5!important;border-radius:17px!important;padding:18px!important;box-shadow:0 14px 38px #0005!important;
    font:15px/1.5 system-ui!important;overflow-wrap:anywhere}
  html body .tdk-info-panel.tdk-info-panel.tdk-info-panel:is(.sweet-alert,.swal2-popup,.swal-modal,.modal-content){
    width:min(390px,92vw)!important;max-height:86vh!important;overflow:auto!important}
  html body .tdk-info-panel.tdk-info-panel.tdk-info-panel.sweet-alert{top:50%!important;margin:0!important;transform:translate(-50%,-50%)!important}
  html .tdk-info-panel.tdk-info-panel.tdk-info-panel :is(h1,h2,h3,h4,.rwTitle,.modal-title,.swal-title,.swal2-title){color:#a4edcb!important;font:800 16px/1.35 system-ui!important;margin:0 0 10px!important;letter-spacing:.4px}
  html .tdk-info-panel.tdk-info-panel.tdk-info-panel :is(.swal-text,p,.rwAlertMessage,.modal-body,.swal2-html-container,.tdk-info-preview){color:#e4ece9!important;font:15px/1.5 system-ui!important;margin:0!important}
  html .tdk-info-panel.tdk-info-panel.tdk-info-panel :is(.modal-footer,.swal-footer,.swal2-actions,.sa-button-container){padding:14px 0 0!important;border:0!important;margin:0!important;text-align:center!important}
  html .tdk-info-panel.tdk-info-panel.tdk-info-panel [data-ts-answer]{border:1px solid #52645f!important;border-radius:11px!important;min-height:44px!important;min-width:min(94px,30vw)!important;padding:8px 15px!important;margin:4px!important;font:750 15px system-ui!important;background:#364441!important;color:#f5fbf8!important;box-shadow:none!important}
  html .tdk-info-panel.tdk-info-panel.tdk-info-panel [data-ts-answer="evet"]{background:#f59881!important;color:#371d16!important}
  html .tdk-info-panel.tdk-info-panel.tdk-info-panel [data-ts-answer="kapat"]{background:#98dfbb!important;color:#112e22!important;min-width:min(180px,60vw)!important}
  html body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler tr[data-ts-row="unused"],
  html body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler table:not([data-ts-open])>tbody>tr[data-ts-row="rare"]:not([data-ts-dolu]),
  html body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler table[data-ts-open]>tbody>tr:not([data-ts-row="rare"]){display:none!important}
  html body #pwYrdMalzemeler#pwYrdMalzemeler table[data-ts-open][data-tk-material]{position:fixed!important;inset:12vh 0 auto!important;margin:auto!important;width:min(94vw,540px)!important;max-height:76vh!important;overflow:auto!important;overscroll-behavior:contain;z-index:2147483001!important;background:#1d2524!important;border:1px solid #53685d!important;border-radius:16px!important;padding:7px!important;box-sizing:border-box!important}
  html body #pwYrdMalzemeler button.ts-rare{display:block!important;width:100%!important;min-height:44px!important;border:1px solid #557265!important;color:#b5f3d5!important;background:#253d35!important;border-radius:11px!important;font:700 14px system-ui!important;margin:5px 0!important}
  html body #pwYrdMalzemeler table[data-ts-open]>caption.ts-close{display:block!important;position:sticky;top:0;z-index:4;background:#1d2524!important;width:100%!important;height:auto!important}
  html body #pwYrdMalzemeler .ts-shade{position:fixed!important;inset:0!important;background:#080f13bf!important;z-index:2147483000!important}
  /* Adaptör satırı belirgin (renkli zemin, kalın sol şerit). */
  html body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-adapter]{background:#1f5240!important;border:1px solid #7fe3b4!important;border-left:6px solid #7fe3b4!important;box-shadow:0 0 0 1px #7fe3b433 inset!important}
  html[data-ts-theme=light]:not([data-job-native]) body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-adapter]{background:#dff3e8!important;border:1px solid #4fae84!important;border-left:6px solid #1f8a5c!important}
  html[data-ts-theme=light]:not([data-job-native]) body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-adapter]>td:first-child{color:#0b5d40!important;-webkit-text-fill-color:#0b5d40!important}
  html[data-ts-theme=light]:not([data-job-native]) body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-adapter]>td:first-child:before{color:#1f8a5c!important}
  /* Malzeme Saha işinde kurulan MRC kutusu tümüyle sarı (iş emri sayfası hep açık temadadır). */
  html:not([data-job-native]) body ${mrcBox}{background:#ffd873!important;border:2px solid #b97d0e!important;box-shadow:none!important}
  html:not([data-job-native]) body ${mrcBox}>td[data-tdk-yrd-cell]{color:#3d2a00!important;-webkit-text-fill-color:#3d2a00!important}
  html:not([data-job-native]) body ${mrcBox}>td :is(button.tdk-status-trigger,input[type=text],input[type=number]){background:#fffaf0!important;border-color:#b97d0e!important;color:#2f2000!important;-webkit-text-fill-color:#2f2000!important}
  html:not([data-job-native]) body ${mrcBox}>td button[data-tdk-qty-one]{background:#6b4700!important;border-color:#6b4700!important;color:#ffe9b3!important;-webkit-text-fill-color:#ffe9b3!important}
  /* Açık tema: Diğer malzemeler penceresi. */
  html[data-ts-theme=light]:not([data-job-native]) body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler table[data-ts-open][data-tk-material]{background:#f4f8f6!important;border-color:#b9d6cb!important;filter:none!important}
  html[data-ts-theme=light]:not([data-job-native]) body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler table[data-ts-open]>caption.ts-close{background:#f4f8f6!important}
  html[data-ts-theme=light]:not([data-job-native]) body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler table[data-ts-open] button.ts-rare{background:#e3f4ec!important;color:#0b6249!important;border-color:#5fae8e!important}
  html[data-ts-theme=light]:not([data-job-native]) body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler table[data-ts-open]>tbody>tr{background:#fff!important;border:1px solid #cfe0d9!important;color:#17332e!important}
  html[data-ts-theme=light]:not([data-job-native]) body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler table[data-ts-open]>tbody>tr>td{color:#17332e!important;-webkit-text-fill-color:#17332e!important}
  html[data-ts-theme=light]:not([data-job-native]) body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler table[data-ts-open]>tbody>tr>td[data-tdk-yrd-cell]:before{color:#4a6a62!important;-webkit-text-fill-color:#4a6a62!important}
  html[data-ts-theme=light]:not([data-job-native]) body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler table[data-ts-open] [data-tdk-qty-one]{background:#e8a07f!important;color:#3a1a0c!important}
  html[data-ts-theme=light] body #pwYrdMalzemeler .ts-shade{background:#0e1a1466!important}
  /* Eksik/Arızalı: seyrek kalemler "Diğer"de (işaretli olan her zaman görünür). */
  html body #pwEksikAriza#pwEksikAriza#pwEksikAriza:not([data-ts-ek-open]) tr[data-ts-ek-more]:not(:has(input:checked)){display:none!important}
  html body #pwEksikAriza#pwEksikAriza#pwEksikAriza button.ts-ek-more{display:block!important;width:100%!important;min-height:44px!important;margin:6px 0!important;border:1px solid #557265!important;border-radius:11px!important;background:#253d35!important;color:#b5f3d5!important;font:700 14px system-ui!important}
  html[data-ts-theme=light] body #pwEksikAriza#pwEksikAriza#pwEksikAriza button.ts-ek-more{background:#e3f4ec!important;color:#0b6249!important;border-color:#5fae8e!important}
`;
  (document.head||document.documentElement).appendChild(style);
}
if(modeOn())stylePortalNotices();
function nativeJobBusy(value){
  return /^islem yapiliyor(?:\s*(?:\.\s*\.\s*\.|…))?$/.test(authFold(value));
}
if(detailPopup && modeOn() && /\/(?:popup)?isemridetaypos\.aspx$/i.test(location.pathname)){
  const style=jobStyle();
  style.textContent='html body [data-ts-native-busy][data-ts-native-busy]{display:none!important}';
  (document.head||document.documentElement).appendChild(style);
  const excluded='script,style,noscript,textarea,button,a,input,select,label,dialog,[role=dialog],[role=alertdialog],.sweet-alert,.swal2-popup,.tdk-info-panel,#tk-progress,#ts-job-update,#ts-detail-notice';
  function check(el){
    if(!el||!el.isConnected)return;
    if(!el.matches('[data-ts-native-busy]')&&el.closest(excluded))return;
    if(el.closest(excluded)||!nativeJobBusy(el.textContent)||el.querySelector('input,select,textarea,button,a,[role=button],table,form')){
      el.removeAttribute('data-ts-native-busy');return;
    }
    el.toggleAttribute('data-ts-native-busy',true);
  }
  function inspect(node){
    const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    let text=node.nodeType===3?node:walk.nextNode();
    while(text){
      if(text.length<=90&&/[iİ]şlem/i.test(text.data)){
        let el=text.parentElement;
        for(let n=0;el&&n<3&&!el.matches('html,body,form');n++,el=el.parentElement){
          if(el.matches(excluded))break;
          if(nativeJobBusy(el.textContent)){check(el);break;}
          if(el.childElementCount>4||el.textContent.length>90)break;
        }
      }
      text=walk.nextNode();
    }
  }
  const observer=new MutationObserver(records=>{
    for(const r of records){
      const target=r.target.nodeType===3?r.target.parentElement:r.target;
      const marked=target?.closest?.('[data-ts-native-busy]');
      if(marked)check(marked);
      if(r.type==='characterData')inspect(r.target);
      else for(const node of r.addedNodes)if(node.isConnected)inspect(node);
    }
  });
  observer.observe(document,{subtree:true,childList:true,characterData:true});
  inspect(document);
}


(function improveMaterialMenus(){
  if(!detailPopup||!modeOn())return;
  var scope='#pwMalzemeler,#pwYrdMalzemeler,#pwCihaz,#pwEksikAriza';
  var style=jobStyle();
  style.textContent=`
html body :is(#pwMalzemeler,#pwYrdMalzemeler) :is(tr[data-tdk551-material-row],tr[data-tdk-yrd-row]){
  background:#394941!important;border-color:#63796c!important;
}
html body #pwMalzemeler tr[data-tdk551-material-row]>td[data-tdk-material-wide]{grid-column:1/-1}
html body #pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk-serial-line]{grid-template-columns:minmax(0,1fr) auto auto!important;align-items:end}
html body #pwMalzemeler tr[data-tdk-serial-line]>td[data-tdk551-material-cell]{grid-column:1/-1}
html body #pwMalzemeler tr[data-tdk-serial-line]>td[data-tdk-serial-slot="field"]{grid-column:1;grid-row:2}
html body #pwMalzemeler tr[data-tdk-serial-line]>td[data-tdk-serial-slot="edit"]{grid-column:2;grid-row:2}
html body #pwMalzemeler tr[data-tdk-serial-line]>td[data-tdk-serial-slot="delete"]{grid-column:3;grid-row:2}
html body #pwMalzemeler tr[data-tdk-serial-line]>td[data-tdk-serial-slot]:not([data-tdk-serial-slot="field"]){white-space:nowrap!important}
html body #pwMalzemeler tr[data-tdk-serial-line]>td[data-tdk-serial-slot]:not([data-tdk-serial-slot="field"]) :is(button,input[type=image],input[type=button],a){
  min-width:44px!important;min-height:44px!important;
}
html body #pwMalzemeler tr[data-tdk551-material-row]>td[data-tdk-material-action] :is(input,button,a){
  box-sizing:border-box!important;min-width:52px!important;min-height:48px!important;border-radius:9px!important;background:#51675b!important;
}
html body #pwYrdMalzemeler tr[data-tdk-adapter]{border-left:4px solid #9bd9b4!important;background:#40594b!important}
html body #pwYrdMalzemeler tr[data-tdk-yrd-row]:not([data-tdk-adapter]){
  background:#2c2d2a!important;border-color:#484943!important;
}
html body #pwYrdMalzemeler tr[data-tdk-yrd-row]{
  grid-template-columns:minmax(0,1.4fr) minmax(165px,.95fr) minmax(155px,1.1fr)!important;
  align-items:end;gap:6px 8px!important;margin:3px 4px!important;padding:7px 8px!important;
}
html body #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="name"]{grid-column:1/-1!important;grid-row:1!important}
html body #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="material"]{grid-column:1!important;grid-row:2!important}
html body #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="quantity"]{grid-column:2!important;grid-row:2!important}
html body #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="condition"]{grid-column:3!important;grid-row:2!important}
html body #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="validation"]:has(img,input[type=image],[role=alert],.validator,[id*=validator i]){display:none!important}
@media(max-width:560px){
 html body #pwYrdMalzemeler tr[data-tdk-yrd-row]{grid-template-columns:minmax(0,1fr) minmax(138px,.85fr)!important}
 html body #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="material"]{grid-column:1/-1!important;grid-row:2!important}
 html body #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="quantity"]{grid-column:1/-1!important;grid-row:3!important}
 html body #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="condition"]{grid-column:1/-1!important;grid-row:4!important}
}
html body #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="quantity"]:has(>[data-tdk-qty-one]):not([hidden]):not([style*="display:none"]):not([style*="display: none"]){
  display:grid!important;grid-template-columns:minmax(0,1fr) 68px;gap:0 6px;align-items:end;
}
html body #pwYrdMalzemeler td[data-tdk-yrd-cell="quantity"]::before{grid-column:1/-1}
html body #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-quiet-icon]{display:none!important}
html body #pwYrdMalzemeler td[data-tdk-yrd-cell="name"] :is(img,input[type=image]):not([alt*="adapt" i]){display:none!important}
html body #pwYrdMalzemeler tr[data-tdk-yrd-row] [data-tdk-qty-one]{
  margin:0!important;padding:0 3px!important;background:#d68161!important;color:#251c19!important;white-space:nowrap!important;
}
html body #pwYrdMalzemeler [data-tdk-qty-one]{margin:5px 0 0;width:100%;min-height:44px;border:1px solid #df9679;border-radius:8px;background:#d68161;color:#251c19;font:750 14px system-ui}
html body .rcbSlide[data-tdk-centered-combo]{
  position:fixed!important;inset:50% auto auto 50%!important;transform:translate(-50%,-50%)!important;
  z-index:2147483630!important;width:min(92vw,460px)!important;height:auto!important;max-height:78dvh!important;
  padding:0!important;box-sizing:border-box!important;border:1px solid #8eaa9d!important;border-radius:14px!important;
  background:#edf5f0!important;box-shadow:0 14px 40px #162e2655!important;overflow:hidden!important;
}
html body .rcbSlide[data-tdk-centered-combo] :is(.RadComboBoxDropDown,.rcbScroll,.rcbList){
  width:100%!important;max-width:100%!important;box-sizing:border-box!important;background:#edf5f0!important;
  border:0!important;box-shadow:none!important;animation:none!important;transition:none!important;
}
html body .rcbSlide[data-tdk-centered-combo] .RadComboBoxDropDown{
  position:relative!important;top:0!important;left:0!important;height:auto!important;padding:0!important;
}
html body .rcbSlide[data-tdk-centered-combo] .rcbScroll{height:auto!important;max-height:72dvh!important;overflow-y:auto!important;overscroll-behavior:contain}
html body .rcbSlide[data-tdk-centered-combo] .rcbList li{
  box-sizing:border-box!important;min-height:44px!important;padding:11px 14px!important;background:#edf5f0!important;color:#243b32!important;white-space:normal!important;overflow-wrap:anywhere
}
html body .rcbSlide[data-tdk-centered-combo] .rcbList :is(.rcbHovered,.rcbSelected,:hover){background:#c3e3d1!important;color:#1d392c!important}
html body .rcbSlide[data-tdk-centered-combo] .rcbList .rcbDisabled{color:#65776e!important}
html body #tdk-quick #tdk-kapat[data-tdk-aux-finish]{background:#a9dfbb!important;color:#183a29!important;grid-column:1/-1}
`;
  (document.head||document.documentElement).appendChild(style);
  function markCombo(target){
    var combo=target.closest('.RadComboBox');
    if(!combo||!combo.id||!combo.closest(scope))return;
    var dropdown=document.getElementById(combo.id+'_DropDown');
    var slide=dropdown&&dropdown.closest('.rcbSlide');
    if(slide)slide.setAttribute('data-tdk-centered-combo','');
  }
  ['focusin','pointerdown','keydown','click'].forEach(function(type){
    document.addEventListener(type,function(event){
      if(event.target.closest)markCombo(event.target);
    },true);
  });
  document.addEventListener('click',function(event){
    var button=event.target.closest&&event.target.closest('[data-tdk-qty-one]');
    if(!button)return;
    var field=button.parentElement.querySelector('input:is([type=number],[type=text]):not([hidden]):not([type=hidden])');
    if(!field||field.matches(':disabled,[readonly]')||!field.getClientRects().length)return;
    var widget=field.id&&window.$find&&window.$find(field.id.replace(/_text$/,''));
    var min=widget&&typeof widget.get_minValue==='function'?widget.get_minValue():field.min;
    var max=widget&&typeof widget.get_maxValue==='function'?widget.get_maxValue():field.max;
    var value=Number(field.value)===1?0:1;
    if((min!=null&&min!==''&&Number(min)>value)||(max!=null&&max!==''&&Number(max)<value))return;
    if(widget&&typeof widget.set_value==='function'){widget.set_value(value);field.dispatchEvent(new CustomEvent('tk-amount',{bubbles:true}));return;}
    field.value=String(value);
    field.dispatchEvent(new Event('input',{bubbles:true}));
    field.dispatchEvent(new Event('change',{bubbles:true}));
  });
})();


if (!listPage && !modeOn()) {
  if (detailPopup) {
    var nativeOnly = function () { ready(true); };
    if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',nativeOnly,{once:true});
    else nativeOnly();
  }
  return;
}
// Applies before the parser paints the legacy navigation, including full postbacks.
if(detailPopup && /\/(?:popup)?isemridetaypos\.aspx$/i.test(location.pathname) && modeOn()){
  const skin=jobStyle();
  const lightPane='html[data-ts-theme=light]:not([data-job-native]) body ';
  const parts=lightPane+':is(#pwYrdMalzemeler,#pwEksikAriza)';
  const aux=lightPane+'#pwYrdMalzemeler#pwYrdMalzemeler';
  const fault=lightPane+'#pwEksikAriza#pwEksikAriza';
  skin.textContent=`@media screen{
    /* Yeni WebForms panelleri ilk kareden itibaren açık. Renkli eylemler ve uyarılar korunur. */
    html[data-ts-theme=light]:not([data-job-native]){color-scheme:light;background:#edf3f0!important}
    html[data-ts-theme=light]:not([data-job-native]) body{background:#edf3f0!important;color:#17332b!important}
    html[data-ts-theme=light]:not([data-job-native]) body #sap_incident_screen,
    html[data-ts-theme=light]:not([data-job-native]) body #sap_incident_screen :is(#pwGenel,#pwDurumDetay,#pwDosyalar,#pwBankalar,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza){
      background:#f1f6f5!important;color:#17332b!important;border-color:#c9d8d1!important}
    html[data-ts-theme=light]:not([data-job-native]) body :is(#pwGenel,#pwDurumDetay,#pwDosyalar,#pwBankalar,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza)
      :is(#sapscreenpanel_container_RMPsapscreen,.controls-panel,.controls-items-panel,.RadPicker,.RadInput,.rcInputCell,tr[data-tdk-bank-row],tr[data-tdk551-material-row],tr.tk-file){
      background:#fff!important;color:#17332b!important;border-color:#c9d8d1!important}
    html[data-ts-theme=light]:not([data-job-native]) body #sap_incident_screen :is(#pwGenel,#pwDurumDetay,#pwDosyalar,#pwBankalar,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza)
      :is(input[type=text],input[type=tel],input[type=number],input[type=time],select,textarea,.riTextBox,.rcbInput):not([aria-invalid=true],.riError){
      background-color:#fff!important;color:#143628!important;-webkit-text-fill-color:currentColor!important;border-color:#9fcdb6!important}
    html[data-ts-theme=light]:not([data-job-native]) body #sap_incident_screen :is(#pwGenel,#pwDurumDetay,#pwDosyalar,#pwBankalar,#pwMalzemeler,#pwYrdMalzemeler) .controls-panel>label{
      color:#294e43!important}
    html[data-ts-theme=light]:not([data-job-native]) body #sap_incident_screen #pwGenel #sapscreenpanel_container_RMPsapscreen>:is(.controls-panel[data-ts-clock],.controls-panel:has([id*="date_islemtarihi"])+#tdk-saatgir){
      box-sizing:border-box!important;flex:0 0 calc(50% - 4px)!important;width:calc(50% - 4px)!important;max-width:calc(50% - 4px)!important;min-width:0!important}
    html[data-ts-theme=light]:not([data-job-native]) body #sap_incident_screen #pwGenel #tdk-saatgir{
      color:#143628!important;background:#98e4c4!important;border-color:#8ccab2!important}
    /* Kısmi yenilemede ham tablo ve dönüştürülen kart aynı karede açık kalsın. */
    ${parts} :is(.RadGrid,.rgHeaderDiv,.rgDataDiv,.rgMasterTable,[data-tdk-yrd-group]),
    ${parts} .rgMasterTable td:not([data-tdk-yrd-cell]),
    ${parts} input[data-tdk-material-v547]+label{
      background:#fff!important;color:#17332e!important;border-color:#c4d7d3!important;box-shadow:none!important}
    ${parts} input[data-tdk-material-v547]:not(:checked)+label::before{background:#a2b9b1!important}
    ${parts} input[data-tdk-material-v547]:checked+label::before{background:#237855!important}
    ${parts} .rgMasterTable :is(th,.rgHeader),
    ${fault} :is(legend,h3,h4,[id*=baslik i],[data-ts-fault-title],.ts-fault-title),
    ${fault} [data-ts-fault-list] tr>:is(th,.rgHeader),
    ${aux} :is(#div_verilen_yardimci_malzeme,[data-tdk-yrd-heading]),
    ${aux} button.ts-rare{
      background:#e1f4ec!important;color:#0b6249!important;border-color:#9fcdb6!important;box-shadow:none!important}
    ${fault} [data-ts-fault-list] tr>td:not(.rgHeader){
      background:#fff!important;color:#17332e!important;border-color:#c4d7d3!important}
    ${fault} :is(.rgMasterTable,[data-ts-fault-list]) tr>td:has(input[type=checkbox]:checked){
      background:#ffeadc!important;color:#703c20!important}
    ${aux} #div_alinan_yardimci_malzeme{
      background:#fff1e7!important;color:#753b22!important;border-color:#e7ad8c!important}
    ${aux} .rgMasterTable:not([data-tk-material]){table-layout:fixed!important;width:100%!important}
    ${aux} .rgMasterTable :is(input[type=number],input[type=text],select){
      min-width:0!important;max-width:100%!important;box-sizing:border-box!important}
    ${aux} tr[data-tdk-yrd-row] button[data-tdk-qty-one]{border-color:#e7ad8c!important}
    ${aux} tr[data-tdk-adapter] button[data-tdk-qty-one]{border-color:#84bbae!important}
    ${aux} tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell]{
      background:transparent!important;color:#17332e!important}
    ${aux} :is(button.tdk-status-trigger,select option,.rcbInputCell,.rcbArrowCell){
      background:#f4f9f7!important;color:#17332e!important;-webkit-text-fill-color:currentColor!important;
      border-color:#9fcdb6!important;box-shadow:none!important}
    ${aux} tr[data-tk-required]>td[data-tdk-yrd-cell=condition] button.tdk-status-trigger,
    ${aux} tr[data-tk-required]>td[data-tdk-yrd-cell=condition]::before{
      color:#8c3b13!important;border-color:#cb733d!important}
    html:not([data-job-native]) body #pwDosyalar #ts-files-next{
      display:block!important;width:100%!important;min-height:48px!important;margin:10px 0!important;box-sizing:border-box!important;
      border:1px solid #186247!important;border-radius:12px!important;background:#176c50!important;color:#fff!important;-webkit-text-fill-color:#fff!important;
      font:700 16px/1.25 system-ui!important;white-space:normal!important;padding:10px!important;cursor:pointer}

    html[data-ts-job-shell] body:not(.error-page,#errorPage,.login-form,#loginForm):not(:has(input[type=password],.login-form,#loginForm,.error-page,#errorPage,[role=alertdialog])) :is(.navbar,.navbar-header,.page-header.navbar,.page-header-top,.navbar-toggle,.navbar-brand,.page-logo,.page-sidebar-wrapper,.page-sidebar,.menu-toggler,.sidebar-toggler,.navbar-collapse,header:has(.logo),.page-header:has(.page-logo),img[src*="teknodesk" i],img[alt*="teknodesk" i]):not(#tdk-topnav,#tdk-topnav *,[role=alert],[role=alert] *,[role=dialog] *,[id^=pw] *):not(:has([role=alert],.alert-danger,.validation-summary-errors,select,input:not([type=hidden]),textarea)){
      display:none!important
    }
  }`;
  (document.head||document.documentElement).append(skin);
  const root=document.documentElement;
  root.setAttribute('data-ts-job-shell','');
  function verifyShell(){
    if(!modeOn()||!document.querySelector('#pwDurumDetay,#pwGenel,#pwDosyalar,[id$="RadTabPos"],.Navigations,#tdk-quick,#ddlDurumDetay_pwDurumDetay'))
      root.removeAttribute('data-ts-job-shell');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',verifyShell,{once:true});else verifyShell();
}
// İlk açılış ve tam postback için tek katman. Site içeriğini gizleme.
if(detailPopup&&modeOn()&&/\/(?:popup)?isemridetaypos\.aspx$/i.test(location.pathname)){
  const ensureViewport=()=>{
    if(!document.head)return;
    let meta=document.head.querySelector('meta[name="viewport"]');
    if(!meta){meta=document.createElement('meta');meta.name='viewport';document.head.prepend(meta);}
    meta.content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no';
  };
  ensureViewport();
  // Adım geçişi / Durum Detay seçimi sonrası tam yenilemede perde üst alanın altından başlar; Durum Detay'da yazı gösterilmez.
  let stepNav=null;try{const v=JSON.parse(sessionStorage.getItem('ts-step-nav')||'null');sessionStorage.removeItem('ts-step-nav');if(v&&Date.now()-v.t<15000)stepNav=v;}catch{}
  if(flowOrder&&stepNav?.shortcut?.order===flowOrder&&performance.getEntriesByType('navigation')[0]?.type==='navigate')
    armShortcut(stepNav.shortcut.kind,stepNav.shortcut.until);
  document.addEventListener('click',e=>{
    if(shortcut&&e.isTrusted){
      // Beklerken panel dokunmayı almaz. Aynı yere ikinci dokunuş alttaki forma düşebilir.
      const busy=document.documentElement.hasAttribute('data-ts-busy')||flowBusy();
      if(e.target.closest('#ts-files-next')||(busy&&e.target.closest('#tdk-ileri,#pw_gonext'))){
        e.preventDefault();e.stopImmediatePropagation();return;
      }
      if(busy&&!e.target.closest('a,button,input,select,textarea,label,[role=button],[role=tab],[onclick]'))return;
      cancelShortcut();
    }
  },true);
  document.addEventListener('change',e=>{
    if(!e.isTrusted)return;
    cancelShortcut();
    if(e.target.id==='ddlDurumDetay_pwDurumDetay'&&successStatus(e.target))armShortcut('status');
  },true);
  window.addEventListener('pagehide',cancelShortcut);
  // Eski görünümü gizlerken alanların ölçülmesini engelleme. Özet kartı görünürlüğü kontrol eder.
  const stepHide=()=>{
    const r=document.documentElement;
    const st=document.createElement('style');st.id='ts-step-hide';
    st.textContent='html[data-ts-step-hide]{background:'+(jobTheme()==='dark'?'#0f1619':'#edf3f0')+'!important}html[data-ts-step-hide] body{opacity:0!important;pointer-events:none!important;transition:none!important}';
    (document.head||r).append(st);r.setAttribute('data-ts-step-hide','');
    return ()=>{r.removeAttribute('data-ts-step-hide');st.remove();};
  };
  const close0=stepNav?stepHide():showJobLoading(document);
  let silKalk=null;if(stepNav?.dd&&stepNav.sil)try{silKalk=tsSilCiz(stepNav.sil);}catch{}
  // Tam yenilemede perdenin üstündeki boşlukta sitenin eski başlığı/sekmeleri görünmesin: bizim üst bar gelene kadar aynı renkte kapak.
  let cap=null;
  if(false&&stepNav&&stepNav.top>0){try{
    cap=document.createElement('div');cap.id='ts-job-cap';
    const pb=stepNav.pbg&&!/rgba\(0, 0, 0, 0\)|transparent/.test(stepNav.pbg)?stepNav.pbg:'#eef3f1',nb=Math.min(stepNav.nb||0,stepNav.top);
    cap.style.cssText='position:fixed!important;inset:0 0 auto 0!important;height:'+Math.round(stepNav.top)+'px!important;z-index:2147483646!important;pointer-events:none!important;display:block!important;visibility:visible!important;background:'+(nb&&stepNav.nbg?'linear-gradient('+stepNav.nbg+' 0 '+nb+'px,'+pb+' '+nb+'px)':pb)+'!important';
    document.documentElement.append(cap);
  }catch(_){cap=null;}}
  const dropCap=()=>{if(cap){cap.remove();cap=null;}};
  const close=()=>{dropCap();silKalk?.();silKalk=null;close0();};
  let ended=false, frame=0;
  function finish(){
    ended=true;try{sessionStorage.removeItem('ts-open-t0');}catch(_){}
    clearTimeout(limit);
    cancelAnimationFrame(frame);
    window.removeEventListener('pagehide',finish);
    close();
  }
  const limit=setTimeout(finish,12000);
  window.addEventListener('pagehide',finish,{once:true});
  function ready(){
    if(ended)return;
    ensureViewport();
    // Adım geçişinde üst alan ve özet kartı hazır olur olmaz aç. İlk açılışta düzenin oturmasını da bekle.
    // Yavaş telefonda süre dolunca eski düzen bir an görünüyordu; süre yalnız düzen hiç kurulmazsa işler.
    const deadline=performance.now()+(silKalk?8000:stepNav?3000:1800);let quietSince=performance.now(),laidAt=0,sonBoy=0;
    const mo=new MutationObserver(muts=>{if(muts.some(m=>m.type==='childList'||m.type==='attributes'))quietSince=performance.now();});
    try{mo.observe(document.body||document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden','open']});}catch(_){}
    const done=()=>{mo.disconnect();finish();};
    function paint(){
      if(ended){mo.disconnect();return;}
      if(document.querySelector('input[type=password],.error-page,[role=alertdialog],.alert-danger,.sweet-alert:not([style*="display: none"]),.swal2-popup')||
         !document.querySelector('[id$=RadTabPos],#pwGenel,#pwDurumDetay')||performance.now()>=deadline){
        done();return;
      }
      const root=document.documentElement;
      if(cap&&root.hasAttribute('data-ts-dock')&&document.getElementById('tdk-topnav'))dropCap();
      const laid=root.hasAttribute('data-ts-dock')&&(!stepNav||[...document.querySelectorAll('#sap_incident_screen [id^=pw]:not([id^=pw_])')].some(p=>p.getClientRects().length))&&
        (!tsNeedSummary()||!!document.getElementById('tdk-job-summary-v535')?.getClientRects().length);
      if(laid&&!laidAt)laidAt=performance.now();
      // Adım geçişinde art arda iki karede boyu değişmeyen düzen açılır; kutular açıldıktan sonra yerinden oynamaz.
      const boyu=laid&&stepNav?document.getElementById('sap_incident_screen')?.scrollHeight||1:0,oturdu=boyu&&boyu===sonBoy;sonBoy=boyu;
      if(laid&&(oturdu||!stepNav&&performance.now()-quietSince>=60||performance.now()-laidAt>=300)){requestAnimationFrame(done);return;}
      frame=requestAnimationFrame(paint);
    }
    frame=requestAnimationFrame(paint);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
  // Sayfa giderken (tam postback: Durum Detay seçimi, İleri/Geri vb.) perde hemen gelir; yeni sayfanın perdesiyle kesintisiz birleşir.
  // tel:/mailto:/geo: ve indirme bağlantıları sayfadan çıkmaz: onlarda perde açılmaz. Gidiş iptal olursa perde kendiliğinden kalkar.
  let externalTap=0,leaveClose=null,leaveTimer=0,ddAt=0;
  document.addEventListener('click',e=>{const a=e.target&&e.target.closest&&e.target.closest('a[href]');if(a&&(/^(tel|mailto|geo|sms|intent|whatsapp):/i.test(a.getAttribute('href')||'')||a.hasAttribute('download')||a.target==='_blank'))externalTap=Date.now();},true);
  const dropLeave=()=>{clearTimeout(leaveTimer);if(leaveClose){leaveClose();leaveClose=null;}};
  window.addEventListener('beforeunload',()=>{
    if(!modeOn()||Date.now()-externalTap<1500)return;
    const dd=Date.now()-ddAt<4000,top=tsDockBottom();let sil=null;if(dd)try{sil=tsSilOlc();}catch{}
    let nb=0,nbg='',pbg='';try{const n=document.getElementById('tdk-topnav');if(n){const r=n.getBoundingClientRect();nb=Math.round(r.bottom);nbg=getComputedStyle(n).backgroundColor;}pbg=getComputedStyle(document.body).backgroundColor;}catch{}
    try{sessionStorage.setItem('ts-step-nav',JSON.stringify({t:Date.now(),top,dd,sil,nb,nbg,pbg,shortcut}));}catch{}
    if(leaveClose||document.getElementById('ts-job-opening'))return;
    try{leaveClose=tsBusy(true);}catch(_){return;}
    leaveTimer=setTimeout(dropLeave,7000);
  });
  window.addEventListener('pageshow',dropLeave);
  // Durum Detay değişince (arka plan postback + yeniden çizim) perde hemen gelir; güncelleme bitip düzen oturunca kalkar.
  // Böylece ara durumdaki eski düzen, koyu kartlar ve düğme kaymaları görünmez. Sayfa tamamen yenilenirse yeni sayfanın perdesi devralır.
  let ddClose=null,ddTimer=0,ddMo=null,ddFrame=0,ddWait=0,ddBegun=0,ddLeaving=false;
  // Önceki adımın gecikmiş kapanışı yeni perdeyi kaldırmasın.
  const ddCancel=()=>{
    clearTimeout(ddWait);cancelAnimationFrame(ddFrame);
    if(ddMo){ddMo.disconnect();ddMo=null;}
  };
  const ddOff=()=>{clearTimeout(ddTimer);ddCancel();if(ddClose){ddClose();ddClose=null;}};
  const ddOn=()=>{
    if(!modeOn())return;ddCancel();
    if(!ddClose&&!document.getElementById('ts-job-opening')){try{ddClose=tsBusy(true);}catch(_){return;}}
    clearTimeout(ddTimer);ddTimer=setTimeout(ddOff,10000);
  };
  const ddSettle=()=>{
    if(!ddClose)return;ddCancel();
    let quiet=performance.now();const t0=quiet;
    ddMo=new MutationObserver(m=>{if(m.some(x=>x.type==='childList'||x.type==='attributes'))quiet=performance.now();});
    try{ddMo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden','open']});}catch(_){}
    const step=()=>{
      if(!ddClose)return;
      const now=performance.now();
      const laid=!document.documentElement.hasAttribute('data-tdk-loading')&&(!tsNeedSummary()||!!document.getElementById('tdk-job-summary-v535'));
      // Bir uyarı/onay penceresi açıldıysa (ör. banka adımı kontrolü) perde hemen kalkar; pencere örtülmez.
      if(document.querySelector('dialog[open],[role=alertdialog],.tdk-uyari,.swal2-popup,.sweet-alert[style*="block"],.rwWindowContent')){ddOff();return;}
      if((laid&&now-quiet>=50)||now-t0>800){ddFrame=requestAnimationFrame(ddOff);return;}
      ddFrame=requestAnimationFrame(step);
    };
    ddFrame=requestAnimationFrame(step);
  };
  // Seçim postback başlatmazsa (istek yok, sayfa gitmiyor) perde 700 ms sonra düzen oturunca kalkar.
  const ddStart=()=>{const t=Date.now();ddOn();if(ddClose)ddWait=setTimeout(()=>{if(ddClose&&!ddLeaving&&ddBegun<t)ddSettle();},700);};
  // Durum Detay seçiminde (Başarılı, Sorunlu...) de aynı yükleniyor perdesi üst alanın altında gösterilir.
  document.addEventListener('change',e=>{if(e.target&&e.target.id==='ddlDurumDetay_pwDurumDetay'){ddAt=Date.now();ddStart();}},true);
  // İleri / Geri (betiğin ve sitenin düğmeleri): adım değişimi de aynı perdeyle gizlenir. Pasif düğmede perde açılmaz.
  const NAV='#tdk-ileri,#tdk-geri,#pw_gonext,#pw_goback,.Navigations :is(a,button,input[type=submit],input[type=button]),#ctl00_ContentPlaceHolder1_RadTabPos .rtsLink:not(.rtsSelected,.rtsSelected *)';
  document.addEventListener('click',e=>{
    const b=e.target&&e.target.closest&&e.target.closest(NAV);if(b)ddAt=0;if(!e.isTrusted)return;
    if(!b||b.disabled||b.getAttribute('aria-disabled')==='true'||b.classList.contains('aspNetDisabled'))return;
    ddStart();
  },true);
  window.addEventListener('beforeunload',()=>{ddLeaving=true;});
  window.addEventListener('pageshow',()=>{ddLeaving=false;});
  window.addEventListener('pagehide',ddOff);
  let prmHooked=false;
  const hookPrm=()=>{
    if(prmHooked)return;let prm=null;try{prm=window.Sys&&Sys.WebForms&&Sys.WebForms.PageRequestManager&&Sys.WebForms.PageRequestManager.getInstance();}catch(_){}
    if(!prm||typeof prm.add_endRequest!=='function')return;prmHooked=true;
    prm.add_beginRequest((_,a)=>{let el=null;try{el=a.get_postBackElement();}catch(_){}if(el&&el.closest&&el.closest('#ddlDurumDetay_pwDurumDetay,'+NAV)){ddBegun=Date.now();ddOn();}else if(ddClose)ddBegun=Date.now();});
    prm.add_endRequest((_,a)=>{if(a?.get_error?.())cancelShortcut();if(ddClose){ddCancel();ddWait=setTimeout(ddSettle,0);}});
    // Açık tema koruması: içerik açık temada ters çevrilerek gösteriliyorsa, kısmi yenilemede yerleşim toparlanana
    // kadar (ters çevirme yeniden tutana kadar) içerik görünmez kalır; koyu hâli bir an bile görünmez. En çok 2 sn.
    const paneNow=()=>[...document.querySelectorAll('#sap_incident_screen [id^=pw]:not([id^=pw_])')].find(p=>p.getClientRects().length);
    const oddInvert=el=>{let n=0;for(let e=el;e&&e.nodeType===1;e=e.parentElement){const f=getComputedStyle(e).filter;if(f&&/invert\(1\)/.test(f))n++;}return n%2===1;};
    let guardOn=false,guardEnd=0;
    const guardOff=()=>{guardOn=false;document.documentElement.removeAttribute('data-ts-theme-guard');};
    prm.add_pageLoading(()=>{
      try{if(document.documentElement.dataset.tsTheme!=='light'||!modeOn())return;const p=paneNow();if(!p||!oddInvert(p))return;
        guardOn=true;guardEnd=performance.now()+2000;setTimeout(()=>{if(performance.now()>=guardEnd-50)guardOff();},2100);document.documentElement.setAttribute('data-ts-theme-guard','');}catch(_){}
    });
    prm.add_pageLoaded(()=>{
      if(!guardOn)return;
      const check=()=>{if(!guardOn)return;let ok=true;try{const p=paneNow();ok=!p||oddInvert(p);}catch(_){}
        if(ok||performance.now()>guardEnd)requestAnimationFrame(guardOff);else requestAnimationFrame(check);};
      requestAnimationFrame(check);
    });
  };
  // Koruma sırasında yalnız sekme içerikleri gizlenir; üst bar ve düğmeler yerinde kalır.
  {const st=document.createElement('style');st.textContent='html[data-ts-theme-guard] body #sap_incident_screen [id^=pw]:not([id^=pw_]){visibility:hidden!important}';(document.head||document.documentElement).appendChild(st);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hookPrm,{once:true});else hookPrm();
  window.addEventListener('load',hookPrm,{once:true});setTimeout(hookPrm,3000);
}
/* Bilgilendirme görünümü. */
(function () {
  try {
    if (window.top !== window) return;
    var p = location.pathname.toLowerCase();
    if ((p.indexOf('/popup/') < 0 && !detailPopup) || serviceFormPath(p)) return;
    var inf = /\/popup\/(?:pages\/)?popupposinfirmation\.aspx$/.test(p);
    if(inf){
      const info=()=>decorateInformation(document.body);
      if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',info,{once:true});else info();
      return;
    }
  } catch (e) {}
})();
// Aynı sayfa güncellemesinde görünüm işlemlerini tek karede topla.
var detailPainters=[], layoutFrame=0;
function onLayout(paint){
  detailPainters.push(paint);
}
// Stiller tek seferde eklenir (ölçüm, 2026-12-28). Her yeni stil tarayıcıya bütün sayfayı yeniden hesaplatır; boyacılar arada sayfayı ölçtüğü için iş emri açılırken bu hesap
// 20 kereden çok yapılıyordu. onStyle: ilk boyamadan hemen önce; bootStyle: sayfa hazır olunca, ötekilerden önce. Sıra kayıt sırasıdır, eskisiyle aynıdır (stil.test.cjs).
var layoutStyles=[], bootStyles=null;
function putStyles(list){list.splice(0).forEach(function(put){try{put();}catch(error){console.warn('[TEKNOSER] Stil',error.message);}});}
function onStyle(put){layoutStyles.push(put);}
function bootStyle(put){
  if(document.readyState!=='loading'){put();return;}
  if(!bootStyles){bootStyles=[];document.addEventListener('DOMContentLoaded',function(){if(modeOn())putStyles(bootStyles);},{once:true});}
  bootStyles.push(put);
}
function scheduleLayout(){
  if(!modeOn()||layoutFrame || document.hidden)return;
  layoutFrame=requestAnimationFrame(function(){
    layoutFrame=0;
    if(!modeOn())return;
    if(layoutStyles.length)putStyles(layoutStyles);
    detailPainters.forEach(function(paint){
      try{paint();}catch(error){console.warn('[TEKNOSER] Görünüm',error.message);}
    });
  });
}
// Yalnızca İş Bankası'nın iki kontrolü. Değerler form gönderilene kadar yereldir.
(function bankDefaults(){
  const touched=new WeakSet();
  const normalize=s=>authFold(s).replace(/[^a-z]/g,'');
  const questions=['guncelversiyonbilgisidogrumu','testislemiyapildimi'];
  document.addEventListener('change',e=>{
    if(e.isTrusted&&e.target.matches?.('select')){touched.add(e.target);delete e.target.dataset.jobDefault;}
  },true);
  onLayout(()=>{
    const bank=document.querySelector('#tdk-hdr span:first-child')?.textContent;
    if(!['isbankasi','isb','turkiyeisbankasi'].includes(normalize(bank)))return;
    const found=new Map();
    for(const field of document.querySelectorAll('select')){
      if(!field.getClientRects().length||field.multiple||field.matches(':disabled,[readonly],[aria-disabled=true]'))continue;
      const row=field.closest('.controls-panel,tr');
      const labels=[...(field.labels||[])].map(l=>l.textContent);
      labels.push(field.getAttribute('aria-label'),field.previousElementSibling?.textContent,row?.firstElementChild?.textContent,field.parentElement?.previousElementSibling?.textContent);
      const key=questions.find(q=>labels.some(t=>normalize(t)===q));
      if(key)found.set(key,found.has(key)?null:field);
    }
    if(!questions.every(q=>found.get(q)))return;
    for(const [key,field] of found){
      const index=questions.indexOf(key);
      const row=field.closest('.controls-panel');
      if(row&&!row.hasAttribute('data-job-question')&&row.querySelectorAll('select').length===1)row.dataset.jobQuestion=String(index+1);
      const label=[...(field.labels||[]),field.previousElementSibling,row?.firstElementChild,field.parentElement?.previousElementSibling]
        .find(node=>node&&normalize(node.textContent)===key&&!node.querySelector('select,input,button,a'));
      if(label&&!label.hasAttribute('data-job-question-label')){
        label.dataset.jobQuestionLabel=String(index+1).padStart(2,'0');
        label.textContent=index===0?'Güncel versiyon bilgisi doğru mu?':'Test işlemi yapıldı mı?';
      }
      if(!field.hasAttribute('data-job-answer'))field.setAttribute('data-job-answer','');
      if(touched.has(field))continue;
      const selected=normalize(field.selectedOptions[0]?.label);
      if(!['','seciniz','seciminiz','lutfenseciniz'].includes(selected))continue;
      const yes=Array.from(field.options).find(o=>normalize(o.label)==='evet'&&!o.matches(':disabled')&&!o.hidden);
      if(!yes)continue;
      field.selectedIndex=yes.index;
      field.dataset.jobDefault=yes.value;
      touched.add(field);
    }
  });
})();
  // WebForms her yanıtı ayrı işleyebilir. Bir çağrı sürerken ikinci isteği başlatma.
  let answering=false;
  async function continueBankStep(button,advance){
    if(answering)return;
    const fields=()=>Array.from(document.querySelectorAll('select[data-job-answer]')).filter(f=>f.getClientRects().length);
    const initial=fields();
    if(initial.length!==2||!initial.some(f=>f.hasAttribute('data-job-default'))){advance();return;}
    const expected=initial.map(f=>f.value);
    const manager=window.Sys?.WebForms?.PageRequestManager?.getInstance?.();
    const busy=()=>manager?.get_isInAsyncPostBack?.();
    const pause=ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
    const valid=()=>button.isConnected&&modeOn()&&!document.documentElement.hasAttribute('data-ts-dialog-cover')&&
      fields().length===2&&fields().every((f,i)=>f.value===expected[i]);
    answering=true;
    button.setAttribute('aria-busy','true');
    try{
      for(let i=0;i<2;i++){
        if(!valid()||busy())return;
        const field=fields()[i];
        if(!field.hasAttribute('data-job-default')||field.matches(':disabled')||field.value!==field.dataset.jobDefault)continue;
        delete field.dataset.jobDefault;
        field.dispatchEvent(new Event('input',{bubbles:true}));
        field.dispatchEvent(new Event('change',{bubbles:true}));
        await pause(150);
        const deadline=Date.now()+10000;
        while(busy()&&Date.now()<deadline)await pause(80);
        if(busy())return;
        await pause(40);
      }
      if(valid())advance();
    }finally{
      answering=false;button.removeAttribute('aria-busy');
    }
  }
  function copyJobText(t,done){
    function fb(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:-999px;top:0;opacity:0';document.body.appendChild(a);a.focus({preventScroll:true});a.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}a.remove();done(ok);}
    try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true);},fb);else fb();}catch(e){fb();}
  }
function startLayout(){
  var root=document.documentElement, timeout, manager, requestId=0;
  function clearUpdate(){
    root.removeAttribute('data-tdk-loading');
    document.getElementById('ts-job-update')?.remove();
  }
  function finish(){
    var completed=requestId;
    clearTimeout(timeout);
    scheduleLayout();
    requestAnimationFrame(function(){
      if(completed===requestId)clearUpdate();
    });
  }
  // Betiğin kendi seçimi siteyi yenileyecekse adım geçişinin örtüsü inmeden sürer: sayfa bir kez açılır.
  tsOrtuTut=function(){
    root.setAttribute('data-tdk-nav','');setTimeout(()=>root.removeAttribute('data-tdk-nav'),400);
    if(!root.hasAttribute('data-tdk-loading'))return;
    const id=++requestId;clearTimeout(timeout);timeout=setTimeout(clearUpdate,18000);
    setTimeout(()=>{if(id===requestId&&!flowBusy())clearUpdate();},700);
  };
  function connect(){
    if(manager || !window.Sys?.WebForms?.PageRequestManager)return;
    manager=window.Sys.WebForms.PageRequestManager.getInstance();
    if(!manager)return;
    manager.add_beginRequest(function(_,args){
      var source=args.get_postBackElement();
      if(!modeOn())return;
      var navigation=source?.closest?.('[id$="RadTabPos"],.Navigations,#pw_gonext,#pw_goback,#ddlDurumDetay_pwDurumDetay');
      if(!navigation && !root.hasAttribute('data-tdk-nav'))return;
      requestId++;
      if(!document.getElementById('ts-job-update')){
        var card=document.createElement('div');card.id='ts-job-update';card.setAttribute('role','status');
        card.style.visibility='hidden';
        setTimeout(()=>{if(card.isConnected)card.style.visibility='visible';},250);
        card.textContent='İş emri güncelleniyor';card.append(document.createElement('div'));document.body.append(card);
      }
      root.setAttribute('data-tdk-loading','');
      clearTimeout(timeout);
      timeout=setTimeout(clearUpdate,18000);
    });
    manager.add_endRequest(finish);
  }
  document.addEventListener('click',function(e){
    if(!e.target.closest('#tdk-ileri,#tdk-geri,[id$="RadTabPos"]'))return;
    root.setAttribute('data-tdk-nav','');
    setTimeout(function(){root.removeAttribute('data-tdk-nav');},400);
    scheduleLayout();
  },true);
  document.addEventListener('change',function(e){
    if(e.target.matches?.('#ddlDurumDetay_pwDurumDetay,[id$="ddlDurumDetay_pwDurumDetay"]')){
      root.setAttribute('data-tdk-nav','');
      setTimeout(()=>root.removeAttribute('data-tdk-nav'),400);
    }
    scheduleLayout();
  },true);
  document.addEventListener('visibilitychange',scheduleLayout);
  window.addEventListener('resize',scheduleLayout);
  window.addEventListener('pageshow',finish);
  window.addEventListener('load',connect,{once:true});
  connect();
  // Uyarı kapandığı karede başlık, özet ve yön düğmelerini birlikte yenile.
  new MutationObserver(scheduleLayout).observe(root,{attributes:true,attributeFilter:['data-ts-dialog-cover']});
  scheduleLayout();
  // Eski Telerik bileşenleri bazı değişikliklerde olay göndermiyor. Ekran değişmediyse tur atlanır (telefonda boşuna çalışıyordu);
  // ilk 12 saniyede ve sonra 20 saniyede bir yine tam tur yapılır.
  var layoutSeen='',layoutTick=0;
  function layoutKey(){
    var key=document.getElementsByTagName('*').length+'|';
    document.querySelectorAll('[id^="pw"]').forEach(function(pane){key+=pane.style.display+',';});
    for(const e of document.forms[0]?.elements||[])if(e.type!=='hidden')key+=(e.type==='checkbox'||e.type==='radio'?e.checked:e.value)+(e.disabled?'×':'')+'|';
    return key;
  }
  setInterval(function(){
    if(!modeOn()||document.hidden)return;
    var key=layoutKey();
    if(++layoutTick>3&&layoutTick%5&&key===layoutSeen)return;
    layoutSeen=key;scheduleLayout();
  },4000);
}
function startFeatures(session) {
  const activeTimer=(fn,ms,...args)=>window.setInterval(()=>{if(modeOn())fn(...args)},ms);
  

  var setTimeout = session ? session.timeout : window.setTimeout.bind(window);
  var setInterval = session ? session.interval : activeTimer;
  var clearInterval = session ? session.clear : window.clearInterval.bind(window);
  function listen(element, type, fn) {
    element.addEventListener(type, fn, session ? {signal: session.abort.signal} : false);
  }
  function owned(node) { if (session) session.nodes.add(node); return node; }
  var TDK_SCAN_ICON = '<svg width="42" height="28" viewBox="0 0 44 30" fill="none"><polygon points="18,8.5 27,3 27,23" fill="rgba(255,60,60,.38)"/><rect x="1" y="3" width="17" height="10" rx="2.8" fill="#f0eee6"/><rect x="14.5" y="5.5" width="3.5" height="5" rx="1" fill="#3a3a38"/><rect x="5" y="12" width="6.5" height="16" rx="2.6" fill="#f0eee6" transform="rotate(8 8 20)"/><rect x="12" y="14.5" width="2.2" height="4.5" rx="1" fill="#d97757"/><rect x="27" y="3" width="16" height="20" rx="2.2" fill="#fff"/><g fill="#111"><rect x="29" y="6" width="1.6" height="14"/><rect x="31.6" y="6" width=".9" height="14"/><rect x="33.4" y="6" width="2.2" height="14"/><rect x="36.5" y="6" width="1" height="14"/><rect x="38.4" y="6" width="1.8" height="14"/><rect x="41" y="6" width=".9" height="14"/></g><line x1="25" y1="13" x2="44" y2="13" stroke="#ff2d2d" stroke-width="1.8" stroke-linecap="round"/></svg>';


/* ===== v5.30: "+" butonu doğrudan iş emri detayına girsin (bilgilendirme popup'ı atlanır) ===== */
window.__tdkJobUrl = function (no) {
  var m = location.pathname.match(/^(\/[^\/]+)\/SAPCONTENT\//i);
  var base = m ? m[1] + '/SAPCONTENT/' : '/TEKNODESK/SAPCONTENT/';
  return base + 'popup/pages/popupisemridetaypos.aspx?opentype=inform&BildirimNo=' + encodeURIComponent(no);
};
window.__tdkOpenJob = function (no) {
  if (session && !session.active) return false;
  var url = window.__tdkJobUrl(no), w = null;
  try { w = window.open(url, 'tdk_job_' + String(no).replace(/[^a-z0-9]/gi, ''), 'width=1200,height=920,left=60,top=20,resizable=yes,scrollbars=yes'); } catch (e) {}
  if (w) { try { w.focus(); } catch (e) {} return true; }
  return false;
};

/* Bölüm 1 */
/* Bölüm 3: Sadece planlama sorusunun kendi penceresindeki tek Evet. */
(function(){
  if(!detailPopup||/posbankalar\.aspx$/i.test(location.pathname))return;
  const seen=new WeakSet(), prompt='planlama girmek istiyor musunuz';
  function checkPlan(){
    if(!modeOn()||document.hidden||visible(document.getElementById('pwDosyalar')))return;
    for(const box of document.querySelectorAll(flowDialogs)){
      if(!visible(box)||seen.has(box)||box.querySelector('select,textarea,input:not([type=hidden],[type=submit],[type=button],[type=image])'))continue;
      const text=authFold(box.innerText);
      if(!text.includes(prompt)||noticeWarning(text.replace(prompt,''))||/irsaliye|iptal etmek|silmek/.test(text))continue;
      const buttons=[...box.querySelectorAll('button,input[type=submit],input[type=button],input[type=image],a,[role=button]')].filter(visible);
      const answer=b=>authFold(b.value||b.textContent||b.alt||b.title).replace(/[^a-z]/g,'');
      const yes=buttons.filter(b=>answer(b)==='evet');
      if(yes.length!==1||!buttons.some(b=>answer(b)==='hayir')||yes[0].matches(':disabled,[aria-disabled=true]')||seen.has(yes[0]))continue;
      seen.add(box);seen.add(yes[0]);yes[0].click();return;
    }
  }
  onLayout(checkPlan);
  document.addEventListener('visibilitychange',checkPlan);
  let queued=false;
  new MutationObserver(records=>{
    if(queued||!modeOn()||!records.some(m=>tsChanged(m)&&(m.target.closest?.(flowDialogs)||[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches(flowDialogs)||n.querySelector(flowDialogs))))))return;
    queued=true;requestAnimationFrame(()=>{queued=false;checkPlan();});
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['class','hidden','aria-hidden','style']});
})();

// Randevu tarihi, randevu saati ve müdahale saati farklı alanlar.
const editedClocks=new WeakSet(),filledClocks=new WeakSet();
// Otomatik doldurma her alan için en çok iki kez (geri gönderimde yeniden oluşan öğeler sonsuz döngü kurmasın).
function autoFillSpent(el,kind){try{const no=(document.querySelector('[id$="inputBildirimNo"]')||{}).value||location.search;const k='tdk-af:'+no+':'+(el.id||el.name||kind);const n=+(sessionStorage.getItem(k)||0);if(n>=2)return true;sessionStorage.setItem(k,String(n+1));return false;}catch(e){return false;}}
function clockName(el){
  const key=authFold(el.id+' '+(el.name||'')).replace(/[^a-z]/g,'');
  const row=el.closest('.controls-panel');
  const label=authFold(el.labels?.[0]?.textContent||el.getAttribute('aria-label')||row?.querySelector('label')?.textContent||row?.firstElementChild?.textContent).replace(/[^a-z]/g,'');
  if(/(?:tarih|takvim)/.test(key)&&!/(?:saat|timepicker)/.test(key)||/^randevutarih/.test(label)&&!/(?:saat|timepicker)/.test(key))return '';
  if(/islembitissaati|mudahalebitissaat/.test(key+label))return 'end';
  if(/islembaslamasaati|mudahalebaslamasaat/.test(key+label))return 'start';
  if(/randevusaat|saatrandevu|timerandevu|randevutime/.test(key)||/^randevusaat/.test(label))return 'appointment';
  if(/mudahalesaat|saatmudahale|timemudahale|mudahale(?:zamani|time)/.test(key)||/^mudahalesaat/.test(label))return 'service';
  return '';
}
function defaultClock(el,value){
  if(el && detailEdits.has(editKey(clockName(el))))value=detailEdits.get(editKey(clockName(el)));
  if(!value)return;
  if(!el||!el.isConnected||el.matches(':disabled,[readonly],[aria-disabled=true]')||document.activeElement===el||
    filledClocks.has(el)||editedClocks.has(el)||!el.getClientRects().length||getComputedStyle(el).visibility!=='visible')return;
  if(autoFillSpent(el,clockName(el)||'clock'))return;
  if(el.tagName==='SELECT'){
    const opt=el.selectedOptions[0];
    if(opt&&opt.value&&!/^seciniz/.test(authFold(opt.text)))return;
    const next=[...el.options].find(o=>!o.disabled&&o.text.trim().slice(0,5)===value);
    if(!next)return;
    filledClocks.add(el);el.selectedIndex=next.index;
  }else{
    if(!/^[\s_:.-]*$/.test(el.value))return;
    const picker=el.id&&window.$find?.(el.id.replace(/_dateInput$/i,''));
    if(picker?.get_selectedDate?.())return;
    const input=picker?.get_dateInput?.();
    filledClocks.add(el);
    if(input?.set_value){input.set_value(value);return;}
    el.value=value;
  }
  el.dispatchEvent(new Event('input',{bubbles:true}));
  el.dispatchEvent(new Event('change',{bubbles:true}));
}
// Randevu veren "." ve teknisyen notu tek boşlukla gelir; kullanıcı yazdıysa dokunulmaz.
const filledTexts=new WeakSet();
// Garanti tipindeki işte açıklamada "sahada ok" geçiyorsa teknisyen notu "SAHADA OK" olur.
// Not boşsa ya da betiğin koyduğu tek boşluksa yazılır; kullanıcı elle yazdıysa dokunulmaz.
function tsSahadaOk(){
  const rows=[...document.querySelectorAll('form .controls-panel')];
  const label=r=>authFold(r.querySelector('label')?.textContent||r.firstElementChild?.textContent||'');
  const text=r=>[...r.querySelectorAll('input,select,textarea,span')].map(e=>e.tagName==='SELECT'?(e.selectedOptions[0]?.textContent||''):(e.value||(e.children.length?'':e.textContent)||'')).join(' ');
  const garanti=rows.some(r=>/(cagri|is emri|ariza|islem|degisim)\s*tip/.test(label(r))&&/garanti/.test(authFold(text(r))));
  if(!garanti)return;
  const src=document.querySelector('[id$="inputCagriAciklamasi" i],[id$="input_cagriaciklamasi" i]')||rows.find(r=>/^(cagri |is emri )?aciklama(si)?\s*:?$/.test(label(r)))?.querySelector('input,textarea,span');
  const desc=src?String(src.value||src.textContent||''):'';
  if(!/sahada\s*ok/i.test(authFold(desc)))return;
  const el=rows.find(r=>/^teknisyen not/.test(label(r)))?.querySelector('input[type=text]:not([readonly]):not(:disabled),input:not([type]):not([readonly]):not(:disabled),textarea:not([readonly]):not(:disabled)')||document.querySelector('form [id$="input_teknisyennotu" i]');
  if(!el||document.activeElement===el||el.value==='SAHADA OK'||el.value.trim()!==''||detailEdits.has(editKey('technicianNote')))return;
  el.value='SAHADA OK';filledTexts.add(el);
  for(const name of ['input','change'])el.dispatchEvent(new Event(name,{bubbles:true}));
}
function appointmentTexts(){
  try{tsSahadaOk();}catch(e){}
  const rows=[...document.querySelectorAll('form .controls-panel')].filter(r=>r.getClientRects().length);
  const pick=re=>{const r=rows.find(x=>re.test(authFold(x.querySelector('label')?.textContent||x.firstElementChild?.textContent||'')));return r&&r.querySelector('input[type=text]:not([readonly]):not(:disabled),input:not([type]):not([readonly]):not(:disabled),textarea:not([readonly]):not(:disabled)');};
  for(const [el,value,kind] of [[pick(/^randevu veren/),'.','appointmentGiver'],[pick(/^teknisyen not/)||document.querySelector('form [id$="input_teknisyennotu" i]'),' ','technicianNote']]){
    if(!el||filledTexts.has(el)||editedClocks.has(el)||document.activeElement===el||el.value!=='')continue;
    if(autoFillSpent(el,kind))continue;
    if(detailEdits.has(editKey(kind)))continue;
    filledTexts.add(el);el.value=value;
    for(const name of ['input','change'])el.dispatchEvent(new Event(name,{bubbles:true}));
  }
}function appointmentClocks(){
  const active=/\/(?:popup)?isemridetaypos\.aspx$/i.test(location.pathname)&&modeOn()&&appointmentVisible();
  document.documentElement.toggleAttribute('data-tdk-appointment',active);
  if(!active)return;
  const fields={};
  for(const el of document.querySelectorAll('form input:is([type=text],[type=time],:not([type])),form select')){
    if(!el.getClientRects().length||el.matches('.rdfd_')||el.closest('#pwDosyalar,.RadGrid,.RadComboBox,.rcbSlide,[role=dialog]'))continue;
    const key=clockName(el);if(!key)continue;
    if(!fields[key])fields[key]=[];fields[key].push(el);
  }
  const only=k=>fields[k]?.length===1?fields[k][0]:null;
  const now=new Date(),hhmm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const end=only('end'),current=now.getHours()*60+now.getMinutes();
  if(end)defaultClock(end,hhmm(current));
  const match=/^([01]?\d|2[0-3]):([0-5]\d)(?::\d\d)?$/.exec(end?.value.trim()||'');
  if(match||!end){
    const earlier=hhmm(((match?Number(match[1])*60+Number(match[2]):current)+1438)%1440);
    defaultClock(only('start'),earlier);defaultClock(only('service'),earlier);
  }
  defaultClock(only('appointment'),'20:00');
  appointmentTexts();
  const dates=[...document.querySelectorAll('form input')].filter(el=>
    (el.type==='text'||el.type==='date') && el.getClientRects().length && !el.matches('.rdfd_') &&
    /randevutarih/.test(authFold([el.id,el.name,el.labels?.[0]?.textContent].join(' ')).replace(/[^a-z]/g,'')));
  if(dates.length===1){
    const date=dates[0];
    const todayText=[String(now.getDate()).padStart(2,'0'),String(now.getMonth()+1).padStart(2,'0'),now.getFullYear()].join('.');
    const siteToday=date.value.trim()===todayText;
    if(date.matches(':disabled,[readonly],[aria-disabled=true]')||document.activeElement===date||editedClocks.has(date)||filledClocks.has(date)||(!siteToday&&!/^[_./\s-]*$/.test(date.value)))return;
    const day=new Date(now.getFullYear(),now.getMonth(),now.getDate()+3,12);
    const saved=detailEdits.get(editKey('appointmentDate'));
    if(saved!==undefined){
      // Her çizimde yeniden yazıp change göndermek ekranı titretiyordu: yalnız farklıysa ve bir kez.
      if(saved&&date.value!==saved&&!autoFillSpent(date,'appointmentDate')){filledClocks.add(date);date.value=saved;date.dispatchEvent(new Event('change',{bubbles:true}));}
      return;
    }
    const widget=date.id&&window.$find?.(date.id.replace(/_dateInput$/i,''));
    if(widget?.get_selectedDate?.()&&!siteToday)return;
    if(autoFillSpent(date,'appointmentDateDefault'))return;
    if(widget?.set_selectedDate){filledClocks.add(date);widget.set_selectedDate(day);return;}
    const dd=String(day.getDate()).padStart(2,'0'),mm=String(day.getMonth()+1).padStart(2,'0'),yy=day.getFullYear();
    const format=(date.placeholder||date.getAttribute('data-date-format')||'').toLowerCase();
    const sep=/^(?:dd|gg)([./-])(?:mm|aa)\1(?:yyyy|aaaa)$/.exec(format)?.[1];
    if(date.type!=='date'&&!sep)return;
    filledClocks.add(date);date.value=date.type==='date'?[yy,mm,dd].join('-'):[dd,mm,yy].join(sep);
    for(const name of ['input','change'])date.dispatchEvent(new Event(name,{bubbles:true}));
  }
}
document.addEventListener('input',event=>{
  if(!event.isTrusted||!event.target.matches?.('input,select'))return;
  const el=event.target,kind=clockName(el)||(/randevutarih/.test(authFold(el.id+' '+el.labels?.[0]?.textContent).replace(/[^a-z]/g,''))?'appointmentDate':'');
  if(kind){editedClocks.add(el);detailEdits.set(editKey(kind),el.value);}
},true);
onLayout(appointmentClocks);
// İşlem Bilgileri: seçimlerin ve periyodik taramanın bitmesini beklemeden saati hazırla.
function prepareStart(check=false){
  const pane=document.getElementById('pwGenel');
  if(!modeOn()||!visible(pane)||document.documentElement.hasAttribute('data-tdk-appointment'))return true;
  // Telerik gizli tarih alanını önce koyar. Virgüllü seçici DOM sırasını izler.
  const clock=kind=>pane.querySelector('input[id$="time_islem'+kind+'saati_dateInput"]')||
    pane.querySelector('input[id$="time_islem'+kind+'saati"]:not(.rdfd_):not([type=hidden])');
  const start=clock('baslama'),end=clock('bitis');
  if(!start||!end||start.disabled||!start.getClientRects().length)return true;
  const time=v=>/^([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/.exec(String(v||'').trim());
  const finish=time(end.value);
  if(!time(start.value)&&finish&&/^[\s_:.-]*$/.test(start.value)&&document.activeElement!==start&&!start.readOnly&&!editedClocks.has(start)){
    const key=editKey('start'), mins=(+finish[1]*60 + +finish[2]+1438)%1440;
    const value=detailEdits.get(key)??(String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0'));
    if(time(value)){
      const picker=window.$find?.(start.id.replace(/_dateInput$/,''));
      const input=picker?.get_dateInput?.();
      if(input?.set_value)input.set_value(value);
      else{
        start.value=value;
        for(const name of ['input','change'])start.dispatchEvent(new Event(name,{bubbles:true}));
      }
    }
  }
  if(!check)return true;
  if(!pane.isConnected||flowBusy())return false;
  const missing=!finish?end:!time(start.value)?start:null;
  if(!missing)return true;
  missing.focus();
  const hint=document.getElementById('tdk-saatgir');
  if(hint){
    hint.textContent=missing===end?'Bitiş saatini kontrol edin':'Başlama saatini kontrol edin';
    setTimeout(()=>{if(hint.isConnected&&hint.textContent.endsWith('kontrol edin'))hint.textContent='Bitişten 1 dk önce';},2500);
  }
  return false;
}
// İşlem Bilgileri'ne girince bir kez başa dön. Sonraki çizimlerde kullanıcının konumunu koru.
let tsGenelAcik=false;
onLayout(()=>{
  if(flowBusy())return;
  const pane=document.getElementById('pwGenel'), acik=visible(pane);
  if(acik&&!tsGenelAcik&&!pane.contains(document.activeElement))window.scrollTo(0,0);
  tsGenelAcik=acik;
  if(acik)prepareStart();
});
/* Bölüm 4 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos/i.test(location.pathname)) return;

  function fold(s) {
    return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  }
  var gk = 'tdkDet', d, now = Date.now();
  try { d = JSON.parse(sessionStorage.getItem(gk) || '{}'); } catch (e) { d = {}; }
  if (!d.t || now - d.t > 120000) d = { t: now, n: 0 };
  if (d.n >= 8) return;
  d.n++;
  try { sessionStorage.setItem(gk, JSON.stringify(d)); } catch (e) {}

  var CTRL = 'input:not([type=hidden]):not([type=image]):not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]),select,textarea';
  function field(label) {
    var pane=document.getElementById('pwGenel');
    var want = fold(label), best = null, all = pane.querySelectorAll('td,th,span,label,div,b');
    for (var i = 0; i < all.length; i++) {
      var el = all[i], t = fold(el.textContent);
      if (t.indexOf(want) !== 0 || t.length > want.length + 6) continue;
      if (!best || best.contains(el)) best = el;
    }
    if (!best) return null;
    var c = pane.querySelectorAll(CTRL);
    for (var j = 0; j < c.length; j++) {
      if (best.contains(c[j])) continue;
      if (best.compareDocumentPosition(c[j]) & Node.DOCUMENT_POSITION_FOLLOWING) return c[j];
    }
    return null;
  }
  // sessiz: sitenin yenileme bağı bu değişimde çalışmaz; değer, hemen arkasından gelen tek yenilemeyle gider.
  function fire(el, sessiz) {
    var bag = sessiz && el.getAttribute('onchange');
    if (bag) el.removeAttribute('onchange');
    try { fireAll(el); } finally { if (bag) el.setAttribute('onchange', bag); }
  }
  function fireAll(el) {
    ['input', 'change', 'blur'].forEach(function (n) { el.dispatchEvent(new Event(n, { bubbles: true })); });
  }
  function setText(el, v) {
    if (document.activeElement === el) return;
    el.value = v; fire(el);
  }
  function setSel(el, test, sessiz) {
    for (var i = 0; i < el.options.length; i++) {
      if (test(fold(el.options[i].text))) {
        if (el.selectedIndex === i) return true;
        el.selectedIndex = i; if (!sessiz && /__doPostBack/.test(el.getAttribute('onchange') || '')) tsOrtuTut(); fire(el, sessiz); return true;
      }
    }
    return false;
  }
  function p2(n) { return (n < 10 ? '0' : '') + n; }

  var t0 = Date.now(), tries = 0, timer;
  function selBy(label, test, miss, sessiz) {
    var el = field(label);
    if (!el || el.tagName !== 'SELECT') { miss.push(label + '(alan yok)'); return; }
    if (!el.__tdkBound) {
      el.__tdkBound = true;
      var onUser = function (ev) {
        if (el.__tdkAuto) return;
        if (ev && ev.isTrusted === false) return; // bizim/sitenin programatik değişimi sayılmaz
        el.__tdkManual = true;
        try { el.setAttribute('data-tdk-manual', '1'); } catch (x) {}
      };
      el.addEventListener('change', onUser);
      el.addEventListener('input', onUser);
    }
    if (el.__tdkManual) return;
    var ok;
    el.__tdkAuto = true;
    try { ok = setSel(el, test, sessiz); } finally { el.__tdkAuto = false; }
    if (!ok) { miss.push(label + '(secenek yok: ' + [].map.call(el.options, function (o) { return o.text; }).join('/') + ')'); return; }
  }
  function step() {
    if (Date.now() - t0 > 1200000) { tsGenelDolar = false; return clearInterval(timer); } // 20 dk boyunca adım adım doldur
    try {
      if (document.hidden||!visible(document.getElementById('pwGenel'))||flowBusy()) return;
      prepareStart();
      var el, miss = [], banka = tsBankaPlan();
      // Site, Faaliyet Alanı ya da banka değişince sayfayı baştan yükler. Betiğin seçtiği değer yenilemeden yazılır, İleri'ye basınca formla birlikte gider
      // (kullanıcı, 2026-12-27: "işlem bilgilerine geçince bir kere yeniliyo sayfayı"). Elle seçimde site eskisi gibi yeniler.
      if (!tsSektorElle()) selBy('Faaliyet Alani', function (t) { return t.indexOf('avm') === 0; }, miss, true);
      selBy('Isyeri Sahibine Ulasildi', function (t) { return t.indexOf('evet') === 0; }, miss);
      el = field('Ariza Tipi');
      if (el && el.tagName === 'SELECT' && !el.matches(':disabled,[aria-disabled=true]') &&
          tsFaultEmpty(el) && !detailEdits.has(editKey('fault')) && !el.__tdkManual && document.activeElement !== el) {
        selBy('Ariza Tipi', function (t) { return t.replace(/[^a-z0-9]/g, '').indexOf('haberlesmeayarlariyapildi') >= 0; }, miss);
      }
      if (flowBusy()) return;
      if ((el = document.getElementById('input_yetkili') || field('Yetkili'))) {
        if (!el.__tdkBound) {
          el.__tdkBound = true;
          var markManual = function (ev) { try { if (ev && ev.isTrusted === false) return; el.setAttribute('data-tdk-manual', '1'); window.__tdkYetkiliManual = true; } catch (x) {} };
          el.addEventListener('input', markManual);
          el.addEventListener('keydown', markManual);
          el.addEventListener('paste', markManual);
          el.addEventListener('cut', markManual);
          el.addEventListener('change', markManual);
        }
        if (!el.value && !window.__tdkYetkiliManual && el.getAttribute('data-tdk-manual') !== '1') setText(el, 'KAŞE');
      } else miss.push('Yetkili');
      if ((el = document.getElementById('input_teknisyennotu') || field('Teknisyen Notu'))) { if (el.value !== ' ' && !el.value.trim()) setText(el, ' '); try { tsSahadaOk(); } catch (e) {} } else miss.push('Not');
      if (banka) tsBankaSec(banka);
      if (++tries % 6 === 0) console.log('[TDK] detay: sorunlar =', miss.join(' ; ') || 'yok');
    } catch (e) { console.log('[TDK] detay doldurma hatası', e); }
  }
  tsGenelDolar = true;
  onLayout(step);
  timer = setInterval(step, 1800);
})();

/* Bölüm 5 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/\/popup\/|\/(?:popup)?isemridetaypos\.aspx$/i.test(location.pathname)) return;
  function qs(s) { return document.querySelector(s); }
  function bildirim() { var bn = ''; try { new URLSearchParams(location.search).forEach(function (v, k) { if (k.toLowerCase() === 'bildirimno') bn = v; }); } catch (e) {} return bn; }
  function nextEl() { return document.getElementById('pw_gonext') || qs('.Navigations input.button_skin_next'); }
  function prevEl() {
    var nav = qs('.Navigations'); if (!nav) return null;
    var l = nav.querySelectorAll('input,button,a');
    for (var i = 0; i < l.length; i++) {
      var b = l[i];
      if (b.id === 'pw_gonext') continue;
      if (/prev|back|geri|onceki/i.test((b.id || '') + ' ' + (b.className || '') + ' ' + (b.name || ''))) return b;
    }
    return null;
  }
  function actionAvailable(b) {
    return !!(b && !b.disabled && !b.hidden && b.getAttribute('aria-disabled') !== 'true' &&
      b.getClientRects().length && getComputedStyle(b).visibility === 'visible');
  }
  function auxiliaryNoExchange() {
    var input=document.getElementById('cb_yrdmalzeme_yok');
    var pane=input&&input.closest('#pwYrdMalzemeler');
    return !!(pane&&pane.getClientRects().length&&getComputedStyle(pane).visibility==='visible'&&input.checked);
  }
  function movement(){
    var cb=document.querySelector('#pwGenel input[type=checkbox][id*="malzemecihaz" i]');
    return cb&&/malzemecihazhar[ae]ketivarmi$/.test(authFold(cb.id))&&nativeUsablePane(cb)?cb:null;
  }
  function nativeUsablePane(el){
    return !!(el.getClientRects().length && getComputedStyle(el).visibility==='visible');
  }
  function closingAction() {
    if(cockpitTabKind(document.getElementById('ctl00_ContentPlaceHolder1_RadTabPos'))==='dosyalar' ||
      !/\/(?:popup)?isemridetaypos\.aspx$/i.test(location.pathname))return null;
    var direct=movement()?.checked||auxiliaryNoExchange(),end=document.getElementById('pwEksikAriza');
    var finalPane=end&&nativeUsablePane(end);
    var nx=nextEl(),pv=prevEl();
    const problemStep=!!(actionAvailable(pv)&&!actionAvailable(nx)&&Array.from(document.querySelectorAll('form .controls-panel,form label')).some(e=>nativeUsablePane(e)&&/sorun nedeni/.test(authFold(e.textContent))));
    const appointment=appointmentVisible();
    // Yalnız sitenin yeşil kapatma/onay düğmesi.
    const isTick=function(b){var img=b.querySelector('img');return /btnincidentconfirm|button_skin_ok/.test(authFold(b.id+' '+b.className))||/(?:^|[\/_. -])(?:tick|accept|confirm|approve|check(?:mark)?|ok|onay)(?:[_-]?(?:green|\d+))?\.(?:gif|png|jpg|svg)/.test(authFold((b.getAttribute('src')||'')+' '+(img?.getAttribute('src')||'')));};
    // Site onay düğmesini bazen İleri de dururken gösterir; adım kuralı onu kaçırıyor, eski düğme açıkta kalıyordu. Yön düğmelerinin kutusunda tek onay düğmesi varsa odur.
    const spare=()=>{
      const own=[...(qs('.Navigations')?.parentElement?.querySelectorAll('input[type=image],input[type=submit],input[type=button],button,a[href],a[onclick]')||[])].filter(b=>b!==nx&&b!==pv&&!b.matches(':disabled')&&!b.closest('#sap_incident_screen,#tdk-quick,#tk-complete,#tk-final-action,#tdk-topnav,dialog,[role=dialog]')&&isTick(b)&&actionAvailable(b));
      return own.length===1?own[0]:null;
    };
    if(!appointment&&!problemStep&&!direct&&!finalPane&&(actionAvailable(nx)||document.documentElement.dataset.tdkEnd==='0'))return spare();
    var scope=problemStep||appointment||direct||finalPane||(!actionAvailable(nx)&&actionAvailable(pv))?document:qs('.Navigations');
    if(!scope)return null;
    var matches=Array.from(scope.querySelectorAll('input[type=image],input[type=submit],input[type=button],button,a[href],a[onclick]')).filter(function(b){
      if(b===nx||b===pv||b.closest('#tdk-quick,#tk-complete,#tk-final-action,#tdk-topnav,dialog,[role=dialog],[role=alertdialog],.sweet-alert,.swal2-popup,.RadGrid,#pwDosyalar,.RadComboBox,.RadPicker,.RadCalendar,.RadTimeView,.RadTimePicker,.rcTable,.RadToolBar,.ts-bank-picks,.ts-bfo')||b.matches(':disabled'))return false;
      var img=b.querySelector('img');
      var key=authFold([b.id,b.name,b.className,b.title,b.alt,b.value,b.getAttribute('aria-label'),b.textContent,b.getAttribute('src'),img?.alt,img?.getAttribute('src')].join(' '));
      if(/closeincident(?:yes|no)|iptal|cancel|silme|delete|upload|yukle|dosya|logout|cikis|popupclose|prev|next/.test(key))return false;
      var named=(appointment&&/(?:btn|pw)?randevu[_ ]*(?:gonder|kaydet|kapat|onayla)|(?:btn|pw)[_ ]*(?:onayla|ok)(?:\s|$)/.test(key))||/bitir|finish|btncloseincident(?:\s|$)|(?:isi|isemri|cagri|btn|is emrini|cagriyi)[_ ]*kapat|button_skin_(?:save|ok)|gosave|goend|gosubmit/.test(key);
      var tick=/(?:^|[\/_. -])(?:tick|accept|confirm|approve|check(?:mark)?|ok|onay)(?:[_-]?(?:green|\d+))?\.(?:gif|png|jpg|svg)/.test(key);
      return (named||tick||(b.closest('.Navigations')&&/kapat|close/.test(key)))&&actionAvailable(b);
    });
    matches=matches.filter(isTick);
    if(matches.length===1)return matches[0];
    const scoped=finalPane?matches.filter(el=>end.contains(el)):[];
    return scoped.length===1?scoped[0]:spare();
  }
  function finishPanel(kb){
    var quick=document.getElementById('tdk-quick'),pins=document.getElementById('tdk-ids');
    if(!quick)return;
    var anchor=quick;
    while(anchor.nextElementSibling?.matches('#tdk-job-pins-v535,#tdk-job-summary-v535,#tdk-ids'))anchor=anchor.nextElementSibling;
    var box=document.getElementById('tk-complete');
    if(!box){
      box=document.createElement('div');box.id='tk-complete';
      // Sitenin "Hiçbir Malzeme ve Cihaz Hareketi Yok" kutusu, "Malzeme var / yok" gibi iki düğme (kullanıcı isteği, 2026-12-27).
      var sw=document.createElement('div');sw.id='ts-hrk-sec';sw.setAttribute('role','group');sw.setAttribute('aria-label','Malzeme ve cihaz hareketi');
      // Altındaki küçük yazı ne olacağını söyler: "var" cihaz ve malzeme adımlarına gider, "yok" seçilince iş bu sayfadan kapatılır.
      [['Stok hareketi var','Cihaz ve malzeme gir'],['Stok hareketi yok','Direkt işi kapat',1]].forEach(function(x){
        var b=document.createElement('button'),ad=document.createElement('b'),alt=document.createElement('small');b.type='button';ad.textContent=x[0];alt.textContent=x[1];b.append(ad,alt);if(x[2])b.dataset.yok='';
        b.onclick=function(){var cb=movement();if(cb&&!cb.matches(':disabled')&&cb.checked!==!!x[2]){cb.click();refresh();}};
        sw.append(b);
      });
      box.append(sw);
    }
    if(anchor.nextElementSibling!==box)anchor.after(box);
    if(kb.parentNode!==box&&kb.parentNode?.id!=='tk-final-action')box.append(kb);
    var toggle=box.firstElementChild;
    var input=movement();
    if(cockpitTabKind(document.getElementById('ctl00_ContentPlaceHolder1_RadTabPos'))==='dosyalar')input=null;
    if(toggle._cb!==input){
      toggle._cb?.removeAttribute('data-tk-original');
      toggle._cb=input;
    }
    toggle.hidden=!input;
    if(input){
      input.setAttribute('data-tk-original','');
      tsSecBoya(toggle,input);
    }
  }
  function termOpen() {
    var tl = document.getElementById('terminal_ortaklik_link');
    if (tl) { tl.click(); return; }
    var bn = bildirim();
    if (bn && typeof window.ShowPopupByReturnValue === 'function') window.ShowPopupByReturnValue(bn, 'Y', 'popupisemridetayposbankalar.aspx');
  }
  function pill(txt, arrow, bg, fn, left) {
    var b = document.createElement('button');
    b.type = 'button';
    b.style.cssText = 'flex:none;display:inline-flex;align-items:center;gap:6px;height:46px;padding:' + (left ? '0 14px 0 5px' : '0 5px 0 14px') + ';border:2.5px solid #2b2d33;border-radius:999px;background:' + bg + ';color:#1f2128;font:900 15px system-ui,sans-serif;letter-spacing:.5px;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.28)';
    var s = document.createElement('span'); s.textContent = txt;
    var c = document.createElement('span'); c.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2b2d33" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">' + (arrow === '←' ? '<path d="M20 12H4M10 5l-7 7 7 7"/>' : '<path d="M4 12h16M14 5l7 7-7 7"/>') + '</svg>';
    c.style.cssText = 'width:36px;height:36px;border-radius:50%;background:#fff;border:2.5px solid #2b2d33;display:inline-flex;align-items:center;justify-content:center;font:900 17px/1 system-ui,sans-serif';
    if (left) { b.appendChild(c); b.appendChild(s); } else { b.appendChild(s); b.appendChild(c); }
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (b.dataset.off === '1') return; fn(); });
    return b;
  }
  function build() {
    var bar = document.getElementById('tdk-quick');
    if (bar && document.body.contains(bar)) return;
    var tab = document.getElementById('ctl00_ContentPlaceHolder1_RadTabPos'), multi = document.getElementById('ctl00_ContentPlaceHolder1_RMPsapscreen');
    if (!tab && !multi) return;
    bar = document.createElement('div');
    bar.id = 'tdk-quick';
    bar.style.cssText = 'display:flex;flex-direction:column;gap:10px;margin:10px 4px';
    var ids = document.createElement('div');
    ids.id = 'tdk-ids';
    ids.style.cssText = 'display:flex;gap:10px';
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:10px';
    var tb = document.createElement('button');
    tb.type = 'button';
    var termLabel = document.createElement('span');
    termLabel.textContent = 'Terminal'; tb.appendChild(termLabel);
    tb.style.cssText = 'flex:1 1 0;min-width:0;height:46px;padding:4px 8px;border:0;border-radius:12px;background:linear-gradient(135deg,#6f9bf2,#3f6fd8);color:#fff;font:800 13px/1.15 system-ui,sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.25);cursor:pointer';
    tb.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); termOpen(); });
    var gb = pill('Geri', '←', 'linear-gradient(135deg,#f9a3a3,#ec7078)', function () { var p = prevEl(); if (p) p.click(); });
    var nb = pill('İleri', '→', 'linear-gradient(135deg,#8fe0b0,#3dbb78)', function () {
      if(!modeOn()||flowBusy()||!prepareStart(true))return;
      continueBankStep(nb,()=>{
        const n=nextEl();
        if(!actionAvailable(n))return;
        // Bankalar sayfasında kullanıcı İleri'ye basana kadar bekle.
        n.click();
      });
    }, true);
    gb.id = 'tdk-geri'; nb.id = 'tdk-ileri'; tb.id = 'tdk-term';
    var kb = document.createElement('button');
    kb.type = 'button'; kb.id = 'tdk-kapat';
    kb.innerHTML = '<span style="font-size:17px">✔</span> İŞİ KAPAT';
    kb.style.cssText = 'display:none;flex:.5 1 0;min-width:0;height:46px;padding:4px 6px;border:0;border-radius:12px;background:#98e4c4;color:#112f24;font:800 15px/1.15 system-ui,sans-serif;box-shadow:none;cursor:pointer;align-items:center;justify-content:center;gap:4px;text-align:center';
    kb.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var c = closingAction(); if (!c || c!==kb._action || kb.disabled) return; kb.disabled=true; setTimeout(function(){kb.disabled=false;},1400); if(!tsRandevu())tsMarkFinish((document.querySelector('[id$="inputBildirimNo"]')||{}).value||bildirim()); window.__tsSfOpened=null; try { if (window.__tdkKapatStart) window.__tdkKapatStart(); } catch (x) {} c.click(); });
    row.appendChild(tb); row.appendChild(kb); row.appendChild(gb); row.appendChild(nb);
    // Üye/terminal kutusu her adımda düğmelerin altında sabit dursun.
    bar.appendChild(row); bar.appendChild(ids);
    if (tab) tab.parentNode.insertBefore(bar, tab.nextSibling); else multi.parentNode.insertBefore(bar, multi);
    try { console.log('[TDK] üst butonlar eklendi; geri=' + (prevEl() ? (prevEl().id || prevEl().className) : 'yok') + ' ileri=' + (nextEl() ? 'var' : 'yok')); } catch (e) {}
  }
  function refresh() {
    if(document.querySelector('#tdk-status-dialog[open]'))return;
    var nx = nextEl();
    var nxVis = actionAvailable(nx);
    var g = document.getElementById('tdk-geri'), n = document.getElementById('tdk-ileri');
    if (g) { var og = actionAvailable(prevEl()) ? '0' : '1'; g.dataset.off = og; g.disabled = og==='1'; g.style.opacity = og === '1' ? '.35' : '1'; }
    // Son adımda (Eksik ve arızalı) site İleri'yi gösterse de gidilecek yer yok: düğme sönük durur, göz İşi Kapat'a gider.
    var endPane = document.getElementById('pwEksikAriza'), lastStep = !!(endPane && nativeUsablePane(endPane));
    if (n) { var on = nxVis && !lastStep ? '0' : '1'; n.dataset.off = on; n.disabled = !nxVis; n.style.opacity = on === '1' ? '.35' : '1'; }
    var kb = document.getElementById('tdk-kapat'), tb2 = document.getElementById('tdk-term');
    if (kb && tb2) {
      finishPanel(kb);
      var tbTab=document.getElementById('ctl00_ContentPlaceHolder1_RadTabPos');
      document.documentElement.toggleAttribute('data-tdk-files-view',cockpitTabKind(tbTab)==='dosyalar');
      var oc = cockpitTabKind(tbTab)!=='dosyalar' ? closingAction() : null, atEnd = !!oc;
      kb.style.display = atEnd ? 'inline-flex' : 'none';
      kb._action=oc;
      const quickFinish=!!(movement()?.checked||auxiliaryNoExchange());
      document.documentElement.toggleAttribute('data-tdk-dim-genel',!!(atEnd&&movement()?.checked));
      let slot=document.getElementById('tk-final-action');
      if(atEnd&&!quickFinish){
        if(!slot){slot=document.createElement('div');slot.id='tk-final-action';}
        const multi=document.getElementById('ctl00_ContentPlaceHolder1_RMPsapscreen');
        const form=oc.closest('form');
        const ids=document.getElementById('tdk-ids');
        const anchor=document.documentElement.hasAttribute('data-tdk-appointment')&&ids?.isConnected&&ids.closest('form')===form?ids:multi?.isConnected&&multi.closest('form')===form?multi:oc.closest('.Navigations');
        if(anchor?.parentNode){if(anchor.nextElementSibling!==slot)anchor.after(slot);}
        else if(form){if(slot.parentNode!==form||slot!==form.lastElementChild)form.append(slot);}
        else if(!slot.isConnected)document.getElementById('tk-complete').after(slot);
        if(kb.parentNode!==slot)slot.append(kb);
      }else if(slot){document.getElementById('tk-complete').append(kb);slot.remove();}
      // Servis formu yazdır: kapanış adımında İşi Kapat düğmesinin altında, iş kapandıktan sonra da aynı yerde. Diğer adımlarda gizli (tsPrintHere).
      // Gerçek <a target=_blank>: dokununca açılır pencere engeline takılmadan yeni sekmede açılır.
      (function(){
        var no=String((document.querySelector('[id$="inputBildirimNo"]')||{}).value||new URLSearchParams(location.search).get('bildirimno')||'').trim();
        var sf=document.getElementById('ts-sf-print');
        if(!/^\d{6,14}$/.test(no)||!tsPrintHere(no,atEnd,tsStep(),!!document.querySelector('select[id$="ddlDurumDetay_pwDurumDetay"]:disabled'))||tsRandevu()||tsFormless(no,atEnd)){if(sf)sf.style.display='none';return;}
        var href=location.origin+'/TEKNODESK/SAPCONTENT/popup/pages/popupPrintServiceForm.aspx?bildirimno='+encodeURIComponent(no);
        if(!sf){
          sf=document.createElement('a');sf.id='ts-sf-print';sf.target='_blank';sf.rel='opener';
          sf.innerHTML='<span aria-hidden="true">🖨</span> Servis formu yazdır';
          sf.style.cssText='grid-column:1/-1;grid-row:3;order:99;flex:1 1 100%;display:flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;width:100%;min-height:48px;margin:8px 0 0;padding:0 14px;border-radius:12px;background:#15803d!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:800 15px system-ui,sans-serif;text-decoration:none';
          sf.addEventListener('click',function(){window.__tsSfOpened={t:Date.now(),href:sf.href};},true);
        }
        if(sf.href!==href)sf.href=href;
        if(kb.nextElementSibling!==sf)kb.after(sf);
        sf.style.display='flex';
      })();
      var label=tsRandevu()?' Randevu Gir':quickFinish?' İŞ EMRİNİ BİTİR':' İşi Kapat';
      if(kb.lastChild.nodeValue!==label)kb.lastChild.nodeValue=label;
      document.querySelectorAll('[data-tdk-ghost]').forEach(function(el){
        if(el!==oc)el.removeAttribute('data-tdk-ghost');
      });
      if(oc&&!oc.hasAttribute('data-tdk-ghost'))oc.setAttribute('data-tdk-ghost','1');
    }
    const dd=document.querySelector('[id$="ddlDurumDetay_pwDurumDetay"]');
    const locked=dd&&(dd.matches(':disabled,[readonly],[aria-disabled=true]'));
    const existing=Array.from(document.querySelectorAll('button,input[type=button],a[title],input[type=image]')).some(el=>el.id!=='tk-reset-detail'&&actionAvailable(el)&&/^(yenile|refresh)$/.test(authFold(el.title||el.value||el.alt||el.textContent)));
    let reset=document.getElementById('tk-reset-detail');
    if(!locked||existing)reset?.remove();else if(!reset){reset=document.createElement('button');reset.type='button';reset.id='tk-reset-detail';reset.textContent='Yenile';reset.style.cssText='background:#243a43;color:#c2efdd;border:1px solid #46645c;border-radius:10px;min-height:42px;margin-top:6px;padding:6px 16px';reset.onclick=()=>{if(confirm('Kaydedilmemiş bilgiler ve seçilen dosyalar kaybolabilir. İş emri baştan açılsın mı?'))location.assign(location.href.split('#')[0]);};(dd.closest('.controls-panel')||dd.parentNode).append(reset);}
    var tl = document.getElementById('terminal_ortaklik_link');
    if (tl && tl.style.display !== 'none') jobHide(tl);
  }
  onLayout(function () { build(); refresh(); });
  document.addEventListener('input',e=>{if(e.target.matches?.('input[type=time],input[id$=_dateInput],input[id*=saat i]'))scheduleLayout();},true);
  document.addEventListener('change',function(e){if(e.target.matches?.('input[type=checkbox]'))requestAnimationFrame(refresh);});
})();

/* Bölüm 6 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos/i.test(location.pathname)) return;
  function fold(x) { return tsFoldLabel(x); }
  var ALWAYS = { 'puan': 1, 'super puan': 1, 'super puan bitis tarihi': 1, 'yeni pos modeli': 1, 'subeden mi': 1, 'uye isyeri numarasi': 1, 'tckn/vkn/vdairesi': 1 };
  var IF_EMPTY = { 'oncelik': 1, 'proje': 1, 'musteri cagri no / ref.no': 1, 'banka sube': 1 };
  function valOf(row) {
    var i = row.querySelector('input:not([type=hidden]),textarea,select');
    return i ? String(i.value || '').trim() : null;
  }
  function tidy() {
    var rows = document.querySelectorAll('.controls-panel'), adi = '';
    [].forEach.call(rows, function (r) {
      var lb = r.firstElementChild; if (!lb) return;
      var k = fold(lb.textContent);
      if (k === 'uye isyeri adi') adi = valOf(r) || '';
    });
    [].forEach.call(rows, function (r) {
      var lb = r.firstElementChild; if (!lb) return;
      if (r.contains(document.getElementById('terminal_ortaklik_link'))) { if (!r.querySelector('#ddlDurumDetay_pwDurumDetay') && r.style.display !== 'none') jobHide(r); return; }
      var k = fold(lb.textContent), hide = false;
      if (ALWAYS[k] || /musteri cagri no/.test(k)) hide = true;
      else if (IF_EMPTY[k]) { var inp = r.querySelector('input[readonly]'); hide = !!inp && !String(inp.value || '').trim(); }
      else if (k === 'uye isyeri ticari adi') { var v = valOf(r); hide = !!v && v === adi; }
      if (hide && r.style.display !== 'none') jobHide(r);
    });
    [].forEach.call(document.querySelectorAll('.controls-panel *'), function (e) {
      if (e.children.length || e.style.display === 'none') return;
      var k2 = fold(e.textContent);
      if (k2 === 'terminal-ortaklik bilgileri' || k2 === 'durum detayi') jobHide(e);
    });
    var ib0 = document.getElementById('tdk-ids');
    if (ib0 && !ib0.children.length) {
      var bn = '', sp = new URLSearchParams(location.search);
      sp.forEach(function (v, k) { if (k.toLowerCase() === 'bildirimno') bn = v; });
      var info = null; try { info = (JSON.parse(localStorage.getItem('tdk_ids') || '{}'))[bn]; } catch (e) {}
      var items = [];
      if (info && info.u) items.push(['ÜYE', info.u]);
      if (info && info.t) items.push(['TRM', info.t]);
      if (!items.length) { var pn = document.getElementById('inputUyeIsYeriNo'); if (pn && pn.value) items.push(['İŞYERİ NO', pn.value]); }
      if (items.length) {
        var ib = ib0;
        items.forEach(function (it) {
          var c = document.createElement('button');
          c.type = 'button';
          c.title = 'Kopyalamak için dokun';
          c.style.cursor='pointer';c.dataset.tdkPinType=it[0]==='TRM'?'terminal':'member';
          var label=document.createElement('span'), number=document.createElement('strong');
          label.textContent=it[0]==='TRM'?'Terminal no':'Üye işyeri no';
          number.textContent=it[1];
          c.append(label,number);
          c.addEventListener('click', function (e) { e.preventDefault(); (window.__tdkCopyPin||(window.__tdkCopyPin=function(b,t){var done=function(){b.setAttribute('data-tdk-copied','');clearTimeout(b.__cpT);b.__cpT=setTimeout(function(){b.removeAttribute('data-tdk-copied');},1500);};var fb=function(){var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;left:-999px;top:0;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(x){}a.remove();done();};try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fb);else fb();}catch(x){fb();}}))(c, it[1]); });
          ib.appendChild(c);
        });
      }
    }
    var tel = document.getElementById('inputTelefon');
    if (tel && !document.getElementById('tdk-call')) {
      var nums = [], seen = {}, t = tel.textContent || '';
      (t.match(/\+?\d[\d\s().-]{8,}\d/g) || []).forEach(function (r) { var d = r.replace(/\D/g, '').replace(/^0+/, ''); if (/^90\d{10}$/.test(d)) d = d.slice(2); if (/^[2-5]\d{9}$/.test(d)) { var n = '0' + d; if (!seen[n]) { seen[n] = 1; nums.push(n); } } });
      if (nums.length) {
        var box = document.createElement('div');
        box.id = 'tdk-call';
        box.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;margin-top:8px';
        nums.forEach(function (n) {
          var a = document.createElement('a');
          a.href = 'tel:' + n;
          a.textContent = '📞 ARA  ' + n.replace(/^(\d{4})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4');
          a.style.cssText = 'display:inline-block;font:800 15px system-ui,sans-serif;color:#fff;background:#16794c;border-radius:12px;padding:12px 16px;min-height:46px;text-decoration:none;box-shadow:0 2px 6px rgba(0,0,0,.3)';
          box.appendChild(a);
        });
        tel.parentNode.appendChild(box);
      }
    }
  }
  var DD = 'ddlDurumDetay_pwDurumDetay';
  function durumStil() {
    if (!document.getElementById('tdk-dd-css')) {
      var st = jobStyle();
      st.id = 'tdk-dd-css';
      st.textContent = '#' + DD + '{width:100%!important;max-width:100%!important;box-sizing:border-box!important;height:54px!important;font:800 19px system-ui,sans-serif!important;padding:0 12px!important;border:3px solid #8b5cf6!important;border-radius:14px!important;background:#f1ecff!important;color:#2b1a5e!important;box-shadow:0 3px 10px -3px rgba(124,58,237,.45)!important}' +
        '#' + DD + '[data-tdk-st="ok"]{background:#dff5e6!important;border-color:#2fae66!important;color:#14532d!important}' +
        '#' + DD + '[data-tdk-st="wait"]{background:#fff3d6!important;border-color:#e0a42f!important;color:#6b4200!important}' +
        '#' + DD + '[data-tdk-st="bad"]{background:#fde2e2!important;border-color:#e0585f!important;color:#7f1d1d!important}' +
        '#' + DD + ' option{font-size:18px;font-weight:700;padding:10px 12px}' +
        '#' + DD + ' option[value="BŞRL"]{background:#dff5e6;color:#14532d}#' + DD + ' option[value="BEKL"]{background:#fff3d6;color:#6b4200}#' + DD + ' option[value="SRNL"]{background:#fde2e2;color:#7f1d1d}';
      document.head.appendChild(st);
    }
    var dd = document.getElementById(DD);
    if (dd) {
      var k = ({ 'BŞRL': 'ok', 'BEKL': 'wait', 'SRNL': 'bad' })[dd.value] || 'none';
      if (dd.getAttribute('data-tdk-st') !== k) dd.setAttribute('data-tdk-st', k);
    }
  }
  onStyle(durumStil);
  onLayout(function () { tidy(); durumStil(); });
})();

/* Bölüm 7 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (session) { try { sessionStorage.setItem('tdkLast', JSON.stringify({u:location.href,t:Date.now()})); } catch (e) {} return; }
  var K_LAST = 'tdkLast', K_RET = 'tdkReturn', K_OUT = 'tdkLogout';
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function js(k) { try { return JSON.parse(ss(k) || 'null'); } catch (e) { return null; } }
  function fold(s) { return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a,button,input,li,span') : null;
    if (!el) return;
    if (/^(cikis|cikis yap|oturumu kapat|logout|log out|sign out)$/.test(fold(el.textContent || el.value))) ss(K_OUT, String(Date.now()));
  }, true);
  var path = location.pathname;
  if (/login\.aspx/i.test(path)) {
    var out = +ss(K_OUT) || 0, last = js(K_LAST);
    if (out && Date.now() - out < 120000) { ss(K_LAST, ''); ss(K_RET, ''); return; }
    if (last && last.u && Date.now() - last.t < 8 * 3600000) ss(K_RET, JSON.stringify({ u: last.u, t: Date.now() }));
    return;
  }
  var ret = homePage || fromLoginSubmission ? null : js(K_RET);
  if (homePage || fromLoginSubmission) ss(K_RET, '');
  if (ret) {
    ss(K_RET, '');
    if (ret.u && Date.now() - ret.t < 180000 && ret.u !== location.href) {
      ss('tdkFresh', '');   // otomatik menü gezintisi bu sayfayı bozmasın
      try { console.log('[TDK] oturum sonrası eski sayfaya dönülüyor'); } catch (e) {}
      location.replace(ret.u);
      return;
    }
  }
  if (!/(\/$|\/(default|index|home|main|anasayfa|dashboard)[^\/]*$)/i.test(path) && !/error|hata/i.test(path)) ss(K_LAST, JSON.stringify({ u: location.href, t: Date.now() }));
})();

/* Bölüm 7 */
(function () {
  'use strict';
  if (window.top !== window) return;
  var KEY = 'tdk_eirs', day = new Date().toDateString(), seen = false;
  if (/StockReportEIrsaliye/i.test(location.pathname)) { try { sessionStorage.removeItem(KEY); } catch (e) {} return; }
  var URL = '/TEKNODESK/SAPCONTENT/Forms/StockReportEIrsaliye.aspx?opentype=new';
function tsDay(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
  let observed=0;
  function warnOn(){
    const dialogs=document.querySelectorAll('.tdk-uyari,.sweet-alert,.swal-modal,.swal2-popup,.modal-content,.ui-dialog,.jconfirm-box,.rwWindowContent,[role=alertdialog],dialog[open],[role=dialog]');
    for(const dialog of dialogs){
      if(!dialog.getClientRects().length||dialog.getAttribute('aria-hidden')==='true'||getComputedStyle(dialog).visibility==='hidden')continue;
      const text=dialog.textContent.toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/\s+/g,' ');
      if(!/irsaliye/.test(text)||!/oluşturmad/.test(text))continue;
      if(/teknoser\s+uyar/.test(text)&&text.includes(tsDay())&&/tarihine ait e\s*[-–]?\s*irsaliye.{0,16}oluşturmadiniz/.test(text)&&!observed){
        observed=Date.now();
        try{sessionStorage.setItem('ts-ei-notice',String(observed))}catch{}
      }
      return true;
    }
    return false;
  }
  function clr() { try { sessionStorage.removeItem(KEY); } catch (e) {} }
  function show() {
    if (document.getElementById('tdk-eirs')) return;
    try { sessionStorage.setItem(KEY, day); } catch (e) {}
    var w = document.createElement('div');
    w.id = 'tdk-eirs'; owned(w);
    w.style.cssText = 'position:fixed;left:12px;right:12px;bottom:14px;z-index:2147483000;display:flex;gap:8px';
    var b = document.createElement('a');
    b.href = URL; b.target = '_blank'; b.rel = 'noopener';
    b.innerHTML = '📄 E-İRSALİYE OLUŞTUR <span style="font-size:12px;font-weight:600;opacity:.85">(yeni sekme)</span>';
    b.style.cssText = 'flex:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:54px;font:800 17px system-ui,sans-serif;color:#fff;text-decoration:none;border-radius:16px;background:linear-gradient(135deg,#ff922b,#e8590c);border:2px solid #fff;box-shadow:0 0 0 2px #7a2e00,0 6px 16px rgba(0,0,0,.35)';
    const pending='ts-ei-attempt:'+tsDay();
    let start=0;
    try{start=Number(sessionStorage.getItem('ts-ei-notice'));if(localStorage.getItem(pending))start=0}catch{}
    function fresh(){return !!start&&Date.now()>=start&&Date.now()-start<120000&&pending==='ts-ei-attempt:'+tsDay()}
    if(fresh()){b.textContent='E-İrsaliye · Listele ve Gönder';setTimeout(()=>{if(b.isConnected)b.textContent='E-İrsaliye sayfasını aç'},Math.max(1,start+120000-Date.now()))}
    b.addEventListener('click',function(e){
      if(!e.isTrusted||!document.documentElement.hasAttribute('data-ts-notices'))return;
      try{
        if(fresh()&&!localStorage.getItem(pending)&&!e.altKey&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey){
          const nonce=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
          localStorage.setItem('ts-ei-open',JSON.stringify({nonce,job:/isemridetaypos/i.test(location.pathname),time:Date.now(),day:tsDay()}));
          b.href=URL+'#ts-ei-'+nonce;
        }
        sessionStorage.removeItem('ts-ei-notice');
      }catch{}
      start=0;clr();setTimeout(()=>w.remove(),250);
    });
    var x = document.createElement('button');
    x.type = 'button'; x.textContent = '✕'; x.title = 'Gizle';
    x.style.cssText = 'width:54px;font:800 18px system-ui,sans-serif;color:#fff;background:#495057;border:2px solid #fff;border-radius:16px;box-shadow:0 0 0 2px #212529';
    x.addEventListener('click', function () { clr(); w.remove(); });
    w.appendChild(b); w.appendChild(x);
    document.body.appendChild(w);
    console.log('[TDK] e-irsaliye butonu eklendi');
  }
  document.addEventListener('click',function(e){
    if(e.isTrusted&&e.target.closest?.('button,input[type=button],input[type=submit],.confirm,.tdk-ux')&&warnOn())seen=true;
  },session?{capture:true,signal:session.abort.signal}:true);
  var n = 0, timer = setInterval(function () {
    if (!document.body) return;
    n++;
    if (n === 1) { var f = null; try { f = sessionStorage.getItem(KEY); } catch (e) {} if (f === day && !warnOn()) show(); }
    if (warnOn()) { if (!seen) console.log('[TDK] e-irsaliye uyarısı görüldü, OK kullanıcıda'); seen = true; }
    else if (seen) { seen = false; show(); }
    if (n > 400 && !seen) clearInterval(timer);
  }, 350);
})();

/* Bölüm 8 */
// Sunucunun dosya listesini, kart görünümü henüz çizilmeden de okuyabil.
// Dosyalar sekmesi: yükleyicinin durumunu slip satırlarına veren köprü (tsYukDurum) ve satırları yeniden çizen işlev (tsSlipCiz).
var tsYukDurum=null,tsSlipCiz=null;
// Kamerayla çekilen fotoğrafın adı, telefonun kendi kamerasının verdiği adla aynı biçimdedir: 2026-12-2622.16.47….jpg (kullanıcı isteği, 2026-12-27).
const tsFotoAdi=()=>{const t=new Date(),iki=n=>String(n).padStart(2,'0');return t.getFullYear()+'-'+iki(t.getMonth()+1)+'-'+iki(t.getDate())+[t.getHours(),t.getMinutes(),t.getSeconds()].map(iki).join('.')+Array.from(crypto.getRandomValues(new Uint8Array(19)),(x,i)=>i?x%10:1+x%9).join('')+'.jpg';};
function attachmentGrid(table){
  const rows=Array.from(table.rows);
  for(const head of rows){
    const labels=Array.from(head.cells,cell=>authFold(cell.textContent).replace(/[^a-z0-9]/g,''));
    const name=labels.indexOf('dosyaadi');
    if(name>=0&&labels.some(key=>['onaydurumu','kayittarihi','dosyatipi'].includes(key)))return {rows,head,name};
  }
}
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos/i.test(location.pathname)) return;
  var CLIP = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#bfeaf2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>');
  var P = '#pwDosyalar ', DD = '#ctl00_ContentPlaceHolder1_AddingAttachment_POS_ddlfiletype_DropDown';
  var css =
    P + '[id="sapscreenpanel_container_RMPsapscreen"]{display:flex!important;flex-wrap:wrap!important;align-items:flex-start!important;column-gap:8px!important;margin:8px 4px!important;padding:8px!important;box-sizing:border-box!important;background:#30302e!important;border:1px solid #46453f!important;border-radius:14px!important}' +
    P + '.controls-panel.controls-panel{flex:0 0 100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;margin:0 0 7px!important}' +
    P + '.controls-panel.controls-panel:has(.RadComboBox,#tdk-ftype,.RadAsyncUpload,input[type="file"]){flex:0 0 calc(50% - 4px)!important;width:calc(50% - 4px)!important;min-width:0!important;padding:4px 0!important}' +
    P + '.controls-items-panel{display:block!important;float:none!important;width:100%!important;font:700 13px system-ui,sans-serif;color:#495057;margin:0 0 5px}' +
    '#tdk-ftype + #ctl00_ContentPlaceHolder1_AddingAttachment_POS_ddlfiletype{position:absolute!important;opacity:0!important;pointer-events:none!important;width:1px!important;height:1px!important;overflow:hidden!important}' +
    '#tdk-ftype{display:block;box-sizing:border-box;width:100%;height:50px;padding:0 14px;font:700 16px system-ui,sans-serif;color:#343a40;background:linear-gradient(#f8f9fa,#e9ecef);border:2px solid #adb5bd;border-radius:12px;outline:none}' +
    '#tdk-ftype:focus{border-color:#495057}' +
    P + '.RadAsyncUpload,' + P + '.ruInputs,' + P + '.ruInputs li,' + P + '.ruFileWrap{width:100%!important;display:block!important;position:relative}' +
    P + '.RadAsyncUpload .ruButton,' + P + '.RadAsyncUpload input[type=button]{width:100%!important;min-height:60px!important;font:800 18px system-ui,sans-serif!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:#e6f8fc!important;-webkit-text-fill-color:#e6f8fc!important;background:#24505c!important;border:2px dashed #6cc4d4!important;border-radius:16px!important;cursor:pointer;display:flex!important;align-items:center;justify-content:center;gap:10px}' +
    P + '.RadAsyncUpload .ruButton:before{content:"";display:inline-block;width:26px;height:26px;background:url(' + CLIP + ') center/contain no-repeat}' +
    // Açık tema: SEÇ düğmesi açık mint, ataç simgesi koyu yeşil.
    'html[data-ts-theme=light] body ' + P + '.RadAsyncUpload .ruButton{color:#17332b!important;-webkit-text-fill-color:#17332b!important;background:#e3f4ec!important;border-color:#5fae8e!important}' +
    'html[data-ts-theme=light] body ' + P + '.RadAsyncUpload .ruButton:before{background-image:url(' + String(CLIP).replace(/bfeaf2/gi, '2f7d61') + ')}' +
    P + '.ruFileInput{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;cursor:pointer}' +
    P + '.ruFakeInput{display:none!important}' +
    P + 'input#btnfileupload{min-height:44px!important;max-width:100%;cursor:pointer}';
  var CID = 'ctl00_ContentPlaceHolder1_AddingAttachment_POS_ddlfiletype';
  function combo() { try { return window.$find ? window.$find(CID) : null; } catch (e) { return null; } }
  function clean(v){return String(v||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[^a-z0-9]/g,'');}
  function files(p){
    if(!p)return;
    const send=p.querySelector('input[type=image][id$="btnfileupload" i],input[type=image][alt*="dosya yükle" i],input[type=image][src*="dosyayukle" i],input[type=image][src*="fileupload" i],input[type=image][title*="dosya yükle" i],a:has(>img[alt*="dosya yükle" i]),a:has(>img[src*="fileupload" i]),input[type=submit][id$="btnfileupload" i],button[id$="btnfileupload" i]');
    p.querySelectorAll('span,font,p,label,div').forEach(function(el){
      if(!el.children.length && /dosyayuklemeyapilamaz/.test(clean(el.textContent)))el.classList.add('tk-file-warning');
    });
    if(send&&!send.closest('.tk-send')){
      const box=document.createElement('div');box.className='tk-send';
      send.before(box);box.append(send);
      const label=document.createElement('span');label.textContent='Dosyayı yükle';box.prepend(label);
      send.alt='Dosyayı yükle';
    }
    const note=p.querySelector('#tdk-upload-status');
    if(note&&note.closest('.tk-send'))note.parentNode.after(note);
    p.querySelectorAll('.RadAsyncUpload :is(button,input[type=button],a,.ruRemove,.ruRemoveItem)').forEach(b=>{
      if(!b.matches('.ruRemove,.ruRemoveItem')&&!['remove','kaldir'].includes(clean(b.value||b.textContent||b.title)))return;
      b.classList.add('tk-remove');b.title='Kaldır';b.setAttribute('aria-label','Kaldır');
      if(b.tagName==='INPUT'){if(b.value!=='Kaldır')b.value='Kaldır';}
      else for(const n of [b,...b.querySelectorAll('span')])for(const t of n.childNodes)if(t.nodeType===3&&clean(t.data)==='remove')t.data='Kaldır';
    });
    // Yükleme sırasındaki İngilizce "Cancel" düğmesi "İptal" olur.
    p.querySelectorAll('.RadAsyncUpload :is(button,input[type=button],a,.ruCancel)').forEach(b=>{
      if(!b.matches('.ruCancel')&&clean(b.value||b.textContent||b.title)!=='cancel')return;
      b.classList.add('tk-cancel');b.title='İptal';b.setAttribute('aria-label','İptal');
      if(b.tagName==='INPUT'){if(b.value!=='İptal')b.value='İptal';}
      else for(const n of [b,...b.querySelectorAll('span')])for(const t of n.childNodes)if(t.nodeType===3&&clean(t.data)==='cancel')t.data='İptal';
    });
    for(const table of p.querySelectorAll('table')){
      const grid=attachmentGrid(table);
      if(!grid)continue;
      const {rows,head}=grid;
      table.classList.add('tk-files');head.classList.add('tk-head');
      const labels=Array.from(head.cells,x=>x.textContent.trim());
      for(const row of rows){
        if(row===head||row.cells.length!==labels.length)continue;
        // Sitenin tablosunun altında adı, numarası ve tarihi boş bir satır da vardır; o dosya değildir.
        const bos=!Array.from(row.cells).some((c,i)=>/^(dosyaadi|bildirimno|kayittarihi|dosyatipi|or[ij]+naldosyaadi)$/.test(clean(labels[i]))&&clean(c.textContent));
        row.classList.toggle('tk-file',!bos);row.classList.toggle('tk-bos',bos);
        if(bos)continue;
        Array.from(row.cells).forEach((cell,i)=>{
          const key=clean(labels[i]);
          cell.dataset.tkLabel=labels[i];cell.dataset.tkKey=key;
          const action=cell.querySelector('a,button,input[type=image],input[type=submit],input[type=button]');
          const identity=action && clean([action.id,action.title,action.alt,action.textContent,action.getAttribute('aria-label'),action.querySelector('img')?.alt].join(' '));
          if(key==='sil'||key==='delete'||(action && /sil$|delete$|dosyasil/.test(identity))){
            cell.dataset.tkKey='sil';cell.dataset.tkLabel='';
          }
        });
      }
    }
  }
  css+=`
#pwDosyalar#pwDosyalar .controls-panel:has(.RadAsyncUpload,#tdk-ftype,.tk-send,.tk-files){flex:0 0 100%!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;box-sizing:border-box!important}
#pwDosyalar#pwDosyalar .tk-send{position:relative!important;width:100%!important;display:grid!important;place-items:center;min-height:58px;background:#a5e6cd!important;color:#123d32!important;border-radius:13px;font:800 18px system-ui!important;text-transform:none!important}
#pwDosyalar .tk-send:focus-within{outline:3px solid #fff}
#pwDosyalar .tk-send:hover{background:#bbf4de!important}
#pwDosyalar#pwDosyalar .tk-send>:is(input,button,a){position:absolute!important;inset:0!important;display:block!important;opacity:0!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important}
#pwDosyalar .tk-send:has(:disabled){opacity:.55}
#pwDosyalar #tdk-upload-status:not(:empty){padding:12px!important;border-radius:10px;background:#203849!important;color:#e4f4ff!important;display:flex!important;flex-wrap:wrap;gap:8px;font:600 14px/1.45 system-ui!important;text-transform:none!important}
#pwDosyalar #tdk-upload-status progress{width:100%;accent-color:#89dcbd}
#pwDosyalar#pwDosyalar .RadAsyncUpload :is(.ruInputs,li,.ruFileWrap,.ruFileName,.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure){box-sizing:border-box!important;height:auto!important;float:none!important;margin:0!important;padding:0!important;white-space:normal!important;overflow-wrap:anywhere!important;max-width:100%!important;width:100%!important;list-style:none!important}
#pwDosyalar .RadAsyncUpload .ruFileWrap:has(.ruFileInput){position:relative!important;min-height:60px!important}
#pwDosyalar .RadAsyncUpload .ruFileInput{opacity:0!important}
#pwDosyalar#pwDosyalar .RadAsyncUpload :is(.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure,.ruFileName){display:block!important;background:none!important;color:#fff!important;font:600 15px/1.5 system-ui!important;text-transform:none!important;text-indent:0!important}
#pwDosyalar .ruUploadSuccess::before,#pwDosyalar .ruUploadFailure::before{content:"✓  Aktarım tamamlandı";display:block;color:#a5e6cd;font-weight:800;margin:8px 0}
#pwDosyalar .ruUploadFailure::before{content:"Aktarım başarısız";color:#ffafa0}
#pwDosyalar#pwDosyalar .RadAsyncUpload .tk-remove{position:static!important;float:none!important;min-height:46px!important;height:auto!important;margin:10px 0!important;background:#492e29!important;color:#ffcdc4!important;-webkit-text-fill-color:#ffcdc4!important;border:1px solid #b97463!important;font:700 16px system-ui!important;text-indent:0!important;text-transform:none!important}
#pwDosyalar .RadAsyncUpload .tk-remove:before{content:none!important}
/* Sitenin İngilizce "Remove" düğmesi, betik onu "Kaldır"a çevirene kadar görünmez (önce REMOVE parlamasın). */
#pwDosyalar#pwDosyalar .RadAsyncUpload :is(.ruRemove,.ruRemoveItem,[title="Remove" i],[value="Remove" i]):not(.tk-remove){visibility:hidden!important}
#pwDosyalar#pwDosyalar .RadAsyncUpload :is(.ruCancel,[title="Cancel" i],[value="Cancel" i]):not(.tk-cancel){visibility:hidden!important}
#pwDosyalar#pwDosyalar :is(table.tk-files,.tk-files>tbody,.tk-file,.tk-file>td){display:block!important;float:none!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;height:auto!important;white-space:normal!important;overflow-wrap:anywhere!important}
#pwDosyalar .tk-files .tk-head{position:absolute!important;clip-path:inset(100%)!important;width:1px!important;height:1px!important;overflow:hidden!important}
#pwDosyalar#pwDosyalar .tk-files .tk-file{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));background:#213638!important;border:1px solid #486769!important;padding:14px!important;border-radius:14px;margin:12px 0!important;gap:12px}
#pwDosyalar#pwDosyalar .tk-file>td{padding:0!important;background:none!important;color:#f3faf8!important;border:none!important;font:600 14px/1.4 system-ui!important;text-transform:none!important}
#pwDosyalar .tk-file>td::before{content:attr(data-tk-label);display:block;font:600 12px/1.4 system-ui;color:#b0cfca}
#pwDosyalar .tk-file>td[data-tk-key=dosyaadi]{order:-2;grid-column:1/-1;color:#a5e6cd!important;font-size:18px!important}
#pwDosyalar .tk-file>td[data-tk-key*=jinal],#pwDosyalar .tk-file>td[data-tk-key*=jinaldosya],#pwDosyalar .tk-file>td[data-tk-key*=orj]{grid-column:1/-1}
#pwDosyalar .tk-file>td:is([data-tk-key=detay],[data-tk-key=sil]){order:2}
#pwDosyalar#pwDosyalar .tk-file>td:is([data-tk-key=sil],[data-tk-key=detay]) :is(a,button,input:not([type=hidden])){display:flex;align-items:center;justify-content:center;box-sizing:border-box!important;width:100%!important;min-height:46px!important;border-radius:10px!important;background-color:#365557!important;color:white!important;font:700 16px system-ui!important;text-decoration:none!important;object-fit:contain}
#pwDosyalar#pwDosyalar .tk-file>td[data-tk-key=sil] :is(a,button,input:not([type=hidden])){background-color:#603734!important;color:#ffddd4!important}
`;

  css+=`
#pwDosyalar#pwDosyalar :is(.rgDataDiv,.rgHeaderDiv,.RadGrid,.controls-items-panel,.controls-panel,.tk-files,.tk-files>tbody){
  box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;overflow:visible!important
}
#pwDosyalar#pwDosyalar :is(.rgDataDiv,.RadGrid,div):has(table.tk-files){min-width:0!important;max-width:100%!important;overflow:visible!important}
#pwDosyalar#pwDosyalar .tk-files>colgroup{display:none!important}
#pwDosyalar#pwDosyalar table.tk-files{table-layout:fixed!important;border:0!important;margin:0!important}
#pwDosyalar#pwDosyalar table.tk-files tr.tk-file{
  grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;padding:12px!important;
  background:#283733!important;border:1px solid #4d695e!important;box-sizing:border-box!important
}
#pwDosyalar#pwDosyalar .tk-file>td{min-width:0!important;white-space:normal!important;overflow-wrap:anywhere!important}
#pwDosyalar#pwDosyalar .tk-file>td :is(span,a){white-space:normal!important;overflow-wrap:anywhere!important}
#pwDosyalar#pwDosyalar .tk-file>td[data-tk-key=sil]{grid-column:1/-1!important;order:4!important;position:relative!important}
#pwDosyalar#pwDosyalar .tk-file>td[data-tk-key=sil] :is(a,input:not([type=hidden]),button){
  position:static!important;float:none!important;text-indent:0!important;width:100%!important;margin:0!important;
  min-width:0!important;max-width:100%!important;min-height:44px!important;cursor:pointer!important
}
#pwDosyalar#pwDosyalar .tk-file>td[data-tk-key=sil]:has(:is(a,button,input:not([type=hidden])))::after{
  content:"Sil";position:absolute;inset:0;display:grid;place-items:center;background:#613933;color:#ffe2dc;
  border:1px solid #aa665c;border-radius:10px;font:700 14px system-ui;pointer-events:none
}
#pwDosyalar#pwDosyalar .tk-files .tk-bos{display:none!important}
#pwDosyalar#pwDosyalar .tk-file>td[data-ts-sil]::after{content:attr(data-ts-sil)!important;color:#ffe2dc!important;background:linear-gradient(90deg,#8d4a40 var(--sil,0%),#4a2b27 var(--sil,0%))!important}
#pwDosyalar#pwDosyalar [data-ts-indir]{display:inline-flex!important;align-items:center!important;gap:9px!important;box-sizing:border-box!important;width:auto!important;min-height:46px!important;margin:4px 0!important;padding:0 18px!important;border:1px solid #4d695e!important;border-radius:23px!important;
  background:#283733!important;color:#e4f4ee!important;-webkit-text-fill-color:currentColor!important;font:700 15.5px/1 system-ui!important;text-decoration:none!important;text-transform:none!important;letter-spacing:0!important;cursor:pointer}
#pwDosyalar#pwDosyalar [data-ts-indir] *{color:inherit!important;font:inherit!important;text-transform:none!important}
#pwDosyalar#pwDosyalar :is(a,button)[data-ts-indir]::before{content:"";flex:none;width:20px;height:20px;background:currentColor;-webkit-mask:var(--ts-ind) center/contain no-repeat;mask:var(--ts-ind) center/contain no-repeat;
  --ts-ind:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 19.500h14'/%3E%3C/svg%3E")}
#pwDosyalar#pwDosyalar .controls-panel:has(.tk-send){padding:0!important;border:0!important}
#pwDosyalar#pwDosyalar .tk-send{height:48px!important;min-height:48px!important;background:#8ad5b1!important;border-radius:11px!important}
#pwDosyalar#pwDosyalar .tk-send>span{color:#133729!important;font:750 16px system-ui!important;text-transform:none!important}
#pwDosyalar#pwDosyalar .tk-send>:is(input,button,a){cursor:pointer!important;min-width:0!important;z-index:1!important}
#pwDosyalar#pwDosyalar #tdk-ftype{height:46px!important;background:#e0f4e9!important;color:#173b2c!important;border:1px solid #8cb8a3!important;font:650 15px system-ui!important}
#pwDosyalar#pwDosyalar .tk-file-warning{display:block!important;padding:10px!important;border-radius:10px;background:#46352b!important;color:#ffd8b9!important;font:600 13px/1.45 system-ui!important;text-transform:none!important}
#pwDosyalar#pwDosyalar .RadAsyncUpload .ruButton{border-radius:11px!important;font:700 15px system-ui!important;letter-spacing:0!important;min-height:48px!important}
`;
  /* Dosyalar sayfası (kullanıcı seçimi A, 2026-12-27): önce yüklenmeyenler, altında yüklenenler, en altta sabit "Seçiniz" ile Çek/Yükle. Evrak listesi sitenin "Seçiniz" listesidir.
     Site zorunlu evrakı ayırt etmez (tekli işte istenmeyen YKB ve QNB slibine de ünlem koyar); bu yüzden "eksik" değil "yüklenmedi" yazar.
     Türü, dosyayı ve kaydı yine sitenin kendi kutuları taşır, onlar görünmez durur. "Yükle", "Sil" ve "Hepsini indir" sitenin düğmesine bir kez basar, hiçbir adım kendiliğinden yinelenmez. */
  const cizim=(p,k)=>'<svg viewBox="0 0 24 24" aria-hidden="true" style="stroke-width:'+(k||2)+'">'+p+'</svg>',
    SI={kam:cizim('<path d="M4 8h3l1.600-2.500h6.800L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.600"/>',1.9),yuk:cizim('<path d="M12 16V5m-4.500 4L12 4.500 16.500 9M5 19.500h14"/>',2.2),tik:cizim('<path d="m5 12.500 4.500 4.500L19 7.500"/>',3),
      don:cizim('<path d="M4 9a8.500 8.500 0 1 1-.5 5M4 4v5h5"/>',2.4),galeri:cizim('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 3 3 5-6 5 6"/>',1.9),ok:cizim('<path d="m6 9 6 6 6-6"/>',2.4),kagit:cizim('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',1.8),ind:cizim('<path d="M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 19.500h14"/>',2.2),uc:cizim('<path d="M5 12h.01M12 12h.01M19 12h.01"/>',4)};
  /* Kaydın türü (27.12.2026, canlı ekrandan): slibin adı "Dosya Adı"ndadır, "Dosya Tipi" image/jpeg yazar. Sitenin verdiği dosya adında da geçer (…_testslibi_2026…). */
  const hucre=(r,k)=>(r.querySelector('[data-tk-key='+k+']')?.textContent||'').trim();
  const slipCins=t=>/testsl/.test(t)?'#test':/(ykb|yapikredi).*akt|akt.*(ykb|yapikredi)/.test(t)?'#ykb':/(finans|fns|qnb).*akt|akt.*(finans|fns|qnb)/.test(t)?'#qnb':'';
  const ozgun=r=>(r.querySelector('[data-tk-key*=jinaldosya]')?.textContent||'').replace(/\s+/g,'');
  function dosyaTur(r){
    const a=[clean(hucre(r,'dosyaadi')),clean(hucre(r,'dosyatipi')),clean((ozgun(r).match(/_([^_]+)_\d{12,}/)||[])[1])].filter(Boolean);
    return new Set([...a,...a.map(slipCins).filter(Boolean)]);
  }
  function dosyaSaat(r){
    const m=hucre(r,'kayittarihi').match(/(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}:\d{2}))?/);if(!m)return'';
    const t=new Date(),bugun=+m[1]===t.getDate()&&+m[2]===t.getMonth()+1&&+m[3]===t.getFullYear();
    return (bugun?'bugün':m[1].padStart(2,'0')+'.'+m[2].padStart(2,'0'))+(m[4]?' '+m[4]:'');
  }
  /* Silme sitede yaklaşık 20 saniye sürer (kullanıcı isteği, 2026-12-27: "bana gösterebilirsen"): geçen süre yazar, bitene kadar ikinci silme ya da yükleme isteği başlamaz.
     Silmeyi ve sorusunu site yapar; istek gerçekten başlayınca sayılır. Son sürenin ortalaması telefonda durur. */
  let sil=null,silAday=null,silPrm=null;
  const silSure=()=>{let n=0;try{n=+localStorage.getItem('ts-sil-sure')}catch(e){}return n>=2&&n<=120?Math.round(n):20;};
  const silYazi=()=>{const sn=Math.round((Date.now()-sil.t)/1000),s=silSure();return 'Siliniyor, '+sn+' sn'+(sn<=s?' (yaklaşık '+s+')':'');};
  const silSatir=()=>[...document.querySelectorAll('#pwDosyalar tr.tk-file')].find(r=>sil&&(r===sil.tr||ozgun(r)&&ozgun(r)===sil.ad));
  function silCiz(){
    if(!sil)return;const h=silSatir()?.querySelector('[data-tk-key=sil]'),m=silYazi();
    if(h){h.dataset.tsSil=m;h.style.setProperty('--sil',Math.min(96,(Date.now()-sil.t)/10/silSure())+'%');}
    for(const e of document.querySelectorAll('#tk-slips [data-siliniyor] small'))if(e.textContent!==m)e.textContent=m;
  }
  function silBasla(){
    if(sil||!silAday||Date.now()-silAday.t>90000)return;
    sil={tr:silAday.tr,ad:ozgun(silAday.tr),tur:dosyaTur(silAday.tr),t:Date.now()};silAday=null;slipNot='';sil.z=setInterval(silCiz,1000);silCiz();tsSlipCiz?.();
  }
  function silBitir(hata){
    if(!sil)return;const s=sil,sn=(Date.now()-s.t)/1000;clearInterval(s.z);
    for(const h of document.querySelectorAll('#pwDosyalar [data-ts-sil]')){h.removeAttribute('data-ts-sil');h.style.removeProperty('--sil');}
    const duruyor=!!silSatir();sil=null;
    if(!hata&&!duruyor)try{localStorage.setItem('ts-sil-sure',String(Math.round((silSure()+sn*2)/3*10)/10))}catch(e){}
    slipSoyle(hata?'Silinemedi: site yanıt vermedi. Listeyi kontrol et.':duruyor?'Dosya listede duruyor, site silmedi.':'');
  }
  function silBagla(){
    const m=window.Sys?.WebForms?.PageRequestManager?.getInstance?.();if(!m?.add_beginRequest||m===silPrm)return;silPrm=m;
    m.add_beginRequest(function(_,a){let e=null;try{e=a.get_postBackElement();}catch(x){}
      if(silAday&&(!e||silAday.tr.contains(e)||e.contains?.(silAday.tr)))silBasla();});
    m.add_endRequest(function(_,a){if(sil)setTimeout(()=>{try{files(document.getElementById('pwDosyalar'))}catch(e){}silBitir(!!a?.get_error?.());},0);});
  }
  document.addEventListener('click',function(e){
    const h=e.target.closest?.('#pwDosyalar tr.tk-file [data-tk-key=sil]');if(!h||!modeOn())return;
    if(sil||istekte()){e.preventDefault();e.stopImmediatePropagation();if(!sil)slipSoyle('Site yanıt verince tekrar dene.');return;}
    if(e.target.closest('a,button,input'))silAday={tr:h.closest('tr'),t:Date.now()};
  },true);
  window.addEventListener('beforeunload',function(){if(silAday&&Date.now()-silAday.t<90000)silBasla();});
  window.addEventListener('pageshow',function(e){if(e.persisted)silBitir(false);});
  // Sitenin kırmızı "DOSYALARI İNDİR" yazısı düğme gibi görünür; bağlantının kendisi değişmez.
  function indirDugme(p){
    for(const b of p?.querySelectorAll('a,button,input:is([type=submit],[type=button],[type=image])')||[]){
      if(b.closest('#tk-slips,.RadAsyncUpload,.RadComboBox,.tk-file,.tk-send')||!/dosyalar?i?n?i?indir/.test(clean(b.value||b.textContent||b.title||b.alt)))continue;
      if(!b.hasAttribute('data-ts-indir'))b.setAttribute('data-ts-indir','');
      if(b.tagName==='INPUT'){if(b.type!=='image'&&b.value!=='Dosyaları indir')b.value='Dosyaları indir';}
      else{const t=[...b.querySelectorAll('*'),b].flatMap(x=>[...x.childNodes]).find(n=>n.nodeType===3&&n.data.trim());if(t&&t.data!=='Dosyaları indir')t.data='Dosyaları indir';}
    }
  }
  const slipResim=new Map();let slipSon=null,slipKr='',slipNot='',slipBasildi=0,menuAcik='';
  // Küçük resim yalnız bu sekmede çekilen dosyanın kendisidir (sessionStorage); sekme kapanınca yerine kâğıt simgesi gelir.
  const kucult=u=>{const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=88;c.height=104;const o=Math.max(88/im.width,104/im.height);
    c.getContext('2d').drawImage(im,(88-im.width*o)/2,(104-im.height*o)/2,im.width*o,im.height*o);if(slipSon===u)slipKr=c.toDataURL('image/jpeg',.6);}catch(e){}};im.src=u;};
  document.addEventListener('change',function(e){
    const i=e.target;if(i?.type!=='file'||!i.closest?.('#pwDosyalar')||!i.files?.[0])return;
    slipSon=/^image\//.test(i.files[0].type)?URL.createObjectURL(i.files[0]):null;slipKr='';slipNot='';if(slipSon)kucult(slipSon);
  },true);
  const istekte=()=>!!window.Sys?.WebForms?.PageRequestManager?.getInstance?.()?.get_isInAsyncPostBack?.();
  const yukleyici=()=>document.querySelector('#pwDosyalar .RadAsyncUpload');
  function slipSoyle(t){slipNot=t;tsSlipCiz?.();}
  /* YKB ve QNB slibi yalnız Ortak POS işinde istenir; tek bankalı işte satır olmaz, "Seçiniz" listesinde kalır (kullanıcı bilgisi, 2026-12-27). İşin kendi bankasının slibi satırdır.
     Ortak POS bilgisi iş listesinden gelir (01 isOrtak); iş listede yoksa iş emrindeki yazıya ve banka sayısına bakılır. */
  let ortakSon=null;
  const isNo=()=>{let no='';try{new URLSearchParams(location.search).forEach((v,k)=>{if(k.toLowerCase()==='bildirimno')no=v.replace(/^0+/,'');});}catch(e){}return no;};
  function dosyaIsi(){
    const no=isNo();
    if(ortakSon?.no===no&&(ortakSon.v||Date.now()-ortakSon.t<4000))return ortakSon;
    let v=false,mus='',tip='';
    try{const m=JSON.parse(localStorage.getItem('isemri_v1')||'{}')||{};for(const k in m){const o=m[k];if(o&&no&&String(o.no||'').trim().replace(/^0+/,'')===no){mus=o.mus;tip=o.tip;v=!!o.op||/ortakpos/.test(clean(tip));break;}}}catch(e){}
    if(!v)v=/ortakpos/.test(clean(document.getElementById('tdk-hdr')?.dataset.raw))||document.querySelectorAll('#pwBankalar tr[data-tdk-bank-row]').length>1;
    ortakSon={no,v,mus,tip,t:Date.now()};return ortakSon;
  }
  // Garanti kurulumunda diğer iki bankanın slipleri yalnız sitenin seçim menüsünde kalır.
  function garantiKurulum(){
    const h=(document.getElementById('tdk-hdr')?.dataset.raw||'').split(/\s*\/\s*/);
    const banka=clean(document.querySelector('#tdk-hdr span')?.textContent||(h.length>1&&h[0])||dosyaIsi().mus);
    return /^(?:gar$|t?garanti|turkiyegaranti)/.test(banka)&&/kurulum/.test(clean(h[2]||dosyaIsi().tip||h[0]));
  }
  function digerBankaSlibi(ad,c){
    return c==='#ykb'||c==='#qnb'||(!c&&/(?:ykb|yapi(?:ve)?kredi|qnb|fns|finans).*sli[bp]|sli[bp].*(?:ykb|yapi(?:ve)?kredi|qnb|fns|finans)/.test(ad));
  }
  function isBankasi(){const b=clean(document.querySelector('#tdk-hdr span')?.textContent);return /yapikredi|^ykb/.test(b)?'ykb':/qnb|^fns|^finansbank/.test(b)?'qnb':'';}
  /* Site yükleyeni yazmaz. "Sen" yalnız bu telefondan yüklenende çıkar: "Yükle"ye basınca listedeki dosyalar not edilir, ardından aynı türde beliren tek yeni kayıt bu telefonundur. */
  const kayitAd=r=>ozgun(r)||clean(hucre(r,'dosyaadi'))+'|'+hucre(r,'kayittarihi');
  const dosyaSatir=()=>[...document.querySelectorAll('#pwDosyalar tr.tk-file')];
  const turVar=(a,ad)=>a.has(ad)||!!slipCins(ad)&&a.has(slipCins(ad));
  const depoOku=(d,k)=>{try{return JSON.parse(d.getItem(k)||'{}')||{}}catch(e){return{}}},depoYaz=(d,k,v)=>{try{d.setItem(k,JSON.stringify(v))}catch(e){}};
  function benBasla(tur){
    const no=isNo();if(!no)return;const m=depoOku(localStorage,'ts-dosya-ben');
    m[no]={a:m[no]?.a||[],t:Date.now(),b:{t:Date.now(),tur,o:dosyaSatir().map(kayitAd)}};
    for(const k of Object.keys(m).sort((a,b)=>m[b].t-m[a].t).slice(60))delete m[k];
    depoYaz(localStorage,'ts-dosya-ben',m);depoYaz(sessionStorage,'ts-dosya-krb',{r:slipKr});
  }
  function benler(rows){
    const m=depoOku(localStorage,'ts-dosya-ben'),k=m[isNo()];if(!k)return new Set();
    if(k.b){
      const yeni=rows.filter(r=>!k.b.o.includes(kayitAd(r))&&turVar(dosyaTur(r),k.b.tur)),gec=Date.now()-k.b.t>180000;
      if(yeni.length||gec){
        if(yeni.length===1&&!gec){
          const ad=kayitAd(yeni[0]),r=depoOku(sessionStorage,'ts-dosya-krb').r,kr=depoOku(sessionStorage,'ts-dosya-kr');k.a.push(ad);
          if(r){kr[ad]=r;for(const x of Object.keys(kr).slice(0,-20))delete kr[x];depoYaz(sessionStorage,'ts-dosya-kr',kr);}
        }
        delete k.b;depoYaz(localStorage,'ts-dosya-ben',m);
      }
    }
    return new Set(k.a);
  }
  const TS_SLIP_AD={'#test':'Test slibi','#ykb':'YKB slibi','#qnb':'QNB slibi'};
  // Sitenin listesindeki türler. Satır olmayanlar (istege) yalnız "Seçiniz"dedir: Servis Formu kapanıştan sonra kendi sayfasından yüklenir; "Diğer"; tek bankalı işte öteki bankanın slibi.
  function evrakTurleri(opts,gerek,garanti=false){
    const var_=new Set(),l=[];
    for(const o of opts){
      const yazi=o.textContent.trim(),ad=clean(yazi);if(!ad||o.hidden||o.disabled||/^(0|)$/.test(o.value)||/^sec/.test(ad))continue;
      const c=slipCins(ad),ilk=c&&!var_.has(c);if(c)var_.add(c);
      const istege=/servisformu|^diger/.test(ad)||(garanti&&digerBankaSlibi(ad,c))||((c==='#ykb'||c==='#qnb')&&!gerek(c.slice(1)));
      l.push({v:o.value,ad,c,t:ilk?TS_SLIP_AD[c]:yazi,istege});
    }
    const s=x=>x.c?['#test','#ykb','#qnb'].indexOf(x.c):9;
    return l.map((x,i)=>[x,i]).sort((a,b)=>s(a[0])-s(b[0])||a[1]-b[1]).map(x=>x[0]);
  }
  function slipButtons(sel){
    const pane=document.getElementById('pwDosyalar');if(!pane||!sel.options.length)return;
    const koy=(e,h)=>{if(e.__h!==h){e.__h=h;e.innerHTML=h;}},yaz=(e,k,v)=>{if(v==null){if(e.hasAttribute(k))e.removeAttribute(k);}else if(e.getAttribute(k)!==v)e.setAttribute(k,v);},yazi=(e,t)=>{if(e.textContent!==t)e.textContent=t;},gizle=(e,h)=>{if(e.hidden!==h)e.hidden=h;};
    const satirlar=dosyaSatir(),benim=benler(satirlar),kr=depoOku(sessionStorage,'ts-dosya-kr');
    const kayit=satirlar.map(function(r){
      const tur=dosyaTur(r),onay=hucre(r,'onaydurumu'),o=clean(onay),ad=kayitAd(r),m=hucre(r,'kayittarihi').match(/(\d+)\.(\d+)\.(\d{4})(?:\s+(\d+):(\d+)(?::(\d+))?)?/),c=[...tur].find(x=>TS_SLIP_AD[x]);
      return {r,ad,tur,red:/red/.test(o),onay,onayli:/^onayland/.test(o)&&!/ma(mis|di)/.test(o),saat:dosyaSaat(r),z:m?+new Date(m[3],m[2]-1,m[1],m[4]||0,m[5]||0,m[6]||0):0,t:TS_SLIP_AD[c]||hucre(r,'dosyaadi')||'Dosya',ben:benim.has(ad),sl:!!sil&&(r===sil.tr||!!ozgun(r)&&ozgun(r)===sil.ad)};
    }).sort((a,b)=>b.z-a.z);
    const ortak=dosyaIsi().v,banka=isBankasi(),turler=evrakTurleri([...sel.options],k=>ortak||banka===k||kayit.some(x=>x.tur.has('#'+k)),garantiKurulum());
    let box=document.getElementById('tk-slips'),alt=document.getElementById('ts-dosya-alt');
    if(!turler.length&&!kayit.length){box?.remove();delete pane.dataset.tsB;return;}
    if(!box){
      box=document.createElement('div');box.id='tk-slips';box.addEventListener('click',slipTikla);
      box.innerHTML='<div class="bs"><h2></h2><button type="button" data-is="indir">'+SI.ind+'Hepsini indir</button></div><p class="g ek"></p><div class="l1"></div><p class="g yu">Yüklenenler</p><div class="l2"></div><p class="g sy" hidden>Site listeyi sayfalara bölmüş, tamamı aşağıda.</p>';
    }
    if(!alt||alt.parentNode!==pane){
      alt?.remove();alt=document.createElement('div');alt.id='ts-dosya-alt';alt.addEventListener('click',slipTikla);
      alt.innerHTML='<div class="n" role="alert" hidden></div><div class="sc"><button type="button" class="tr" data-is="tur" aria-haspopup="dialog"><span></span>'+SI.ok+'</button><span class="d"></span></div>';pane.append(alt);
    }
    const anchor=sel.closest('.controls-panel')||sel.parentNode;if(box.nextElementSibling!==anchor)anchor.before(box);
    for(const id of ['tdk-upload-status','ts-files-next']){const e=document.getElementById(id);if(e&&e.parentNode!==alt)alt.append(e);}
    const nx=document.getElementById('ts-files-next'),du=document.getElementById('tdk-upload-status');if(nx&&du&&du.nextElementSibling!==nx)alt.append(nx);
    const kap=yukleyici(),y=tsYukDurum?.()||{},var_=q=>!!kap?.querySelector(q);
    const dosya=var_('.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure,.ruFileName,.tk-remove'),bitti=y.durum==='pending'||var_('.ruUploadSuccess');
    const acik=!!kap&&!sel.disabled&&(dosya||y.durum==='istek'||[...kap.querySelectorAll('input[type=file]')].some(i=>!i.disabled));
    const simdi=sel.value,yuklu=x=>kayit.some(k=>!k.red&&turVar(k.tur,x.ad));
    const hal=function(x){
      const bu=x.v===simdi;
      if(bu&&y.durum==='istek')return['is','Yükleniyor…'];
      if(bu&&dosya&&var_('.ruUploadFailure'))return['hata','Aktarılamadı, tekrar dene'];
      if(bu&&dosya&&!bitti&&y.durum!=='failed')return['is','Aktarılıyor'+(y.yuzde==null?'…':' %'+y.yuzde)];
      if(bu&&dosya)return['cekildi',y.durum==='failed'?'Yüklenemedi, tekrar dene':'Hazır, yüklenmedi'];
      if(kayit.some(k=>k.red&&turVar(k.tur,x.ad))&&!yuklu(x))return['red','Reddedildi, yeniden yükle'];
      return[acik?'bekle':'kapali',''];
    };
    const secili=turler.find(x=>x.v===simdi);if(secili&&dosya){if(slipSon)slipResim.set(simdi,slipSon);else slipResim.delete(simdi);}
    const yok=turler.filter(x=>!x.istege&&!yuklu(x)),bekleyen=turler.filter(x=>yok.includes(x)||x.v===simdi&&(dosya||y.durum==='istek'));
    // Tür seçilmeden bekleyen dosya ya da sitenin "yükleme yapılamaz" uyarısı varsa sitenin kendi alanı açılır.
    const zorla=dosya&&!secili||!!pane.querySelector('.tk-file-warning');
    const cek=t=>(window.tsKamera?'<button type="button" class="ck" data-is="cek" aria-label="'+t+' çek">'+SI.kam+'Çek</button>':'')+
      '<button type="button" class="ck" data-is="sec" aria-label="'+t+' için dosya seç">'+SI.galeri+'Seç</button>';
    const yuk=t=>'<button type="button" class="yk" data-is="yukle" aria-label="'+t+' yükle">'+SI.yuk+'Yükle</button>',kacis=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
    const satirYaz=function(kutu,i,sinif){let e=kutu.children[i];if(!e){e=document.createElement('div');e.className=sinif;e.innerHTML='<span class="o"></span><span class="y"><b></b><small></small></span><span class="d"></span>'+(sinif==='ts-ye'?'<span class="mn" hidden></span>':'');kutu.append(e);}return e;};
    const kirp=(kutu,n)=>{while(kutu.children.length>n)kutu.lastElementChild.remove();gizle(kutu,!n);};
    const [bs,ek,l1,yu,l2,sy]=box.children,n0=kayit.filter(k=>!k.red).length;
    yazi(bs.children[0],n0?n0+' evrak yüklü':'Evraklar');
    const ind=pane.querySelector('[data-ts-indir]');gizle(bs.children[1],!ind||!kayit.length);if(ind)yaz(ind,'data-ts-ham','');
    gizle(ek,!bekleyen.length);yazi(ek,yok.length?yok.length+' evrak yüklenmedi':'Yüklenecek');
    bekleyen.forEach(function(x,i){
      const e=satirYaz(l1,i,'ts-sr'),[o,yz,dg]=e.children,[d,m]=hal(x),bu=x.v===simdi,ka=kacis(x.t),r=bu&&dosya?slipResim.get(x.v):'';
      yaz(e,'data-slip',x.c?x.c.slice(1):'');yaz(e,'data-v',x.v);yaz(e,'data-t',x.t);yaz(e,'data-d',d);yaz(e,'data-simdi',bu?'':null);
      const resim=r?'<img alt="" src="'+r+'">':SI.kagit;
      koy(o,d==='cekildi'?'<button type="button" data-is="cek" aria-label="'+ka+' yeniden çek">'+resim+'<i>'+SI.don+'</i></button>':d==='is'?resim:'');
      yazi(yz.children[0],x.t);yazi(yz.children[1],m);
      koy(dg,d==='is'?'<span class="dn"></span>':d==='cekildi'?yuk(ka):!acik?'':cek(ka));
    });
    kirp(l1,bekleyen.length);
    gizle(yu,!kayit.length||!bekleyen.length);
    kayit.forEach(function(k,i){
      const e=satirYaz(l2,i,'ts-ye'),[o,yz,dg,mn]=e.children,ka=kacis(k.t),bugun=/^bugün/.test(k.saat),ac=!k.sl&&menuAcik===k.ad,dug=q=>!!k.r.querySelector('[data-tk-key='+q+'] :is(a,button,input:not([type=hidden]))');
      const m=k.sl?silYazi():(k.ben||bugun||!k.saat?'':'Önceden, ')+k.saat+(k.red?(k.saat?', ':'')+k.onay.toLocaleLowerCase('tr'):k.onayli?', onaylandı':''),tam=k.ben&&!k.sl?'Sen'+(m?', '+m:''):m;
      yaz(e,'data-siliniyor',k.sl?'':null);yaz(e,'data-red',k.red?'':null);yaz(e,'data-ad',k.ad);
      koy(o,kr[k.ad]?'<img alt="" src="'+kr[k.ad]+'">':SI.kagit);yazi(yz.children[0],k.t);
      const sm=yz.children[1];if(sm.textContent!==tam){if(k.ben&&!k.sl){const b=document.createElement('em');b.textContent='Sen';sm.replaceChildren(b,tam.slice(3));}else sm.textContent=tam;}
      const v1=dug('detay'),v2=dug('sil');
      koy(dg,k.sl?'<span class="dn"></span>':v1||v2?'<button type="button" class="uc" data-is="menu" aria-expanded="'+ac+'" aria-label="'+ka+' seçenekleri">'+SI.uc+'</button>':'');
      gizle(mn,!ac);koy(mn,ac?(v1?'<button type="button" data-is="detay">Detay</button>':'')+(v2?'<button type="button" class="s" data-is="sil">Sil</button>':''):'');
    });
    kirp(l2,kayit.length);
    // Site tablosu görünmez; yalnız sayfalara bölünmüşse açık kalır, çünkü öteki sayfadaki dosyalar buradan okunamaz.
    const t=pane.querySelector('table.tk-files'),yer=t&&(t.closest('.RadGrid')||t),cok=!!yer?.querySelector('.rgNumPart a:nth-of-type(2)');
    if(yer)yaz(yer,'data-ts-dl',cok?null:'');gizle(sy,!cok);
    // Alttaki sabit çubuk: tür, Çek ya da Yükle.
    const [nt,sc]=alt.children,[tr,dg]=sc.children,[sd]=secili?hal(secili):[''];
    yazi(nt,slipNot);gizle(nt,!slipNot);gizle(sc,!acik);
    yaz(sc,'data-v',secili?.v||'');yaz(sc,'data-t',secili?.t||'');yaz(sc,'data-d',sd||'');yaz(sc,'data-yuklu',secili&&yuklu(secili)&&!dosya?'':null);
    yazi(tr.firstChild,secili?secili.t:'Seçiniz');
    koy(dg,sd==='is'?'<span class="dn"></span>':sd==='cekildi'?yuk(kacis(secili.t)):secili?cek(kacis(secili.t)):'<button type="button" class="ck" data-is="tur" aria-label="Önce evrakı seç">'+SI.kam+'Çek</button>');
    // Sitenin kendi alanları: tür, dosya kutusu ve yükleme düğmesi.
    for(const e of [sel,kap]){const k=e?.closest('.controls-panel');if(k&&!k.querySelector('#tk-slips,.tk-files,.tk-send'))yaz(k,'data-ts-ham','');}
    const g=pane.querySelector('.tk-send');if(g)yaz(g,'data-ts-ham','');
    yaz(pane,'data-ts-b','slip');yaz(pane,'data-ts-baska',zorla?'acik':null);yaz(pane,'data-ts-bitti',n0&&!bekleyen.length?'':null);
    const kok=document.documentElement,gor=!!alt.getClientRects().length;if(kok.hasAttribute('data-ts-dalt')!==gor)kok.toggleAttribute('data-ts-dalt',gor);
  }
  async function slipTikla(e){
    const b=e.target.closest('button[data-is]');if(!b)return;e.preventDefault();e.stopPropagation();
    const pane=document.getElementById('pwDosyalar'),box=document.getElementById('tk-slips'),sel=document.getElementById('tdk-ftype'),e1=b.closest('[data-v],[data-ad]'),is=b.dataset.is;
    if(!modeOn()||!pane||!box||!sel)return;
    if(is==='menu'){const ad=e1.dataset.ad;menuAcik=menuAcik===ad?'':ad;return tsSlipCiz?.();}
    if(is==='indir'){pane.querySelector('[data-ts-indir]')?.click();return;}
    if(sil)return slipSoyle('Silme bitince devam et.');
    if(istekte()||['istek','uploading'].includes(tsYukDurum?.().durum))return slipSoyle('Site yanıt verince tekrar dene.');
    document.querySelector('#tdk-upload-status:not([data-satirda])')?.replaceChildren();
    if(is==='tur'){slipSoyle('');document.getElementById('tdk-file-button')?.click();return;}
    // Detay ve Sil sitenin kendi düğmesine basar; silmenin sorusunu site sorar.
    if(is==='detay'||is==='sil'){
      const r=dosyaSatir().find(x=>kayitAd(x)===e1.dataset.ad),d=r?.querySelector('[data-tk-key='+is+'] :is(a,button,input:not([type=hidden]))');
      menuAcik='';slipSoyle(d?'':'Sitenin düğmesi bulunamadı.');d?.click();return;
    }
    const {v,t}=e1.dataset;
    if(is==='yukle'){
      const g=pane.querySelector('.tk-send :is(input,button,a)');
      if(!g||g.disabled)return slipSoyle('Sitenin yükleme düğmesi kapalı.');
      if(sel.value!==v||Date.now()-slipBasildi<1500)return;
      slipBasildi=Date.now();slipSoyle('');benBasla(clean([...sel.options].find(o=>o.value===v)?.textContent));g.click();return;
    }
    const bek=box.querySelector('[data-d=cekildi],[data-d=hata]');
    if(bek&&bek.dataset.v!==v)return slipSoyle('Önce eklediğin '+(/slibi$/.test(bek.dataset.t)?bek.dataset.t+'ni':bek.dataset.t+' dosyasını')+' yükle.');
    if(!bek&&yukleyici()?.querySelector('.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure,.ruFileName'))return slipSoyle('Önce seçtiğin dosyayı yükle.');
    slipNot='';
    // Yeniden çekmede ilk dosya sitenin kendi Kaldır düğmesiyle çıkar; henüz iş emrine eklenmemiştir.
    const kaldir=()=>{slipResim.delete(v);if(bek)yukleyici()?.querySelector('.tk-remove')?.click();};
    if(sel.value!==v){
      const c=combo(),item=c?.findItemByValue(v);
      if(sel.disabled||!item||(item.get_enabled&&!item.get_enabled()))return slipSoyle('Dosya türü seçilemedi. "Seçiniz"den seçip dene.');
      item.select();
      if(sel.isConnected){sel.value=String(c.get_value());choicePicker(sel,'tdk-file-button','Dosya tipi');}
    }
    tsSlipCiz?.();
    if(is==='sec'||!window.tsKamera){
      const alan=()=>[...yukleyici()?.querySelectorAll('input[type=file]')||[]].filter(i=>!i.disabled).pop();
      const i=alan();
      if(!bek&&!istekte()&&i&&!i.hasAttribute('capture')){i.click();return;}
      // Tür değişince site dosya kutusunu yenileyebilir. İptalde bekleyen dosyaya dokunma.
      const sec=document.createElement('input');sec.type='file';sec.accept=i?.accept||'';
      sec.onchange=async()=>{
        if(!sec.files.length)return;
        for(let n=0;n<300&&istekte();n++)await new Promise(r=>setTimeout(r,100));
        if(!modeOn()||istekte()||document.getElementById('tdk-ftype')?.value!==v)return slipSoyle('Dosya türünü kontrol edip tekrar seç.');
        kaldir();
        try{const hedef=alan();hedef.files=sec.files;hedef.dispatchEvent(new Event('change',{bubbles:true}));}
        catch(e){slipSoyle('Dosya eklenemedi. Tekrar seç.');}
      };
      sec.click();return;
    }
    // Tür seçimi sayfayı tazelerse yükleyici yenilenir: fotoğraf, site yanıt verdikten sonra o anki kutuya konur.
    const kap={querySelectorAll:q=>yukleyici()?.querySelectorAll(q)||[]};
    const hazir=async()=>{for(let i=0;i<300&&istekte();i++)await new Promise(r=>setTimeout(r,100));kaldir();};
    const r=await window.tsKamera.yukle({ad:t,dosya:tsFotoAdi(),kap,hazir});
    slipSoyle(r==='olmadi'?'Fotoğraf sayfaya eklenemedi. Yeniden çekmeyi dene.':'');
  }
  tsSlipCiz=()=>{const sel=document.getElementById('tdk-ftype');if(sel&&modeOn())try{files(document.getElementById('pwDosyalar'));slipButtons(sel);scheduleLayout();}catch(e){}};
  function ftype() {
    var c = combo(), orig = document.getElementById(CID);
    if (!c || !orig || !c.get_items().get_count())return;
    var sel = document.getElementById('tdk-ftype');
    if(sel && sel.nextElementSibling!==orig){
      document.getElementById('tdk-file-button')?.remove();
      sel.remove();sel=null;
    }
    if (!sel) {
      sel = document.createElement('select'); sel.id = 'tdk-ftype';

      sel.addEventListener('change', function () { var cc = combo(), x = cc && cc.findItemByValue(sel.value); if (x) { console.log('[TDK] dosya tipi:', x.get_text()); x.select(); } slipNot='';setTimeout(function(){tsSlipCiz?.();},0); });
      orig.parentNode.insertBefore(sel, orig);
    }
    var items=c.get_items();
    for(var i=0;i<items.get_count();i++){
      var item=items.getItem(i), entry=sel.options[i]||sel.appendChild(document.createElement('option'));
      var text=String(item.get_text()).trim();
      if(entry.textContent!==text)entry.textContent=text;
      if(entry.value!==String(item.get_value()))entry.value=String(item.get_value());
      entry.disabled=!!item.get_enabled && !item.get_enabled();
    }
    if(sel.options.length>items.get_count())sel.options.length=items.get_count();
    sel.disabled=!!c.get_enabled && !c.get_enabled();
    if(sel.value!==String(c.get_value()))sel.value=String(c.get_value());
    choicePicker(sel,'tdk-file-button','Dosya tipi');
    try{slipButtons(sel);}catch(e){}
  }
  function tick() {
    try { files(document.getElementById("pwDosyalar")); silBagla(); indirDugme(document.getElementById("pwDosyalar")); ftype(); } catch (e) {}
    if (!document.getElementById('tdk-dosya-css')) {
      var st = jobStyle(); st.id = 'tdk-dosya-css'; st.textContent = css;
      (document.head || document.documentElement).appendChild(st);
    }
  }
  tick();
  onLayout(tick);
  if(window.Sys?.Application?.add_load)window.Sys.Application.add_load(tick);
  var pending=false;
  activeObserver(function(records){
    if(pending || !records.some(function(record){
      return Array.from(record.addedNodes).some(function(el){
        return el.nodeType===1 && (el.closest('#pwDosyalar') || el.querySelector('#pwDosyalar'));
      });
    }))return;
    pending=true;
    requestAnimationFrame(function(){pending=false;tick();});
  }).observe(document.body,{childList:true,subtree:true});
})();

(function detailAndService() {
  if (!detailPopup) return;

  var style = jobStyle();
  style.id = 'tdk-panel-v550';
  style.textContent = [
    '#ctl00_ContentPlaceHolder1_RadTabPos :is(.rtsLevel,.rtsUL,.rtsLI,.rtsOut,.rtsIn,.rtsTxt){background-image:none!important}',
    '#ctl00_ContentPlaceHolder1_RadTabPos :is(.rtsLink,.rtsOut,.rtsIn,.rtsTxt,.rtsLI)::before,#ctl00_ContentPlaceHolder1_RadTabPos :is(.rtsLink,.rtsOut,.rtsIn,.rtsTxt,.rtsLI)::after{content:none!important;display:none!important}',
    ':is(#pwBankalar,#pwCihaz,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza){min-width:0;max-width:100%;box-sizing:border-box}',
    ':is(#pwBankalar,#pwCihaz,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza) :is(.controls-panel,.controls-items-panel,.RadComboBox,.RadInput){min-width:0!important;max-width:100%!important;box-sizing:border-box;overflow:visible!important}',
    ':is(#pwBankalar,#pwCihaz,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza) :is(select,input[type=text],input[type=number],input[type=button],input[type=image],button,.rcbInput){min-height:44px!important;max-width:100%;box-sizing:border-box}',
    ':is(#pwBankalar,#pwCihaz,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza) .rgMasterTable :is(th,td){padding:4px 6px!important;overflow-wrap:anywhere}',
    '.rcbSlide:has(.tdk-material-dropdown),.tdk-material-dropdown{z-index:2147483645!important;max-width:100vw;box-sizing:border-box}',
    '.tdk-material-dropdown .rcbItem{min-height:44px!important;box-sizing:border-box;white-space:normal!important}',
    '#pwBankalar [data-tdk-bank-field]{display:none!important}',
    '#tdk-upload-status{display:flex;align-items:center;gap:8px;font:600 14px system-ui;margin:6px 0}#tdk-upload-status:empty{display:none}#tdk-upload-status progress{width:min(9em,35vw)}',
    '#tdk-receipt{padding:10px;margin:0 0 8px;background:#282827;color:#fff;border-radius:8px;font:600 15px system-ui}#tdk-receipt summary{padding:10px 0;cursor:pointer}#tdk-receipt pre{white-space:pre-wrap;overflow-wrap:anywhere;background:white;color:black;max-width:72mm;padding:8px;font:13px monospace}@media print{#tdk-receipt,#tdk-upload-status{display:none!important}}'
  ].join('\n');
  document.head.appendChild(style);

  // The old grid is display-only. Preserve enabled fields and native post data in place.
  function displayOldBank(){
    var grid=document.querySelector('#pwBankalar [id$="_grdBankalar_eski"]');
    if(!grid)return;
    grid.querySelectorAll('tr:is(.rgRow,.rgAltRow) :is(select,textarea,input[type=text])').forEach(function(field){
      var widget=field.closest('.RadComboBox') || field;
      var out=widget.nextElementSibling;
      if(!out||!out.hasAttribute('data-tdk-bank-value')){
        out=document.createElement('span');out.setAttribute('data-tdk-bank-value','');widget.after(out);
      }
      var text=field.tagName==='SELECT' ? (field.selectedOptions[0]||{}).textContent || '' : field.value;
      if(out.textContent!==text)out.textContent=text;
      widget.setAttribute('data-tdk-bank-field','1');
    });
  }
// Accept only a native service-form launch made while Telerik applies the response
// to the matching close confirmation. A manual form open never arms printing.
function attachClosePrint(manager) {
  if (!detailPopup || typeof manager.add_pageLoading!=='function') return;
  var receipt=null,restore=null;
  function serviceURL(raw) {
    try {
      var url=new URL(raw,location.href);
      return url.origin===location.origin && /\/popup(?:POS|Print)ServiceForm\.aspx$/i.test(url.pathname) ? url : null;
    } catch(e){return null;}
  }
  function orderNumber(url) {
    var number='';
    url.searchParams.forEach(function(value,key){if(key.toLowerCase()==='bildirimno')number=value.trim();});
    return number;
  }
  function reset(){if(restore)restore();restore=null;receipt=null;}
  manager.add_beginRequest(function(_,args){
    reset();
    var el=args.get_postBackElement(),field=document.getElementById('inputBildirimNo');
    var id=field && field.value.trim();
    if(el===document.getElementById('btnCloseIncidentYes') && el && /^\d+$/.test(id||''))receipt={id:id,child:null,randevu:tsRandevu()};
  });
  manager.add_pageLoading(function(){
    var ticket=receipt,original=window.openServiceForm;
    if(!ticket || typeof original!=='function' || restore)return;
    function launch(id){
      if(String(id).trim()!==ticket.id)return original.apply(this,arguments);
      var prior=window.open;
      function openReceipt(raw,name){
        var url=serviceURL(raw);
        // Açılır pencere engeli çıkmasın: servis formu her cihazda aynı sekmede açılır.
        if(url && name==='PrintPos' && orderNumber(url)===ticket.id){
          ticket.sameTab=url.href;
          // null dönünce sitenin kodu (win.focus vb.) hata verip başarı penceresini gösteremiyordu.
          return {closed:false,focus:function(){},blur:function(){},close:function(){},location:{href:url.href},document:{}};
        }
        var child=prior.apply(window,arguments);
        if(child && url && name==='PrintPos' && orderNumber(url)===ticket.id){
          ticket.child=child;
          // A named window can still display the last job while navigation commits.
          try{ticket.previous=child.document;}catch(e){ticket.child=null;}
        }
        return child;
      }
      window.open=openReceipt;
      try{return original.apply(this,arguments);}
      finally{if(window.open===openReceipt)window.open=prior;}
    }
    window.openServiceForm=launch;
    restore=function(){if(window.openServiceForm===launch)window.openServiceForm=original;};
  });
  manager.add_endRequest(function(_,args){
    var ticket=receipt;reset();
    if(!ticket||args.get_error()||ticket.randevu)return;
    tsRememberClosed(ticket.id);
    if(tsFormless(ticket.id))return;
    if(ticket.sameTab){
      // Dokunuş dışında yeni sekme engellenir: "Servis formuna git" düğmesi yeni sekmede açar.
      // Yedek: üstte yeni sekmede açan bağlantı; sayfa kendiliğinden yönlenmez.
      const o=window.__tsSfOpened;if(o&&Date.now()-o.t<15000)return;
      document.getElementById('ts-sf-link')?.remove();
      const link=document.createElement('a');
      link.id='ts-sf-link';link.href=ticket.sameTab;link.target='_blank';link.rel='opener';link.textContent='Servis formunu yeni sekmede aç';
      link.style.cssText='display:flex;align-items:center;justify-content:center;min-height:46px;margin:6px 4px;border-radius:12px;background:#2f8f6a;color:#fff;font:800 15px system-ui;text-decoration:none';
      link.addEventListener('click',function(e){e.preventDefault();window.__tsOpenServiceForm?window.__tsOpenServiceForm(link.href):location.assign(link.href);},true);
      (document.querySelector('#tdk-quick')||document.body).prepend(link);
      return;
    }
    if(!ticket.child)return;
    var deadline=Date.now()+12000,child=ticket.child;
    function readyToPrint(){
      if(Date.now()>deadline || child.closed || !preferredModeOn())return;
      try {
        var url=serviceURL(child.location.href);
        if(url && child.opener===window && orderNumber(url)===ticket.id && child.document!==ticket.previous){
          var doc=child.document,nav=child.performance.getEntriesByType('navigation')[0];
          if(nav && nav.type!=='navigate')return;
          var button=doc.querySelector('#divServisForm input[type=image]#btnformprint');
          if(ticket.document && doc!==ticket.document)return;
          ticket.document=doc;
          if(doc.documentElement.dataset.tdkPrintRequested)return;
          if(nav && doc.readyState==='complete' && button && !button.disabled && button.getClientRects().length &&
             serviceNumber(doc)===ticket.id && receiptQrReady(doc)){
            doc.documentElement.dataset.tdkPrintRequested='1';
            button.click();return;
          }
        }
      } catch(e){return;}
      setTimeout(readyToPrint,160);
    }
    readyToPrint();
  });
}

  var bound=null, hooks=[], send=null, inRequest=false, manager=null, status=null;
  // Telerik'in fileUploaded olayı yalnız geçici aktarımı bitirir. Esas kayıt iş emrindeki satırdır.
  let uploadState='',beforeUpload=null,yuzde=null;
  tsYukDurum=()=>({durum:inRequest?'istek':uploadState,yuzde});
  function savedFiles(){
    const names=[];
    for(const table of document.querySelectorAll('#pwDosyalar table')){
      const grid=attachmentGrid(table);
      if(!grid)continue;
      for(const row of grid.rows){
        if(row===grid.head||row.cells.length!==grid.head.cells.length||row.matches('.rgNoRecords,.rgPager,.rgHeader'))continue;
        const cell=row.cells[grid.name],name=cell.textContent.trim()||cell.querySelector('a')?.title;
        if(name)names.push(name);
      }
    }
    if(beforeUpload&&!inRequest&&uploadState!=='failed'&&(names.length>beforeUpload.length||names.some(name=>!beforeUpload.includes(name)))){
      uploadState='';beforeUpload=null;
    }
    return names;
  }
  function advanceFiles(){
    const pane=document.getElementById('pwDosyalar');
    if(!modeOn()||shortcut||!visible(pane))return;
    const anyVisible=selector=>[...pane.querySelectorAll(selector)].some(visible);
    if(inRequest||flowBusy()||uploadState==='uploading'||anyVisible('.ruUploadInProgress,.ruUploadProgress:not(.ruUploadSuccess):not(.ruUploadFailure),.ruCancel'))
      return report('Aktarım bitince tekrar deneyin.',null);
    if(uploadState==='failed'||anyVisible('.ruUploadFailure'))return report('Yüklenemeyen dosyayı kaldırın veya tekrar deneyin.');
    const saved=savedFiles();
    if(uploadState==='pending'||beforeUpload||anyVisible('.ruUploadSuccess,.ruFileName')||[...pane.querySelectorAll('input[type=file]')].some(f=>f.files?.length))
      return report('Önce eklediğin dosyayı yükle.');
    if(!saved.length)return report('Kayıtlı dosya doğrulanamadı. Dosya listesini kontrol edin.');
    const tab=document.getElementById('ctl00_ContentPlaceHolder1_RadTabPos');
    const links=[...tab?.querySelectorAll('.rtsLI .rtsLink')||[]].filter(a=>visible(a)&&
      !a.matches('.rtsSelected,.rtsDisabled,[aria-disabled=true],[aria-selected=true]')&&!/^(dosyalar|harita)/.test(authFold(a.textContent)));
    if(links.length!==1||cockpitTabKind(tab)!=='dosyalar')return report('İşlem Bilgileri sekmesini elle açın.');
    armShortcut('files');
    document.getElementById('ts-files-next')?.setAttribute('aria-busy','true');
    report('İşlem bilgileri kontrol ediliyor…');
    links[0].click();
  }
  function report(message,progress,satirda){
    tsSlipCiz?.();
    if(!status||!status.isConnected)return;
    status.toggleAttribute('data-satirda',!!satirda);
    status.replaceChildren();if(!message)return;
    if(progress!==undefined){
      var bar=document.createElement('progress');bar.max=100;
      if(Number.isFinite(progress))bar.value=Math.max(0,Math.min(100,progress));
      bar.setAttribute('aria-label','Aktarım');status.appendChild(bar);
    }
    status.appendChild(document.createTextNode(message));
  }
  function bindUploader(control){
    if(control===bound)return;
    hooks.forEach(function(h){try{bound['remove_'+h[0]](h[1]);}catch(e){}});hooks=[];bound=control;
    if(!bound)return;
    function on(event,fn){if(typeof bound['add_'+event]==='function' && typeof bound['remove_'+event]==='function'){
      bound['add_'+event](fn);hooks.push([event,fn]);}}
    on('fileUploading',function(){uploadState='uploading';yuzde=null;report('Dosya aktarılıyor…',null,true);});
    on('progressUpdating',function(sender,args){
      var data=args && (args.get_data ? args.get_data() : args.get_progressData ? args.get_progressData() : null);
      var percent=data && data.Percent;
      var known=percent!==null && percent!==undefined && String(percent).trim()!=='' && Number.isFinite(Number(percent)) && +percent>=0 && +percent<=100;
      yuzde=known?Math.round(+percent):null;
      report(known?'Dosya aktarılıyor · %'+yuzde:'Dosya aktarılıyor…',known?+percent:null,true);
    });
    on('fileUploaded',function(){uploadState='pending';report('İş emrine eklemek için “Dosyayı yükle”ye basın.',undefined,true);});
    on('fileUploadRemoved',function(){if(!inRequest){uploadState='';beforeUpload=null;report('');}});
    on('fileUploadFailed',function(){uploadState='failed';inRequest=false;report('Dosya aktarımı başarısız. Yeniden seçebilirsiniz.');});
  }
  function bindSubmit(){
    var prm=window.Sys && Sys.WebForms && Sys.WebForms.PageRequestManager && Sys.WebForms.PageRequestManager.getInstance();
    if(prm && !manager){
      manager=prm;attachClosePrint(prm);
      prm.add_beginRequest(function(_,a){if(a.get_postBackElement()===send && send){beforeUpload=savedFiles();inRequest=true;report('Sunucu yanıtı bekleniyor…',null,true);}});
      prm.add_endRequest(function(_,a){
        if(!inRequest)return;
        inRequest=false;
        const failed=a.get_error();
        if(failed)uploadState='failed';
        requestAnimationFrame(()=>{
          if(!failed&&beforeUpload)savedFiles();
          report(failed?'Sunucu isteği başarısız. Yeniden deneyebilirsiniz.':beforeUpload?'Dosya kaydı doğrulanamadı. Listeyi kontrol edin.':'');
        });
      });
    }
    var root=document.getElementById('pwDosyalar');
    var button=root&&root.querySelector('.tk-send :is(input,button,a),input[type=image][id$="btnfileupload" i]');
    if(!button){bindUploader(null);send=null;return;}
    if(button!==send || !status || !status.isConnected){
      if(status)status.remove();
      send=button;status=document.createElement('div');status.id='tdk-upload-status';status.setAttribute('role','status');(send.closest('.tk-send')||send).after(status);
    }
    if(!root.querySelector('#ts-files-next')){
      const next=document.createElement('button');next.type='button';next.id='ts-files-next';
      next.textContent='Dosyalar tamam, ilerle';
      next.addEventListener('click',advanceFiles);status.after(next);
    }
    var upload=root.querySelector('.RadAsyncUpload');
    bindUploader(upload && window.$find ? window.$find(upload.id) : null);

  }
  document.addEventListener('click',function(e){
    if(send && send.contains(e.target) && inRequest){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  // For native full postbacks, wait until validation and submit listeners have run.
  document.addEventListener('submit',function(e){
    if(!send || e.submitter!==send || e.target!==send.form)return;
    queueMicrotask(function(){if(!e.defaultPrevented && send===e.submitter && (!send.form.target||send.form.target==='_self')){
      inRequest=true;report('Sunucu yanıtı bekleniyor…',null,true);
    }});
  });
  window.addEventListener('pageshow',function(){inRequest=false;report('');});
  function sync(){
    if(!modeOn())return;
    {
      displayOldBank();
      document.querySelectorAll('.RadComboBoxDropDown[id$="_DropDown"]:not(.tdk-material-dropdown)').forEach(function(menu){
        var combo=document.getElementById(menu.id.slice(0,-9));
        if(combo && combo.closest('#pwBankalar,#pwCihaz,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza'))menu.classList.add('tdk-material-dropdown');
      });
    }
    bindSubmit();
  }
  sync();
  if(window.Sys && Sys.Application && Sys.Application.add_load)Sys.Application.add_load(sync);
  var observer=activeObserver(function(){if(!queued){queued=true;setTimeout(function(){queued=false;sync();},0);}}),queued=false;
  observer.observe(document.body,{childList:true,subtree:true});
})();

/* Bölüm 8b: Banka IP bilgileri (iş emri cihaz kartı ve banka terminalleri sayfası) */
(function () {
  'use strict';
  const TS_BANK_IP=[
    ['garanti|^gar','Garanti BBVA',{r:'#08724b',m:'010.024.160.151:8351',s:'194.029.211.040:8501',x:[['Destek','444 0 339']]}],
    ['yapikredi|^ykb|^yapi','Yapı Kredi',{r:'#074593',m:'192.168.202.199:4153',s:'193.254.228.149:4153',x:[['APN','ORTAKPOS'],['Saha kodu','73'],['Destek','0850 222 04 48']]}],
    ['ziraat(?!kat)|^zrt','Ziraat Bankası',{r:'#b71933',m:'002.071.051.066:25252',s:'195.177.206.034:42007',x:[['APN','ORTAKPOS'],['APN','ZIRAAT'],['Firma kodu','11111'],['Destek','0850 202 35 00']]}],
    ['isbank|^is$|^isb','İş Bankası',{r:'#124886',m:'010.200.040.075:7000',s:'213.161.144.089:7000',get x(){const d=new Date();return [['Yılın günü',String((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5)],['APN','isbank'],['APN','isbankgprs'],['Saha kodu','77'],['Destek','0850 724 7 767']]}}],
    ['halk|^hlb|^hlk','Halkbank',{r:'#00658c',m:'192.168.048.247:25252',s:'193.108.213.169:12345',x:[['APN','HALKBANK'],['APN','ORTAKPOS'],['Firma kodu','88889'],['Destek','0212 365 75 85']]}],
    ['deniz|^dnz|^den','DenizBank',{r:'#0063a3',m:'010.000.002.192:25252',s:'093.094.192.082:33270',x:[['APN','DENIZBANK'],['APN','ORTAKPOS'],['Destek','0850 222 08 02']]}],
    ['^teb','TEB',{r:'#007354',t:[['Turkcell','172.019.002.011:25252'],['Vodafone','172.019.002.015:25252'],['T. Telekom','172.019.002.012:25252']],s:'213.148.068.025:26262',x:[['Turkcell APN','TCTEBPOS'],['Vodafone APN','VDFNTEBPOS'],['T. Telekom APN','TEB'],['Hugin mobil port','5003'],['Hugin Wi-Fi','176.235.246.074:6082'],['Firma kodu','3'],['Destek','0216 635 65 12']]}],
    ['akbank|^akb','Akbank',{r:'#bd1226',m:'010.129.000.024:26002',s:'217.169.192.099:26090',x:[['APN','ORTAKPOS'],['Saha kodu','04'],['Kısayol:','25-AY-GÜN-767'],['Destek','444 28 28']]}],
    ['qnb|finansbank|^fns','QNB',{r:'#703578',m:'010.081.060.154:25252',s:'062.108.064.138:23232',x:[['APN','ORTAKPOS'],['Destek','0850 222 19 00']]}],
    ['kuveyt|^kvt|^kuv','Kuveyt Türk',{r:'#006558',m:'192.168.255.240:25252',s:'091.208.199.083:12345',x:[['APN','kuveytturk'],['APN','ORTAKPOS'],['Banka kodu','9999'],['Destek','444 0 123']]}],
    ['enpara|^enp','Enpara',{r:'#6a2aa8',m:'010.144.058.098:25252',s:'062.108.090.118:23232',x:[['Turkcell APN','tcelenpos'],['Vodafone APN','vdfenpos'],['T. Telekom APN','ttenpos']]}],
    ['ziraatkat|zktl|^zkb','Ziraat Katılım',{r:'#8e1b2e',m:'172.017.001.200:7557',s:'185.188.039.026:7777'}],
    ['vak(?:if)?kat|vaktl|^vkt','Vakıf Katılım',{r:'#25477b',m:'185.152.021.249:2324',s:'185.188.039.026:7777'}],
    ['turkiyefinans|^tf','Türkiye Finans',{r:'#1f6f43',m:'192.168.001.003:7777',s:'077.072.184.061:8888',x:[['NII','997']]}],
    ['vakif(?!kat)|^vkf|^vak$','VakıfBank',{r:'#ffcb29',m:'172.031.040.020:25252',s:'195.142.246.030:23232',x:[['APN','VAKIFBANK'],['Turkcell APN','VAKIF'],['Destek','0216 724 34 34']]}],
    ['seker|^sek','Şekerbank',{r:'#2b752f',m:'010.001.003.016:16000',s:'195.155.177.100:16000',x:[['Eski sabit','091.235.105.100:16000'],['APN','sekerpos'],['NII','0003']]}],
    ['albaraka|^alb','Albaraka Türk',{r:'#00736c',t:[['Parametre','193.037.135.033:8888'],['Yetki','193.037.135.033:8860']],x:[['APN','ALBPOS'],['Destek','0850 444 5 666']]}],
    ['^ing(b|bank)?$','ING',{r:'#af4600',m:'010.110.105.206:9998',s:'085.158.100.253:9999',x:[['APN','INGPOS'],['NII','0444'],['Eski NII','997'],['Destek','0850 222 0 767']]}]
  ];
  const TS_DEV_TYPE={DX4000:'s',DESK3500:'s',DESK2600:'s',DSK2600:'s',DSK3500:'s',DSK:'s',DESK:'s',ICT250:'s',ICT2:'s',V400C:'s',VX520:'s',VX820:'s',MOVE3500:'m',MOVE5000:'m',MOVE:'m',IWL:'m',V240M:'m',T650P:'m',V660P:'m',VX675:'m',VX680:'m',N910:'m',N86:'m',PAXD230:'m',D230:'m',PAXS920:'m',S920:'m',A910:'m',A920:'m',SUNMIP3:'m',T650:'m',V660:'m',A80:'s',VER_675:'m',VER_520:'s'};
  function fold(t){return String(t||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]/g,'');}
  function css(){
    if(document.getElementById('tdk-ip-css'))return;
    var st=document.createElement('style');st.id='tdk-ip-css';
    st.textContent='#tdk-ip-dlg{margin:7vh auto auto;width:min(360px,92vw);border:1px solid #3c5a52;border-radius:16px;padding:14px;background:#1c2826;color:#eef6f2;font:14px/1.4 system-ui;box-shadow:0 10px 32px #0006}'+
      '#tdk-ip-dlg::backdrop{background:rgba(6,13,16,.6)}#tdk-ip-dlg h3{margin:0 0 8px;font:800 15px system-ui;color:#9ff0d2}'+
      '#tdk-ip-dlg .r{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #2e413b}#tdk-ip-dlg .r small{opacity:.75;font-weight:700}'+
      '#tdk-ip-dlg .r b{font:800 15px ui-monospace,monospace;cursor:copy;overflow-wrap:anywhere;text-align:right}#tdk-ip-dlg .ip b{color:#ffb4ab}'+
      '#tdk-ip-dlg .note{font-size:12px;opacity:.75;margin-top:6px}#tdk-ip-dlg button.x{margin-top:10px;width:100%;min-height:44px;border:0;border-radius:11px;background:#98e4c5;color:#112b24;font:800 14px system-ui}'+
      'html[data-ts-theme=light] #tdk-ip-dlg{background:#f7fffb;color:#17332b;border-color:#9fcdb6;box-shadow:0 10px 32px #1a3a2a33}html[data-ts-theme=light] #tdk-ip-dlg::backdrop{background:rgba(20,40,30,.45)}'+
      '#tdk-ip-dlg .dv{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:-2px 0 8px;padding:6px 9px;border-radius:9px;background:#ffffff12;font:700 12px/1.3 ui-monospace,Consolas,monospace}#tdk-ip-dlg .dv span{opacity:.75;overflow-wrap:anywhere;text-align:right}#tdk-ip-dlg .dv b i{font-style:normal;color:#ff7a45}html[data-ts-theme=light] #tdk-ip-dlg .dv{background:#0b62490f}html[data-ts-theme=light] #tdk-ip-dlg .dv b i{color:#c2410c}html[data-ts-theme=light] #tdk-ip-dlg h3{color:#2f7d61}html[data-ts-theme=light] #tdk-ip-dlg .r{border-color:#d3e2dc}html[data-ts-theme=light] #tdk-ip-dlg .ip b{color:#b3261e}html[data-ts-theme=light] #tdk-ip-dlg button.x{background:#2f8f6a;color:#fff}';
    st.textContent+='#tdk-ip-dlg h4{margin:12px 0 2px;font:800 14px system-ui;color:#c9f5e4;border-left:4px solid var(--bk,#5fae8e);padding-left:7px}#tdk-ip-dlg h4 small{font-weight:600;opacity:.7;margin-left:6px}'+
      '#tdk-ip-dlg{max-height:86vh;overflow:auto}html[data-ts-theme=light] #tdk-ip-dlg h4{color:#17332b}#tdk-ip-dlg [hidden]{display:none}#tdk-ip-dlg .tdk-ipq{box-sizing:border-box;width:100%;height:50px;padding:0 14px;border:1px solid #ffffff2b;border-radius:15px;background:#0e171b;color:inherit;font:600 16px system-ui}html[data-ts-theme=light] #tdk-ip-dlg .tdk-ipq{background:#fff;border-color:#9fcdb6}'+
      'button.tdk-ip-bank{min-width:48px;min-height:40px;padding:0 10px;border:1px solid #4c8f78;border-radius:10px;background:#1f5d4c;color:#c9f5e4;font:800 14px system-ui;cursor:pointer;-webkit-user-select:none;user-select:none}'+
      '#tdk-ip-all{display:block;width:calc(100% - 16px);margin:6px 8px 10px;min-height:46px;border:1px solid #4c8f78;border-radius:12px;background:#1f5d4c;color:#c9f5e4;font:800 15px system-ui;cursor:pointer}'+
      'html[data-ts-theme=light] :is(button.tdk-ip-bank,#tdk-ip-all){background:#e3f4ec;color:#0b6249;border-color:#5fae8e}';
    document.head.appendChild(st);
  }
  function bankOf(keys){for(var k of keys.map(fold).filter(Boolean)){var b=TS_BANK_IP.find(function(x){return new RegExp(x[0]).test(k)});if(b)return b;}return null;}
  function devType(model,con){
    var c=fold(con),t=fold(model).toUpperCase();
    if(/gprs|gsm|3g|4g|lte|mobil|sim/.test(c))return 'm';if(/eth|lan|dial|pstn|sabit|kablo|wifi/.test(c))return 's';
    var hit=Object.keys(TS_DEV_TYPE).sort(function(a,b){return b.length-a.length;}).find(function(k){return t.indexOf(k)>=0;});return hit?TS_DEV_TYPE[hit]:'';
  }
  function dialog(title){
    var old=document.getElementById('tdk-ip-dlg');if(old)old.remove();css();
    var d=document.createElement('dialog');d.id='tdk-ip-dlg';var h=document.createElement('h3');h.textContent=title;d.append(h);
    // Üstte küçük seri no (son 3 hane renkli) ve model.
    var raw='';try{var c=document.getElementById('tdk-cihaz');raw=c&&c.dataset.raw||'';if(!raw&&window.opener&&window.opener.location.origin===location.origin){var oc=window.opener.document.getElementById('tdk-cihaz');raw=oc&&oc.dataset.raw||'';}}catch(e){}
    var pp=String(raw).split('/').map(function(x){return x.trim();}),md=pp[0]||'',sn=pp[1]||'';
    if(sn||md){var v=document.createElement('div');v.className='dv';var b=document.createElement('b');if(sn){b.append('SN '+sn.slice(0,-3));var i=document.createElement('i');i.textContent=sn.slice(-3);b.append(i);}var m=document.createElement('span');m.textContent=md;v.append(b,m);d.append(v);}
    return d;
  }
  function one(d,label,val,cls){var r=document.createElement('div');r.className='r'+(cls?' '+cls:'');var sm=document.createElement('small');sm.textContent=label;var bb=document.createElement('b');bb.textContent=val||'—';bb.title='Kopyalamak için dokun';
    bb.addEventListener('click',function(){if(!val)return;try{navigator.clipboard.writeText(val).then(function(){bb.textContent='Kopyalandı ✓';setTimeout(function(){bb.textContent=val;},1200);});}catch(e){}});r.append(sm,bb);d.append(r);}
  function add(d,label,val,cls){var m=cls==='ip'&&String(val||'').trim().match(/^([\d.-]+):(\d+)$/);if(!m)return one(d,label,val,cls);var base=label.replace(/\s*IP:Port$/,'');one(d,(base?base+' ':'')+'IP',m[1],cls);one(d,(base?base+' ':'')+'Port',m[2]);}
  function ips(d,bank,type){
    if(!bank){var n=document.createElement('div');n.className='note';n.textContent='Bu banka için IP bilgisi yok.';d.append(n);return;}
    var B=bank[2];
    if(type!=='s'||!B.s){if(B.t)B.t.forEach(function(x){add(d,x[0],x[1],'ip');});else add(d,type?'Mobil IP:Port':'Mobil',B.m,'ip');}
    if(type!=='m'&&B.s)add(d,type?'Sabit IP:Port':'Sabit',B.s,'ip');
    (B.x||[]).forEach(function(x){add(d,x[0],x[1]);});
  }
  function show(d){
    var x=document.createElement('button');x.type='button';x.className='x';x.textContent='Kapat';x.onclick=function(){d.close();};d.append(x);
    d.addEventListener('click',function(e){if(e.target===d)d.close();});d.addEventListener('close',function(){d.remove();});
    document.body.append(d);d.showModal();try{if(d.contains(document.activeElement))document.activeElement.blur();}catch(e){}
  }
  function no(ids){for(var i=0;i<ids.length;i++){var e=document.querySelector('[id$="'+ids[i]+'"]');var v=e&&String(e.value==null?e.textContent:e.value).trim();if(v)return v;}return '';}
  // İş emri cihaz kartındaki IP düğmesi.
  // Alan bulunamazsa üstteki Üye/Terminal düğmesinden ya da id'sinde "terminal" geçen alandan okunur.
  function pinVal(kind){
    var b=document.querySelector('[data-tdk-pin-type="'+kind+'"]');
    if(b){var v=b.getAttribute('data-c')||b.dataset.value||'';if(!v){var c=b.cloneNode(true);c.querySelectorAll('span').forEach(function(x){x.remove();});v=c.textContent;}v=String(v).replace(/\s+/g,'').trim();if(v)return v;}
    var f=Array.from(document.querySelectorAll('input[id*="terminal" i],span[id*="terminal" i]')).find(function(e){var v=String(e.value==null?e.textContent:e.value).trim();return v&&/^[A-Z0-9]{4,}$/i.test(v);});
    return f?String(f.value==null?f.textContent:f.value).trim():'';
  }
  // 01 açıksa pencere iş listesindekiyle aynıdır (kullanıcı isteği, 2026-12-28: "ip listesi her platformda aynı olsun").
  function ortak(ad,dev,type,uno,trm,satir){
    if(!window.tsIpAc)return false;
    var no=new URLSearchParams(location.search).get('BildirimNo'),j=null;try{j=no&&Object.values(JSON.parse(localStorage.getItem('isemri_v1')||'{}')||{}).find(function(x){return x&&String(x.no).replace(/^0+/,'')===no.replace(/^0+/,'');});}catch(e){}
    window.tsIpAc({isy:j&&j.isy||ad||'',no:no||'',bankaSatiri:!!satir,op:j&&j.op,mus:(!satir&&j&&j.mus)||ad||'',mc:dev.model||'',tip:j&&j.tip||'',uno:uno||'',trm:trm||'',tp:type});return true;
  }
  function job(dev){
    var hdr=document.getElementById('tdk-hdr')||document.querySelector('[data-tdk-hdr="1"]');
    var hraw=String(hdr&&(hdr.getAttribute('data-raw')||hdr.textContent)||'');
    var chip=hdr?Array.from(hdr.querySelectorAll('span')).find(function(e){return e.style&&e.style.getPropertyValue('--bk');}):null;
    // Başlıktaki "ING" cihazın markasıdır (Ingenico), ING bankası değil: önce banka etiketine ve cihaz kodunun sonuna bakılır.
    var son=String(dev.model||'').split(/[_ -]/).pop(),bank=bankOf([chip&&chip.textContent])||bankOf([son].concat(hraw.split(/\s\/\s|[_ -]/)).filter(function(x){return fold(x)!=='ing';}));
    var type=devType(dev.model,dev.con);
    if(ortak(bank?bank[1]:'',dev,type,no(['inputUyeIsYeriNo','input_uyeisyeri_no']),no(['inputTerminalNo','inputTerminalNumarasi','input_terminalno','inputTerminal'])||pinVal('terminal')))return;
    var d=dialog(bank?bank[1]:'Banka');
    add(d,'Üye işyeri',no(['inputUyeIsYeriNo','input_uyeisyeri_no']));add(d,'Terminal',no(['inputTerminalNo','inputTerminalNumarasi','input_terminalno','inputTerminal'])||pinVal('terminal'));
    ips(d,bank,type);
    if(bank&&bank[2].s&&!type){var n=document.createElement('div');n.className='note';n.textContent='Cihaz tipi bulunamadı; mobil ve sabit birlikte gösterildi.';d.append(n);}
    show(d);
  }
  // Banka terminalleri sayfası: iş emri penceresindeki cihaz bilgisi okunabiliyorsa tip ondan bulunur.
  function openerDev(){
    try{var w=window.opener&&!window.opener.closed?window.opener:(window.top!==window?window.top:null);var c=w&&w.document.getElementById('tdk-cihaz');
      var p=String(c&&c.getAttribute('data-raw')||'').split('/').map(function(x){return x.trim();});return {model:p[0]||'',con:p[2]||''};}catch(e){return {model:'',con:''};}
  }
  function card(code,name,uno,trm){
    var dev=openerDev(),bank=bankOf([code,name]),type=devType(dev.model,dev.con);
    if(ortak(bank?bank[1]:name||code||'',dev,type,uno,trm,true))return;
    var d=dialog(bank?bank[1]:name||code||'Banka');
    add(d,'Üye işyeri',uno);add(d,'Terminal',trm);ips(d,bank,type);
    if(bank&&bank[2].s&&!type){var n=document.createElement('div');n.className='note';n.textContent='Cihaz tipi bulunamadı; mobil ve sabit birlikte gösterildi.';d.append(n);}
    show(d);
  }
  // Tüm bankalar: kayıtlı bütün bankaların IP bilgileri tek pencerede.
  function all(){
    if(window.tsIpAc){window.tsIpAc();return;}
    var dev=openerDev(),type=devType(dev.model,dev.con);
    var d=dialog('Tüm bankaların IP bilgileri'+(type?(type==='m'?' · Mobil':' · Sabit'):''));
    var q=document.createElement('input');q.type='search';q.placeholder='Banka veya IP ara';q.setAttribute('aria-label','Banka veya IP ara');q.className='tdk-ipq';d.append(q);
    var L=TS_BANK_IP.map(function(b){var k=document.createElement('div'),h=document.createElement('h4');h.textContent=b[1];k.append(h);ips(k,b,type);d.append(k);return k;}),bos=document.createElement('div');
    bos.className='note';bos.textContent='Aranan banka veya IP bulunamadı.';bos.hidden=true;d.append(bos);
    var sade=function(t){return t.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');};
    q.oninput=function(){var a=sade(q.value.trim()).replace(/:\d*$/,''),n=0;L.forEach(function(k){k.hidden=!!a&&sade(k.textContent).indexOf(a)<0&&sade(k.innerText).replace(/\b0+(?=\d)/g,'').indexOf(a)<0;if(!k.hidden)n++;});bos.hidden=n>0;};
    show(d);
  }
  window.__tdkIp={css:css,job:job,card:card,all:all};onStyle(css);
})();

/* Bölüm 9 */
(function () {
  'use strict';
  if (window.top !== window) return;
  var ISDET = /popupisemridetaypos/i.test(location.pathname);   // v5.21: barkod penceresi liste sayfasında da açılabilsin
  var W = '212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232'.split(','), STOP = '2331112';
  function c128(txt) {
    var v = [104], m = '', sum = 104, i, j, p;
    for (i = 0; i < txt.length; i++) { var k = txt.charCodeAt(i) - 32; if (k < 0 || k > 95) continue; v.push(k); }
    sum = 104; for (i = 1; i < v.length; i++) sum += v[i] * i;
    v.push(sum % 103);
    for (i = 0; i < v.length; i++) { p = W[v[i]]; for (j = 0; j < 6; j++) m += (j % 2 ? '0' : '1').repeat(+p[j]); }
    for (j = 0; j < STOP.length; j++) m += (j % 2 ? '0' : '1').repeat(+STOP[j]);
    return m;
  }
  function svg(txt) {
    var m = c128(txt), q = 10, w = m.length + q * 2, r = '', x = 0;
    while (x < m.length) { if (m[x] === '1') { var s = x; while (m[x] === '1') x++; r += '<rect x="' + (s + q) + '" y="0" width="' + (x - s) + '" height="60"/>'; } else x++; }
    return '<svg viewBox="0 0 ' + w + ' 60" preserveAspectRatio="none" style="width:100%;height:64px;display:block" shape-rendering="crispEdges" fill="#000">' + r + '</svg>';
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var SCAN = TDK_SCAN_ICON;
  function bcOf(ser) {
    var bc = ser.replace(/-/g, '*'), st = ser.replace(/^\s*V\d{3}[A-Za-z]*[\s\-*_]*/i, ''), dg = st.replace(/\D/g, '');
    if (dg.length === 9 && /^[\d\s\-*]+$/.test(st)) bc = dg.slice(0, 3) + '*' + dg.slice(3, 6) + '*' + dg.slice(6);
    return bc;
  }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function nowStr() { var d = new Date(); return p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function pinfo() {
    var bn = '', sp = new URLSearchParams(location.search);
    sp.forEach(function (v, k) { if (k.toLowerCase() === 'bildirimno') bn = v; });
    var i = null; try { i = (JSON.parse(localStorage.getItem('tdk_ids') || '{}'))[bn]; } catch (e) {}
    i = i || {}; return { isb: bn, uye: i.u || '', trm: i.t || '' };
  }
  function rollSvg(value){
    // Same Code 128 bars and quiet zones. Match the viewBox to the intended roll aspect ratio.
    const original=svg(value), modules=c128(value).length+20;
    const h=Math.round(modules*26/72);
    return original.replace(' 60" preserveAspectRatio="none"',' '+h+'" preserveAspectRatio="xMidYMid meet"')
      .replace(/height="60"/g,'height="'+h+'"').replace('height:64px','height:auto');
  }
  function printCss() {
    if (document.getElementById('tdk-print-css') || !document.head) return;
    var ps = jobStyle(); ps.id = 'tdk-print-css';
    ps.textContent=`
    #tdk-bcprint{display:none}
    @media print{
      /* Kâğıt uzun, altı boş: fiş yazıcıdan koparken yazıya gelmez (kullanıcı isteği, 2026-12-27). En alttaki kesik çizgi, boşluğu kırpan yazıcıda da kâğıdı ilerletir. */
      @page{size:80mm 100mm;margin:0}
      html,body{display:block!important;position:static!important;transform:none!important;background:white!important;margin:0!important;padding:0!important;width:100%!important;min-width:0!important;height:auto!important;overflow:visible!important}
      html body>*:not(#tdk-bcprint){display:none!important}
      html body #tdk-bcprint{display:block!important;position:static!important;box-sizing:border-box;width:100%!important;max-width:72mm!important;margin:0 auto!important;padding:2mm 0 3mm!important;text-align:center;color:#000!important;background:white!important;font:700 8pt/1.2 Arial,sans-serif;overflow-wrap:anywhere;break-inside:avoid}
      #tdk-bcprint *{box-sizing:border-box;color:black!important;background:white!important;margin:0;padding:0}
      #tdk-bcprint .no{font:900 14pt Arial}
      #tdk-bcprint .dt{font:700 8pt Arial}
      #tdk-bcprint hr{border:none;border-top:.3mm solid black;margin:1mm 0}
      #tdk-bcprint .r{display:flex;align-items:center;text-align:left;gap:1mm}
      #tdk-bcprint .r span{flex:0 0 18mm;font-size:8pt}
      #tdk-bcprint .r b{font:700 10pt Arial}
      #tdk-bcprint .bcw{margin:2mm 0 1mm}
      #tdk-bcprint .bcw svg{display:block!important;width:100%!important;height:auto!important;max-width:none!important;fill:black!important}
      #tdk-bcprint .sn{font:900 13pt/1.2 monospace;letter-spacing:.1mm}
      #tdk-bcprint .sp2{height:26mm;border-bottom:.3mm dashed black}
    }`;
    document.head.appendChild(owned(ps));
    window.addEventListener('afterprint', function () { var o = document.getElementById('tdk-bcprint'); if (o) o.remove(); ps.remove(); }, {once:true,...(session?{signal:session.abort.signal}:{})});
  }
  function woType() {
    var h = document.getElementById('tdk-hdr') || document.querySelector('[data-tdk-hdr="1"]'); if (!h) return '';
    var t = (h.getAttribute('data-raw') || h.textContent || '').replace(/\s+/g, ' ').trim(), p = t.split(/\s\/\s/);
    return (p[2] || '').trim();
  }
  function doPrint(model, ser, bc) {
    printCss();
    var old = document.getElementById('tdk-bcprint'); if (old) old.remove();
    var inf = pinfo(), pr = document.createElement('div'); pr.id = 'tdk-bcprint';
    function ln(l, v) { return v ? '<div class="r"><span>' + l + '</span><b>' + esc(v) + '</b></div>' : ''; }
    pr.innerHTML = '<div class="sp"></div><div class="no">' + esc(inf.isb || '') + '</div>' + (woType() ? '<div class="tp">' + esc(woType()) + '</div>' : '') +
      '<div class="dt">TEKNOSER · ' + nowStr() + '</div><hr>' +
      '<div class="col">' + ln('MODEL', model) + ln('ÜYE NO', inf.uye) + ln('TERMİNAL', inf.trm) + '</div>' +
      '<div class="bcw">' + rollSvg(bc) + '</div><div class="sn">' + esc(bc) + '</div><div class="sp2"></div>';
    document.body.appendChild(owned(pr));
    setTimeout(function () { try { window.print(); } catch (x) {} }, 80);
  }
  function openBc(o) {
    var old = document.getElementById('tdk-bcmodal'); if (old) old.remove();
    var m = document.createElement('div'); m.id = 'tdk-bcmodal';
    m.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483646;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;overflow:auto';
    var IN = 'width:100%;height:46px;padding:0 12px;border:2px solid #c9ccd1;border-radius:12px;font:800 17px ui-monospace,Consolas,monospace;color:#111;background:#f6f7f9;box-sizing:border-box;margin:0 0 8px';
    m.innerHTML = '<div style="width:100%;max-width:520px;background:#fff;border-radius:18px;padding:16px 16px 14px;box-sizing:border-box;box-shadow:0 10px 40px rgba(0,0,0,.5)">' +
      '<div style="font:900 12px system-ui,sans-serif;letter-spacing:.1em;color:#888;margin:0 0 8px">BARKOD OLUŞTURUCU · seri no elle de yazılabilir</div>' +
      '<input id="tdk-bcs" type="text" value="' + esc(o.ser || '') + '" placeholder="Seri no yaz..." autocomplete="off" autocapitalize="characters" spellcheck="false" style="' + IN + '">' +
      '<input id="tdk-bcm" type="text" value="' + esc(o.model || '') + '" placeholder="Model (fişe yazılır)" autocomplete="off" style="' + IN.replace('ui-monospace,Consolas,monospace', 'system-ui,sans-serif').replace('800 17px', '700 15px') + '">' +
      '<div id="tdk-bcv" style="min-height:110px"></div>' +
      '<div id="tdk-bct" style="text-align:center;font:800 20px ui-monospace,Consolas,monospace;color:#111;letter-spacing:.12em;margin:10px 0 14px;word-break:break-all"></div>' +
      '<div class="tdk-np" style="display:flex;gap:10px"><button type="button" id="tdk-bcp" style="flex:1.3 1 0;height:52px;border:0;border-radius:999px;background:linear-gradient(135deg,#8fe0b0,#3dbb78);color:#0f3d24;font:800 16px system-ui,sans-serif;cursor:pointer">🖨️ YAZDIR</button><button type="button" id="tdk-bcx" style="flex:1 1 0;height:52px;border:0;border-radius:999px;background:linear-gradient(135deg,#e58a6a,#c96442);color:#fff;font:800 16px system-ui,sans-serif;cursor:pointer">KAPAT</button></div></div>';
    document.body.appendChild(owned(m));
    var si = m.querySelector('#tdk-bcs'), mi = m.querySelector('#tdk-bcm'), cur = '';
    if (!o.exact && window.tsKamera) window.tsKamera.kutu(si, { hep: true });
    function draw() {
      cur = o.exact ? si.value.trim() : bcOf(si.value.trim());
      m.querySelector('#tdk-bcv').innerHTML = cur ? svg(cur).replace('height:64px', 'height:110px') : '';
      m.querySelector('#tdk-bct').textContent = cur;
    }
    const key='tk-recent-barcodes-v1';
    function historyRows(){
      try{return JSON.parse(localStorage.getItem(key)||'[]').filter(x=>x&&typeof x.ser==='string'&&Date.now()-x.at<7*86400000).slice(0,10);}catch(_){return [];}
    }
    function remember(){
      if(!cur||!si.value.trim())return;
      const item={ser:si.value.trim(),model:mi.value.trim(),exact:!!o.exact,at:Date.now()};
      try{localStorage.setItem(key,JSON.stringify([item,...historyRows().filter(x=>x.ser!==item.ser)].slice(0,10)));}catch(_){}
    }
    const inner=m.firstElementChild,skin=jobStyle();
    skin.textContent=`@media screen{
    #tdk-bcmodal>div{background:#19252e!important;border:1px solid #415969!important;max-height:94vh!important;overflow:auto;box-sizing:border-box}
    #tdk-bcmodal>div>div:first-child{font:750 15px system-ui!important;color:#c6ddf5!important;letter-spacing:0!important}
    #tdk-bcmodal input{background:#101a21!important;border:1px solid #446073!important;color:#f6faff!important;box-sizing:border-box!important}
    #tdk-bcmodal #tdk-bcv{min-height:0!important;background:#fff;border-radius:8px;overflow:hidden}
    #tdk-bcmodal #tdk-bct{color:#f4e1b7!important;font-size:17px!important}
    #tdk-bcmodal #tdk-bcp{background:#95cfbd!important;border-radius:10px!important}
    #tdk-bcmodal #tdk-bcx{background:#374a5a!important;border-radius:10px!important}
    #tdk-bcmodal details{margin-top:12px;color:#d6e6f4;font:650 13px system-ui}
    #tdk-bcmodal summary{cursor:pointer;padding:10px 0}
    #tdk-bcmodal details button{cursor:pointer;background:#263947;color:#f4f6f9;margin:3px 0;min-height:42px;width:100%;text-align:left;border:1px solid #425768;border-radius:8px;overflow-wrap:anywhere}
    }`;
    inner.append(skin);
    if(!o.exact)inner.firstElementChild.textContent='Barkod oluştur';
    const recent=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Son barkodlar · 7 gün';recent.append(summary);
    const save=document.createElement('button');save.type='button';save.textContent='Geçmişe kaydet';
    save.onclick=()=>{if(cur){remember();reload();}};recent.append(save);
    function reload(){
      while(save.nextSibling)save.nextSibling.remove();
      for(const entry of historyRows()){
        const b=document.createElement('button');b.type='button';
        b.textContent=entry.ser+'  ·  '+(entry.model||'Barkod');
        b.onclick=()=>{remember();openBc(entry);};recent.append(b);
      }
      const clear=document.createElement('button');clear.type='button';clear.textContent='Geçmişi temizle';
      clear.onclick=()=>{try{localStorage.removeItem(key);m.remove();}catch(_){}};recent.append(clear);
    }
    reload();inner.append(recent);
    si.addEventListener('change',remember);
    m.addEventListener('click',e=>{if(e.target===m||e.target.closest('#tdk-bcp,#tdk-bcx'))remember();},true);
    si.addEventListener('input', draw); draw();
    var no = m.querySelector('#tdk-bct'); no.setAttribute('role', 'button'); no.tabIndex = 0; no.style.cursor = 'copy';
    var kopya = async function (e) {
      if (!cur || e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
      var ok = true; try { await navigator.clipboard.writeText(si.value.trim() || cur); } catch (x) { ok = false; }
      no.textContent = ok ? 'Kopyalandı ✓' : 'Kopyalanamadı'; clearTimeout(no._t); no._t = setTimeout(function () { no.textContent = cur; }, 1200);
    };
    no.addEventListener('click', kopya); no.addEventListener('keydown', kopya);
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.id === 'tdk-bcx') { m.remove(); return; }
      if (e.target.closest && e.target.closest('#tdk-bcp')) { e.preventDefault(); if (cur) doPrint(mi.value.trim(), si.value.trim(), cur); }
    });
  }
  // Cihaz kartı, telefon panelindeki düzen (kullanıcı isteği, 2026-12-27): üstte cihazın adı ve kodu, altta barkod simgeli seri no ile IP. Görünümü Bölüm 33'te (.tcz).
  var TCZ = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
  function build(raw, ad) {
    var p = raw.split('/').map(function (x) { return x.trim(); }), model = p[0] || '', ser = p[1] || '', con = p[2] || '';
    var ust = '<div class="tcz-a"><b>' + esc(ad || model || 'Cihaz') + '</b>' + (ad && model ? '<small>' + esc(model) + '</small>' : '') + (con ? '<i>' + esc(con) + '</i>' : '') + '</div>';
    return { html: '<section class="tcz' + (ser ? '' : ' tek') + '">' + ust + (ser ? '<button type="button" class="tcz-s" aria-label="Cihazın barkodunu aç, seri ' + esc(ser) + '">' + TCZ('<path d="M4 6v12M7.500 6v12M10 6v12M14 6v12M16.500 6v12M20 6v12"/>') +
      '<span>' + esc(ser.slice(0, -3)) + '<b>' + esc(ser.slice(-3)) + '</b></span></button>' : '') + '</section>', ser: ser, model: model, con: con };
  }
  function tick() {
    var inp = document.getElementById('inputCihaz'), dd = document.getElementById('ddlDurumDetay_pwDurumDetay');
    var row = dd && dd.closest('.controls-panel');
    if (!inp || !row || !inp.value.trim()) return;
    var raw = inp.value.trim(), card = document.getElementById('tdk-cihaz');
    // Cihazın adı 01'deki tablodan gelir; 01 sonradan yüklenirse kart bir kez adıyla yenilenir.
    var ad = window.tsCihaz && window.tsCihaz(raw.split('/')[0].trim()) || '';
    if (card && card.getAttribute('data-raw') === raw && card.getAttribute('data-ad') === ad && card.previousElementSibling === row) return;
    if (card) card.remove();
    var b = build(raw, ad);
    card = document.createElement('div');
    card.id = 'tdk-cihaz'; card.setAttribute('data-raw', raw); card.setAttribute('data-ad', ad);
    card.innerHTML = b.html;
    row.after(card);
    ipButton(card, b);
    var sb = card.querySelector('.tcz-s');
    if (sb) sb.addEventListener('click', function (e) { e.preventDefault(); window.__tdkOpenBc({ model: b.model, ser: b.ser, con: b.con }); });
    console.log('[TDK] cihaz kartı:', raw);
  }
  function ipButton(card,dev){
    if(!window.__tdkIp)return;window.__tdkIp.css();
    var btn=document.createElement('button');btn.type='button';btn.className='tcz-ip';btn.innerHTML=TCZ('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3.200 2.400 3.200 14.600 0 17M12 3.500c-3.200 2.400-3.200 14.600 0 17"/>')+'IP';btn.setAttribute('aria-label','Banka IP bilgileri');
    btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();window.__tdkIp&&window.__tdkIp.job(dev);});
    card.firstElementChild.append(btn);
  }
  window.__tdkOpenBc = function (o) { if (session && !session.active) return; openBc(o || {}); };
  window.__tdkScanSvg = SCAN;
  if (ISDET) onLayout(tick);
})();

/* Bölüm 10 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/\/popup\//i.test(location.pathname)) return;
  var DD = '#ddlDurumDetay_pwDurumDetay', R = 'html body .controls-panel:where([data-ts-dd]):not(#_)';
  // ":has(…)" sayfadaki her değişiklikte bütün paneli yeniden hesaplatıyordu. Durum Detay'ın kutusu burada işaretlenir;
  // gözlemci çizimden önce çalıştığı için eski görünüm parlamaz. ":where" ve ":not(#_)" kuralın önceliğini eskisiyle aynı tutar.
  var seen = null, seenIn = null;
  function mark() {
    var dd = document.getElementById('ddlDurumDetay_pwDurumDetay');
    if (!dd || dd === seen && dd.parentElement === seenIn) return;
    var box = dd.closest('.controls-panel');
    if (!box) return;
    seen = dd; seenIn = dd.parentElement;
    box.setAttribute('data-ts-dd', '');
    for (var e = dd.parentElement; e && e !== box; e = e.parentElement) e.setAttribute('data-ts-ddw', '');
  }
  mark(); new MutationObserver(mark).observe(document, { childList: true, subtree: true });
  var SH = 'box-shadow:0 3px 0 rgba(0,0,0,.28)!important';
  var css = [
    R + '{display:flow-root!important;height:auto!important;min-height:0!important;float:none!important;width:auto!important;overflow:visible!important;margin:10px 4px!important;padding:0!important;background:transparent!important;border:0!important}',
    R + '>:where(:not(div,span)):not(#_):not(' + DD + '):not(:where(#tdk-status-label-v544)),' + R + '>:where(div,span):where(:not([data-ts-ddw])):not(#_#_){display:none!important}',
    R + ' :where([data-ts-ddw]):not(#_){display:block!important;float:none!important;width:100%!important;max-width:100%!important;margin:0!important;padding:0!important}',
    'html body ' + DD + '{display:block!important;width:100%!important;height:52px!important;border-width:2px!important;border-radius:999px!important;padding:0 18px!important;font:800 16px system-ui,sans-serif!important;' + SH + '}',
    'html body .controls-items-panel:has(#terminal_ortaklik_link){display:none!important}',
    'html body .controls-panel:has(#terminal_ortaklik_link):not([data-ts-dd]){display:none!important}',
    'html body #tdk-cihaz{clear:both!important;float:none!important}',
    'html body #tdk-quick{gap:10px!important;margin:10px 4px!important}',
    'html body #tdk-ids{gap:10px!important}',
    'html body #tdk-ids>button{display:flex!important;align-items:center!important;justify-content:center!important;height:52px!important;padding:0 10px!important;border:1px solid #46453f!important;border-radius:999px!important;background:#30302e!important;color:#f0eee6!important;font:800 16px system-ui,sans-serif!important;' + SH + '}',
    'html body #tdk-ids>button span{color:#d97757!important}',
    'html body #tdk-quick>div:last-child{gap:10px!important}',
    'html body #tdk-quick>div:last-child>button{height:52px!important}',
    'html body #tdk-quick>div:last-child>button:first-child{border:2.5px solid #2b2d33!important;border-radius:999px!important;font-size:14px!important;' + SH + '}'
  ].join('\n');
  function put() {
    if (document.getElementById('tdk-ui-css') || !document.head) return;
    var st = jobStyle(); st.id = 'tdk-ui-css'; st.textContent = css; document.head.appendChild(st);
  }
  put();
})();

/* Bölüm 11 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos/i.test(location.pathname)) return;
  var TAB = '[id$="RadTabPos"]', N = ':not([style*="display: none"]):not([style*="display:none"])';
  var INP = 'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=image]):not([type=hidden]):not([style*="color"])';
  var P = 'html body ';
  var css = [
    P + '{background:#262624!important;color:#f0eee6!important}',
    P + '.controls-panel' + N + '{display:block!important;background:#30302e!important;border:1px solid #46453f!important;border-radius:14px!important;padding:10px 12px!important;margin:8px 4px!important;box-sizing:border-box!important}',
    P + '.controls-panel' + N + '>*' + N + '{display:block!important;float:none!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;margin:0 0 4px!important;padding:0!important}',
    P + '.controls-panel>.controls-items-panel:first-child{font:700 12px system-ui,sans-serif!important;color:#a6a49b!important}',
    P + '.controls-panel ' + INP + ',' + P + '.controls-panel textarea:not([style*="color"]),' + P + '.controls-panel select:not(#ddlDurumDetay_pwDurumDetay){background:#1f1f1e!important;color:#f0eee6!important;border:1px solid #46453f!important;border-radius:10px!important;padding:8px 10px!important;box-sizing:border-box!important;font:600 15px system-ui,sans-serif!important}',
    P + '.controls-panel ' + INP + ':not(.riTextBox),' + P + '.controls-panel textarea,' + P + '.controls-panel select:not(#ddlDurumDetay_pwDurumDetay){width:100%!important;max-width:100%!important}',
    P + TAB + '{background:transparent!important;border:0!important;margin:8px 4px!important}',
    P + TAB + ' .rtsUL{display:flex!important;gap:10px!important;width:100%!important;padding:0!important;margin:0!important;border:0!important}',
    P + TAB + ' .rtsLI{flex:1 1 0!important;float:none!important;margin:0!important;display:block!important}',
    P + TAB + ' .rtsLI[style*="display: none"]{display:none!important}',
    P + TAB + ' .rtsLink{display:flex!important;align-items:center!important;justify-content:center!important;height:56px!important;margin:0!important;padding:0 8px!important;border:1px solid #46453f!important;border-radius:14px!important;background:#30302e!important;background-image:none!important;color:#f0eee6!important;font:800 16px system-ui,sans-serif!important;box-shadow:none!important}',
    P + TAB + ' .rtsOut,' + P + TAB + ' .rtsIn,' + P + TAB + ' .rtsTxt{display:inline-flex!important;align-items:center!important;gap:8px!important;float:none!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;background-image:none!important;color:inherit!important;font:inherit!important}',
    P + TAB + ' .rtsSelected .rtsLink{background:#d97757!important;border-color:#d97757!important;color:#fff!important}',
    P + '.controls-panel' + N + '{border-left:4px solid #5a82b8!important}',
    P + '.controls-panel input' + '[readonly]'.repeat(10) + ',' + P + '.controls-panel textarea' + '[readonly]'.repeat(10) + '{background:transparent!important;border:0!important;box-shadow:none!important;padding:2px 0!important;min-height:0!important;font:700 16px system-ui,sans-serif!important}',
    P + '.controls-panel textarea{background:transparent!important;border:0!important;box-shadow:none!important}',
    P + TAB + ' .rtsLevel,' + P + TAB + ' .rtsLevel1,' + P + TAB + ' .rtsUL{border:0!important;background:transparent!important;box-shadow:none!important;float:none!important;width:100%!important;display:flex!important}',
    P + TAB + ' .rtsLI{width:auto!important;min-width:0!important}',
    P + TAB + ' .rtsLink{width:100%!important;box-sizing:border-box!important}',
    P + TAB + ' .rtsLink:before,' + P + TAB + ' .rtsLink:after,' + P + TAB + ' .rtsUL:before,' + P + TAB + ' .rtsUL:after,' + P + TAB + ' .rtsLevel:after{display:none!important;content:none!important}',
    P + '[id$="RMPsapscreen"],' + P + '.RadMultiPage,' + P + '.rmpView{border:0!important;background:transparent!important}',
    P + '#tdk-hdr{display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:4px 4px;margin:2px 0}',
    P + '#tdk-hdr::-webkit-scrollbar{display:none}'
  ].join('\n');
  function put() {
    if (document.getElementById('tdk-dark-css') || !document.head) return;
    var st = jobStyle(); st.id = 'tdk-dark-css'; st.textContent = css; document.head.appendChild(st);
  }
  onStyle(put);
  function hdr() {
    var src = document.querySelector('[data-tdk-hdr="1"]'), i, t;
    if (!src) {
      var all = document.querySelectorAll('div,span,td,b,strong,label,p,h1,h2,h3,h4');
      for (i = 0; i < all.length; i++) {
        var e = all[i]; if (e.children.length || e.closest('#tdk-hdr,#tdk-cihaz,#tdk-quick')) continue;
        t = (e.textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length < 250 && t.split(/\s\/\s/).length >= 4 && /\d{9,}/.test(t)) { src = e; break; }
      }
      if (!src) return;
      src.setAttribute('data-tdk-hdr', '1');
    }
    t = (src.textContent || '').replace(/\s+/g, ' ').trim();
    var box = document.getElementById('tdk-hdr');
    // Şerit (banka / bildirim no / iş türü / durum) sayfanın en altında durur (kullanıcı isteği).
    var dest = document.getElementById('sap_incident_screen') || src.parentNode;
    if (box && box.getAttribute('data-raw') === t && box.parentNode === dest) { if (box !== dest.lastElementChild) dest.appendChild(box); if (src.style.display !== 'none') jobHide(src); return; }
    if (box) box.remove();
    box = document.createElement('div'); box.id = 'tdk-hdr'; box.setAttribute('data-raw', t);
    // Tek satır, alta taşmaz; isim dahil bütün etiketler birlikte sağa sola kayar, sabit duran yoktur (kullanıcı isteği, 2026-12-27).
    var kay = document.createElement('div'); kay.className = 'ts-hk'; box.appendChild(kay);
    t.split(/\s\/\s/).forEach(function (x, k) {
      var c = document.createElement('span'); c.textContent = x.trim();
      c.style.cssText = 'flex:none;white-space:nowrap;font:700 11px system-ui,sans-serif;padding:3px 9px;border-radius:999px;border:1px solid ' + (k === 0 ? '#d97757' : '#46453f') + ';background:' + (k === 0 ? '#d97757' : '#30302e') + ';color:' + (k === 0 ? '#fff' : '#f0eee6');
      if (k === 0) { var BKX = { 'İŞB': ['İş Bankası', '#0b5cad'], 'ISB': ['İş Bankası', '#0b5cad'], 'GAR': ['Garanti BBVA', '#00a65a'], 'DEN': ['DenizBank', '#00a3e0'], 'ZKB': ['Ziraat Katılım', '#c8102e'], 'FNS': ['QNB Finansbank', '#7b2d8b'], 'ZRT': ['Ziraat Bankası', '#e30613'], 'YKB': ['Yapı Kredi', '#2b3990'], 'AKB': ['Akbank', '#e31e24'], 'VAKTL': ['Vakıf Katılım', '#25477b'], 'VAK': ['VakıfBank', '#9c6b00'], 'HALK': ['Halkbank', '#d71920'], 'TEB': ['TEB', '#006b63'] }, bk = BKX[x.trim().toLocaleUpperCase('tr').replace(/^(VAKTL|VKT|VAK(?:[Iİ]F)?[ _-]*KAT).*$/,'VAKTL')]; if (bk) { c.textContent = bk[0]; c.style.setProperty('--bk', bk[1]); } }
      kay.appendChild(c);
    });
    dest.appendChild(box); jobHide(src);
  }
  function paint() {
    if(document.documentElement.dataset.tsTheme==='light')return;
    var els = document.body.querySelectorAll('div,table,td,tr,th,form,section,header,nav,ul,li,span,p,center');
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (e.getAttribute('data-tdk-c')) continue; e.setAttribute('data-tdk-c', '1');
      if (e.closest('#tdk-bcmodal,.controls-panel,[id^="tdk-"],.tdk-info-panel,.sweet-alert,.swal2-popup,.modal-content,.rwDialog,[role="alertdialog"],.RadComboBoxDropDown,#ts-map')) continue; // haritanın kendi koyu ve açık rengi var
      var m = getComputedStyle(e).backgroundColor.match(/\d+/g);
      if (m && m.length >= 3 && (m[3] === undefined || +m[3] > 0) && +m[0] > 225 && +m[1] > 225 && +m[2] > 225) e.setAttribute('data-tdk-c', 'beyaz');
    }
  }
  function blank() {
    var ic = document.getElementById('inputCihaz');
    if (ic) { var rr = ic.closest('.controls-panel'); if (rr && !rr.querySelector('#ddlDurumDetay_pwDurumDetay') && rr.style.display !== 'none') jobHide(rr); }
    // Önce hepsine bakılır, sonra gizlenir: araya yazmak her satırda sayfayı yeniden ölçtürüyordu.
    var empty = [];
    [].forEach.call(document.querySelectorAll('.controls-panel'), function (r) {
      if (r.style.display === 'none' || r.offsetParent === null || r.closest('#tdk-client-more-v544') || r.querySelector('#ddlDurumDetay_pwDurumDetay')) return;
      var vis = false, c = r.querySelectorAll('input:not([type=hidden]),textarea,select,img,button,a');
      for (var j = 0; j < c.length; j++) { if (c[j].offsetParent !== null) { vis = true; break; } }
      if (!vis && !(r.innerText || '').trim()) empty.push(r);
    });
    empty.forEach(function (r) { jobHide(r); });
  }
  var hdrTry = 0;
  function tick() {
    put(); paint(); blank();
    [].forEach.call(document.querySelectorAll(TAB + ' .rtsLI'), function (li) { if (/harita/i.test(li.textContent) && li.style.display !== 'none') jobHide(li); });
    var tl = document.getElementById('terminal_ortaklik_link');
    if (tl && tl.parentNode && tl.parentNode.style.display !== 'none') jobHide(tl.parentNode);
    hdr();
    if (hdrTry++ < 40) [].forEach.call(document.querySelectorAll('div,span,p,td,font,b,small,label'), function (e) { if (e.children.length || e.getAttribute('data-tdk-ha') || e.closest('[id^="tdk-"]')) return; e.setAttribute('data-tdk-ha', '1'); if (/^teknoser\s+a\.?\s?ş\.?\s*-/.test((e.textContent || '').trim().toLocaleLowerCase('tr'))) jobHide(e); });
    [].forEach.call(document.querySelectorAll('img'), function (im) {
      if (im.getAttribute('data-tdk-logo')) return;
      var r = im.getBoundingClientRect();
      if (r.top < 130 && r.width > 100) { im.setAttribute('data-tdk-logo', '1'); im.style.cssText += ';background:#fff;padding:4px 8px;border-radius:10px'; }
    });
  }
  onLayout(tick);
})();

/* Bölüm 13 */
(function () {
  'use strict';
  if (session) return;  // Liste paneli sayfayı kaplar; yerel başlık ve tabloya dokunma.

  if (window.top !== window) return;
  if (/\/popup\//i.test(location.pathname)) return;
  var X = ':not(#tdk-box):not(#tdk-box *):not([id^="tdk-"]):not([id^="tdk-"] *)';
  var css = [
    'html.tdk-pm,html.tdk-pm body{background:#262624!important}',
    'html.tdk-pm body :not(img):not(input):not(select):not(option):not(button):not(svg):not(svg *):not(script):not(style)' + X + '{background-color:#262624!important;color:#f0eee6!important;border-color:#46453f!important}',
    'html.tdk-pm body select' + X + ',html.tdk-pm body input:not([type=image]):not([type=checkbox]):not([type=radio]):not([type=hidden])' + X + '{background:#30302e!important;color:#f0eee6!important;border:1px solid #46453f!important;border-radius:8px!important}'
  ].join('\n');
  var SEL = 'img[src*="refresh" i],img[src*="yenile" i],img[src*="reload" i],input[type=image][src*="refresh" i],input[type=image][src*="yenile" i],[title*="Yenile" i],[alt*="Yenile" i],[id*="refresh" i],[id*="yenile" i]';
  function rf() {
    var els = document.querySelectorAll(SEL);
    [].forEach.call(els, function (e) {
      if (e.closest('#tdk-box') || e.closest('#tdk-topnav')) return;
      var hide = e;
      var par = e.parentElement, depth = 0;
      while (par && par !== document.body && depth < 3) {
        if (par.closest('#tdk-box') || par.closest('#tdk-topnav')) break;
        if (par.children.length <= 2 && par.getBoundingClientRect().width < 120) hide = par;
        par = par.parentElement;
        depth++;
      }
      if (session) { session.cover(hide); return; }
      hide.setAttribute('data-tdk-off-hidden', '1');
      jobHide(hide,'important');
    });
  }
  function hideMainLogo() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      if (im.closest('#tdk-box') || im.closest('#tdk-topnav') || im.closest('#tdk-quick')) continue;
      var r = im.getBoundingClientRect();
      if (r.top < 150 && r.width > 80 && r.height > 20) {
        var isLogo = im.src.indexOf('teknoser') >= 0 || im.src.indexOf('logo') >= 0 || im.src.indexOf('TEKN') >= 0 ||
                     im.alt.indexOf('TEKN') >= 0 || im.alt.indexOf('tekn') >= 0 || im.alt.indexOf('SAP') >= 0;
        if (isLogo) {
          if (session) session.cover(im); else { im.setAttribute('data-tdk-off-hidden', '1');
          jobHide(im,'important'); }
          var par = im.parentElement, depth = 0;
          while (par && par !== document.body && depth < 2) {
            if (!par.closest('#tdk-box') && !par.closest('#tdk-topnav') && !par.closest('#tdk-quick')) {
              if (session) { session.cover(par); } else { par.setAttribute('data-tdk-off-hidden', '1');
              jobHide(par,'important');
              par.style.setProperty('height', '0', 'important');
              par.style.setProperty('min-height', '0', 'important');
              par.style.setProperty('padding', '0', 'important');
              par.style.setProperty('margin', '0', 'important');
              par.style.setProperty('overflow', 'hidden', 'important'); }
            }
            par = par.parentElement;
            depth++;
          }
        }
      }
    }
    var btns = document.querySelectorAll('button,a,div,span');
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      if (b.closest('#tdk-box') || b.closest('#tdk-topnav') || b.closest('#tdk-quick')) continue;
      var br = b.getBoundingClientRect();
      if (br.top < 120 && br.width > 25 && br.width < 80 && br.height > 25 && br.height < 80 && br.right > window.innerWidth - 130) {
        var bg = getComputedStyle(b).backgroundColor;
        var isRed = /rgb\(1[89]\d|rgb\(2[0-4]\d|rgb\(2[55]0,\s*(5[0-9]|6\d|7\d|8\d|9\d|1[01]\d|12[0-7])/.test(bg) || /rgb\(2[0-5]\d,\s*([5-9]\d|1[01]\d|12[0-7])/.test(bg);
        var hasHamburger = b.innerHTML.indexOf('M4 7h18') >= 0 || b.innerHTML.indexOf('M3 6h18') >= 0 || b.innerHTML.indexOf('M4 6h16') >= 0;
        if (isRed || hasHamburger) {
          if (session) { session.cover(b); continue; }
          b.setAttribute('data-tdk-off-hidden', '1');
          jobHide(b,'important');
        }
      }
    }
  }
  function tick() {
    if (!document.getElementById('tdk-pm-css') && document.head) { var st = jobStyle(); st.id = 'tdk-pm-css'; st.textContent = css; document.head.appendChild(owned(st)); }
    var pm = !!document.getElementById('tdk-box');
    if (document.documentElement.classList.contains('tdk-pm') !== pm) document.documentElement.classList.toggle('tdk-pm', pm);
    if (pm) {
      rf();
      hideMainLogo();
    } else {
      if (!session) restoreHidden();
    }
  }
  function restoreHidden() {
    var hidden = document.querySelectorAll('[data-tdk-off-hidden]');
    for (var i = 0; i < hidden.length; i++) {
      var el = hidden[i];
      el.removeAttribute('data-tdk-off-hidden');
      el.style.removeProperty('display');
      el.style.removeProperty('height');
      el.style.removeProperty('min-height');
      el.style.removeProperty('padding');
      el.style.removeProperty('margin');
      el.style.removeProperty('overflow');
    }
  }
  onLayout(tick);
})();

/* Bölüm 14 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos/i.test(location.pathname)) return;
  var GM = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent("<svg viewBox=\"0 0 32 32\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M2 11.9556C2 8.47078 2 6.7284 2.67818 5.39739C3.27473 4.22661 4.22661 3.27473 5.39739 2.67818C6.7284 2 8.47078 2 11.9556 2H20.0444C23.5292 2 25.2716 2 26.6026 2.67818C27.7734 3.27473 28.7253 4.22661 29.3218 5.39739C30 6.7284 30 8.47078 30 11.9556V20.0444C30 23.5292 30 25.2716 29.3218 26.6026C28.7253 27.7734 27.7734 28.7253 26.6026 29.3218C25.2716 30 23.5292 30 20.0444 30H11.9556C8.47078 30 6.7284 30 5.39739 29.3218C4.22661 28.7253 3.27473 27.7734 2.67818 26.6026C2 25.2716 2 23.5292 2 20.0444V11.9556Z\" fill=\"white\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M24 12.8116L23.9999 12.8541C23.9998 12.872 23.9996 12.8899 23.9994 12.9078C23.9998 12.9287 24 12.9498 24 12.971C24 16.3073 21.4007 19.2604 19.6614 21.2367C19.1567 21.8101 18.7244 22.3013 18.449 22.6957C17.4694 24.0986 16.9524 25.6184 16.8163 26.2029C16.8163 26.6431 16.4509 27 16 27C15.5491 27 15.1837 26.6431 15.1837 26.2029C15.0476 25.6184 14.5306 24.0986 13.551 22.6957C13.2756 22.3013 12.8433 21.8101 12.3386 21.2367C10.5993 19.2604 8 16.3073 8 12.971C8 12.9498 8.0002 12.9287 8.0006 12.9078C8.0002 12.8758 8 12.8437 8 12.8116C8 8.49736 11.5817 5 16 5C20.4183 5 24 8.49736 24 12.8116ZM16 15.6812C17.7132 15.6812 19.102 14.325 19.102 12.6522C19.102 10.9793 17.7132 9.62319 16 9.62319C14.2868 9.62319 12.898 10.9793 12.898 12.6522C12.898 14.325 14.2868 15.6812 16 15.6812Z\" fill=\"#34A851\"/><path d=\"M23.1054 9.21856C22.1258 7.37546 20.4161 5.96177 18.3504 5.34277L13.7559 10.5615C14.3208 9.98352 15.1174 9.62346 16.0002 9.62346C17.7134 9.62346 19.1022 10.9796 19.1022 12.6524C19.1022 13.3349 18.8711 13.9646 18.4811 14.4711L23.1054 9.21856Z\" fill=\"#4285F5\"/><path d=\"M12.4311 21.3425C12.4004 21.3076 12.3695 21.2725 12.3383 21.2371C11.1918 19.9344 9.67162 18.2073 8.76855 16.2257L13.5439 10.8018C13.1387 11.3136 12.8976 11.9556 12.8976 12.6526C12.8976 14.3254 14.2865 15.6816 15.9997 15.6816C16.8675 15.6816 17.6521 15.3336 18.2151 14.7727L12.4311 21.3425Z\" fill=\"#F9BB0E\"/><path d=\"M9.89288 7.76562C8.71207 9.12685 8 10.8881 8 12.8117C8 12.8438 8.0002 12.8759 8.0006 12.9079C8.0002 12.9288 8 12.9499 8 12.9711C8 14.1082 8.30196 15.2009 8.76889 16.2254L13.5362 10.8106L9.89288 7.76562Z\" fill=\"#E74335\"/><path d=\"M18.3499 5.34254C17.6068 5.11988 16.8176 5 15.9997 5C13.5514 5 11.36 6.07387 9.89258 7.76553L13.5359 10.8105L13.5438 10.8015C13.6101 10.7178 13.6807 10.6375 13.7554 10.5611L18.3499 5.34254Z\" fill=\"#1A73E6\"/></svg>");
  var YX = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 960"><polygon points="0,390 960,0 510,450" fill="#FDDA55"/><polygon points="960,0 570,960 510,450" fill="#FFCC00"/><polygon points="0,390 510,450 570,960 390,570" fill="#EDA703"/></svg>');
  var TAB = '[id$="RadTabPos"][id$="RadTabPos"]', P = 'html body ';
  var W4 = '.controls-panel.controls-panel.controls-panel.controls-panel';
  var css = [
    /* --- açık gri üst şerit + Chrome sekmeleri --- */
    P + '#tdk-hdr{display:flex!important;flex-wrap:wrap!important;gap:6px!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none!important;-webkit-overflow-scrolling:touch!important;margin:6px 4px 0!important;padding:8px 12px 6px!important;background:#30332e!important;border-radius:16px 16px 0 0!important}',
    P + '#tdk-hdr span{flex:none!important;white-space:normal!important;font:700 13px system-ui,sans-serif!important;padding:5px 12px!important;border-radius:999px!important;border:1px solid #50564f!important;background:#373d37!important;color:#e5eee6!important}',
    P + '#tdk-hdr span:first-child{background:var(--bk,#d97757)!important;border-color:var(--bk,#d97757)!important;color:#fff!important;text-transform:uppercase!important;letter-spacing:.04em!important}',
    P + TAB + '{margin:0 4px!important;padding:0 8px!important;background:#30332e!important;border-radius:0 0 14px 14px!important;border-bottom:0!important;overflow:visible!important}',
    P + TAB + ' .rtsUL{align-items:flex-end!important;gap:10px!important;padding:4px 0 0!important;overflow:visible!important}',
    P + TAB + ' .rtsLI{position:relative!important;overflow:visible!important}',
    P + TAB + ' .rtsLink{height:46px!important;border:1px solid #50564f!important;border-bottom:0!important;border-radius:14px 14px 0 0!important;background:#373d37!important;color:#e5eee6!important;box-shadow:none!important;font:800 16px system-ui,sans-serif!important;position:relative!important}',
    P + TAB + ' .rtsLink.rtsSelected,' + P + TAB + ' .rtsSelected .rtsLink{height:46px!important;border-color:#98dbb7!important;background:#98dbb7!important;color:#153629!important;box-shadow:none!important}',
    /* --- üstte ADRES + TELEFON kartı (sekmeye bitişik) --- */
    P + '#tdk-top{margin:8px 4px!important;padding:12px 14px 14px!important;background:#30302e!important;border:1px solid #46453f!important;border-radius:16px!important;color:#f0eee6!important;box-sizing:border-box!important}',
    P + '#tdk-top .tdk-l{display:flex;align-items:center;gap:8px;font:800 12px system-ui,sans-serif;letter-spacing:.07em;color:#a6a49b;margin:0 0 6px}',
    P + '#tdk-top .tdk-ad{font:700 17px/1.35 system-ui,sans-serif;padding:9px 12px;border-left:4px solid #6ea8ff;background:rgba(127,127,127,.14);border-radius:8px;white-space:pre-wrap;word-break:break-word;color:#f0eee6}',
    P + '#tdk-top .tdk-mb{display:flex;gap:8px;margin:8px 0 0}',
    P + '#tdk-top .tdk-mb a{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:7px;height:46px;border-radius:12px;font:700 14px system-ui,sans-serif;text-decoration:none;box-sizing:border-box}',
    P + '#tdk-top .tdk-mb a img{width:20px;height:20px}',
    P + '#tdk-top .tdk-yx{background:#3a3322;color:#f0dfb0;border:1px solid #5a4e30}',
    P + '#tdk-top .tdk-gg{background:#1a2f52;color:#cfe0ff;border:1px solid #2f4f86}',
    P + '#tdk-top .tdk-tl{margin-top:14px}',
    P + '#tdk-top .tdk-ca{display:flex;flex-wrap:wrap;gap:10px}',
    P + '#tdk-top .tdk-ca a{flex:1 1 100%;white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:8px;height:50px;border-radius:12px;background:#16794c;color:#fff;font:800 16px system-ui,sans-serif;text-decoration:none;box-shadow:0 3px 0 rgba(0,0,0,.28)}',
    P + '#tdk-top .tdk-raw{margin-top:6px;font:600 13px system-ui,sans-serif;color:#a6a49b;word-break:break-word}',
    /* --- form: tek kart, kısa alanlar yan yana --- */
    P + '.tdk-wrap{display:flex!important;flex-wrap:wrap!important;column-gap:18px!important;align-items:flex-start!important;margin:8px 4px!important;padding:6px 14px 8px!important;background:#30302e!important;border:1px solid #46453f!important;border-radius:16px!important;box-sizing:border-box!important}',
    P + '.tdk-wrap>:not(.controls-panel){flex:0 0 100%!important;width:100%!important;box-sizing:border-box!important}',
    P + '.tdk-wrap>' + W4 + '{background:transparent!important;border:0!important;border-bottom:1px solid #3d3c37!important;border-radius:0!important;box-shadow:none!important;margin:0!important;padding:9px 0 8px!important;flex:1 1 100%!important;min-width:0!important}',
    P + '.tdk-wrap>' + W4 + '[data-tdk-w="h"]{flex:1 1 calc(50% - 9px)!important;min-width:calc(50% - 9px)!important}',
    P + '.tdk-wrap>' + W4 + '[data-tdk-w="h"] .RadPicker,' + P + '.tdk-wrap>' + W4 + '[data-tdk-w="h"] .RadInput{width:100%!important}',
    P + '.tdk-wrap>' + W4 + '>*:first-child{font:800 11px system-ui,sans-serif!important;letter-spacing:.07em!important;text-transform:uppercase!important;color:#a6a49b!important}',
    P + W4 + '.tdk-gone{display:none!important}',
    P + '.tdk-wrap>' + W4 + ' input:not([readonly]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=image]):not([type=hidden]),' + P + '.tdk-wrap>' + W4 + ' textarea:not([readonly]){background-color:#1f1f1e!important;color:#f0eee6!important;-webkit-text-fill-color:#f0eee6!important;border:1px solid #46453f!important;border-radius:10px!important}',
    P + '.tdk-wrap>' + W4 + ' input[readonly],' + P + '.tdk-wrap>' + W4 + ' textarea[readonly]{color:#f0eee6!important;-webkit-text-fill-color:#f0eee6!important}',
    /* --- büyük AÇIKLAMA --- */
    P + '.tdk-wrap>' + W4 + '.tdk-desc>*:first-child{font:800 14px system-ui,sans-serif!important;color:#ff6b5e!important;letter-spacing:.05em!important}',
    P + '.tdk-df.tdk-df.tdk-df.tdk-df.tdk-df.tdk-df{display:block!important;width:100%!important;min-height:96px!important;margin:6px 0 2px!important;padding:10px 12px!important;border:0!important;border-left:4px solid #6ea8ff!important;border-radius:8px!important;background:rgba(127,127,127,.14)!important;color:#f0eee6!important;-webkit-text-fill-color:#f0eee6!important;font:700 17px/1.4 system-ui,sans-serif!important;white-space:pre-wrap!important;word-break:break-word!important;box-shadow:none!important;box-sizing:border-box!important;resize:none!important;overflow:hidden!important}'
  ].join('\n');
  function fold(x) { return tsFoldLabel(x); }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lab(r) { return fold((r.firstElementChild || {}).textContent || ''); }
  function field(r) { return r.querySelector('textarea,input:not([type=hidden]):not([type=image]):not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio])'); }
  function valOf(r) {
    var f = field(r), v = f ? String(f.value || f.textContent || '').trim() : '';
    if (v) return v;
    var t = '';
    [].slice.call(r.children, 1).forEach(function (k) { if (k.id !== 'tdk-call') t += ' ' + String(k.value || k.textContent || ''); });
    return t.replace(/\s+/g, ' ').trim();
  }
  function rowBy(re) {
    var rs = document.querySelectorAll('.controls-panel');
    for (var i = 0; i < rs.length; i++) if (re.test(lab(rs[i]))) return rs[i];
    return null;
  }
  var SLACSS = "#tdk-sla{--fg:#f0eee6;--mut:#a6a49b;--line:#46453f;--blue:#d97757;--gl-hi:transparent;--c-ok:#7cc29a;--c-soon:#e0b46c;--c-over:#e58a80;--c-fut:#8fb0dc;color:#f0eee6;font-family:system-ui,sans-serif;margin:8px 0;flex:0 0 100%;width:100%;box-sizing:border-box}\n#tdk-sla .sla{display:flex;align-items:center;gap:8px;border:2px solid var(--line);border-radius:10px;padding:5px 8px;margin:0 0 6px;background:rgba(127,127,127,.08)}\n#tdk-sla .sla .slag{flex:1 1 auto;min-width:0}\n#tdk-sla .sla .slar{flex:none;max-width:38%;text-align:center;font-size:12px;line-height:1.2;font-weight:800;border-radius:10px;padding:4px 8px;color:#fff;background:var(--blue)}\n#tdk-sla .sla .slag{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center}\n#tdk-sla .sla .slag.one{grid-template-columns:1fr}\n#tdk-sla .sla .slag small{display:inline;font-size:10px;font-weight:700;color:var(--mut);margin-right:4px}\n#tdk-sla .sla .slag b{display:inline;font-size:22px;line-height:1.1;font-weight:800;font-variant-numeric:tabular-nums}\n#tdk-sla .sla .slag i{display:block;font-style:normal;font-size:12px;font-weight:600;color:var(--fg);opacity:.75}\n#tdk-sla .sla .slag .arr{font-size:16px;color:var(--mut)}\n#tdk-sla .sla .slag div:last-child{text-align:right}\n#tdk-sla .sla .slag.one div:last-child{text-align:left}\n#tdk-sla .sla.ok{border-color:#16794c;background:rgba(22,121,76,.12)}\n#tdk-sla .sla.ok .slar{background:#16794c}\n#tdk-sla .sla.soon{border-color:#f59e0b;background:rgba(245,158,11,.16)}\n#tdk-sla .sla.soon .slar{background:#f59e0b;color:#1b1f24}\n#tdk-sla .sla.over{border-color:#d92d20;background:rgba(217,45,32,.14)}\n#tdk-sla .sla.over .slar{background:#d92d20}\n#tdk-sla .sla.fut{border-color:#0b57d0;background:rgba(11,87,208,.10)}\n#tdk-sla .sla.fut .slar{background:#0b57d0}\n#tdk-sla .sla{border-radius:16px;box-shadow:inset 0 1px 0 var(--gl-hi)}\n#tdk-sla .sla .slar{box-shadow:inset 0 1px 0 rgba(255,255,255,.5)}\n#tdk-sla .sla .slag{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:4px;text-align:left}\n#tdk-sla .sla .slar{max-width:26%;font-size:11px}\n#tdk-sla .sla .slr{display:flex;flex-wrap:nowrap;align-items:center;justify-content:flex-start;gap:4px;text-align:left;white-space:nowrap}\n#tdk-sla .sla .lb{flex:none;min-width:60px;text-align:center;font-size:10px;font-weight:800;letter-spacing:.3px;color:#fff;border-radius:8px;padding:3px 6px}\n#tdk-sla .sla .lb.s{background:#16a34a}\n#tdk-sla .sla .lb.e{background:#dc2626}\n#tdk-sla .sla .slr b.dt{font-size:13px;font-weight:800;font-variant-numeric:tabular-nums}\n#tdk-sla .sla .slr b.tm{font-size:15px;font-weight:800;font-variant-numeric:tabular-nums}\n#tdk-sla .sla .slr b.tm.s{color:#16a34a}\n#tdk-sla .sla .slr b.tm.e{color:#dc2626}\n#tdk-sla .sla .slr b.mt{opacity:.45}\n#tdk-sla .sla .slr b.tm.s{color:#4ade80}\n#tdk-sla .sla .slr b.tm.e{color:#f87171}\n#tdk-sla .sla .slr b.tm.s{color:#4ade80}\n#tdk-sla .sla .slr b.tm.e{color:#f87171}\n#tdk-sla .sla,#tdk-sla .sla.ok,#tdk-sla .sla.soon,#tdk-sla .sla.over,#tdk-sla .sla.fut{--sc:#16794c;--sb:rgba(22,121,76,.13);display:flex;align-items:stretch;gap:10px;padding:6px 6px 6px 10px;margin:0 0 6px;border:0;border-left:4px solid var(--sc);border-radius:12px;background:rgba(127,127,127,.07);box-shadow:none}\n#tdk-sla .sla.soon{--sc:#b45309;--sb:rgba(217,119,6,.15)}\n#tdk-sla .sla.over{--sc:#c62828;--sb:rgba(220,38,38,.13)}\n#tdk-sla .sla.fut{--sc:#1d4ed8;--sb:rgba(37,99,235,.12)}\n#tdk-sla .sla.ok{--sc:#4ade80}\n#tdk-sla .sla.soon{--sc:#fbbf24}\n#tdk-sla .sla.over{--sc:#f87171}\n#tdk-sla .sla.fut{--sc:#60a5fa}\n#tdk-sla .sla.ok{--sc:#4ade80}\n#tdk-sla .sla.soon{--sc:#fbbf24}\n#tdk-sla .sla.over{--sc:#f87171}\n#tdk-sla .sla.fut{--sc:#60a5fa}\n#tdk-sla .sla .slag{flex:1 1 auto;min-width:0;display:grid;grid-template-columns:auto auto 1fr;column-gap:6px;row-gap:4px;align-items:center;justify-content:start;text-align:left}\n#tdk-sla .sla .slr{display:contents}\n#tdk-sla .sla .lb,#tdk-sla .sla .lb.s,#tdk-sla .sla .lb.e{width:auto;min-width:0;padding:0;background:none;color:var(--mut);font-size:9px;font-weight:800;letter-spacing:.4px;text-align:left;border-radius:0;box-shadow:none}\n#tdk-sla .sla .slr b.dt{font-size:13px;font-weight:600;opacity:.85;white-space:nowrap}\n#tdk-sla .sla .slr b.tm{font-size:16px;font-weight:800;justify-self:start;white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--fg)!important}\n#tdk-sla .sla .slr b.tm.e{color:var(--sc)!important}\n#tdk-sla .sla .slar,#tdk-sla .sla.ok .slar,#tdk-sla .sla.soon .slar,#tdk-sla .sla.over .slar,#tdk-sla .sla.fut .slar{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:96px;max-width:none;margin:0;padding:4px 10px;border-radius:10px;background:var(--sb);color:var(--sc);box-shadow:none;text-align:center;line-height:1.1}\n#tdk-sla .sla .slar small{display:block;font-size:9px;font-weight:800;letter-spacing:.6px;opacity:.9}\n#tdk-sla .sla .slar b{display:block;font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;font-feature-settings:'tnum';white-space:nowrap}\n#tdk-sla .sla.ok{--sc:var(--c-ok);--sb:rgba(127,127,127,.12)}#tdk-sla .sla.soon{--sc:var(--c-soon);--sb:rgba(127,127,127,.12)}#tdk-sla .sla.over{--sc:var(--c-over);--sb:rgba(127,127,127,.12)}#tdk-sla .sla.fut{--sc:var(--c-fut);--sb:rgba(127,127,127,.12)}\n#tdk-sla .sla .slr b.dt{color:var(--sc);opacity:.95}";
  function fmtDur(ms){var m=Math.round(Math.abs(ms)/60000),d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;return d?d+' gün '+h+' sa':h?h+' sa '+mi+' dk':mi+' dk'}
function fmtHMS(ms){var s=Math.floor(Math.abs(ms)/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),c=s%60;return (d?d+'g ':'')+h+':'+(m<10?'0':'')+m+':'+(c<10?'0':'')+c}
function slaSt(o,now){
  var s=o.ss||0,e=o.se||0;
  if(e){
    var endT=o.he?e:e+86399000;
    if(now>endT)return {c:'over',l:'SÜRE AŞILDI',v:'+'+fmtHMS(now-endT),t:'SLA AŞILDI · '+fmtDur(now-endT)+' önce'};
    if(s&&now<s)return {c:'fut',l:'BAŞLAMASINA',v:fmtHMS(s-now),t:fmtDur(s-now)+' sonra başlar'};
    var left=endT-now;
    return {c:left<7200000?'soon':'ok',l:'KALAN',v:fmtHMS(left),t:'Kalan '+fmtDur(left)};
  }
  if(s)return now<s?{c:'fut',l:'BAŞLAMASINA',v:fmtHMS(s-now),t:fmtDur(s-now)+' sonra başlar'}:{c:'ok',l:'GEÇEN SÜRE',v:fmtHMS(now-s),t:'Başladı · '+fmtDur(now-s)+' önce'};
  return null;
}
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtD(t) { var d = new Date(t); return p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + '.' + d.getFullYear(); }
  var slaTam = { no: '', t: 0, o: null }; // tam kayıt büyüktür, her çizimde yeniden okunmaz
  function slaInfo() {
    var bn=document.querySelector('#pwDurumDetay #inputBildirimNo')?.value?.trim()||'';
    if(!bn)new URLSearchParams(location.search).forEach(function(v,k){
      if(k.toLowerCase()==='bildirimno')bn=v;
    });
    var i = null; try { i = (JSON.parse(localStorage.getItem('tdk_ids') || '{}'))[bn]; } catch (e) {}
    if (i && (i.se || i.ss)) return i;
    // tdk_ids yalnız üye ya da terminal numarası olan işleri tutar; ötekiler listenin tam kaydında durur.
    var no = bn.replace(/^0+/, '');
    if (no && (slaTam.no !== no || Date.now() - slaTam.t > 1e4)) {
      slaTam = { no: no, t: Date.now(), o: null };
      try { var L = JSON.parse(localStorage.getItem('isemri_v1') || '{}') || {}; for (var a in L) if (L[a] && (L[a].se || L[a].ss) && String(L[a].no || '').trim().replace(/^0+/, '') === no) { slaTam.o = L[a]; break; } } catch (e) {}
    }
    if (no && slaTam.o) return slaTam.o;
    // Liste kaydı yoksa: sayfadaki SLA başlangıç/bitiş alanlarından oku (gg.aa.yyyy ss:dd[:ss]).
    var o = { ss: 0, se: 0, hs: 0, he: 0 };
    [].forEach.call(document.querySelectorAll('#pwDurumDetay .controls-panel'), function (r) {
      var l = lab(r); if (!/(^|\s)sla(\s|$)/.test(l)) return;
      var f = field(r), v = String((f && f.value) || r.textContent || '');
      var m = v.match(/(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/); if (!m) return;
      var t = new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)).getTime();
      if (/bitis|son|end/.test(l)) { o.se = t; o.he = m[4] ? 1 : 0; } else if (/basla|start/.test(l)) { o.ss = t; o.hs = m[4] ? 1 : 0; }
    });
    return o.se || o.ss ? o : null;
  }
  function slaHtml(o) {
    var st = slaSt(o, Date.now());
    function row(cls, lbl, t, ht) {
      if (!t) return '<div class="slr"><span class="lb ' + cls + '">' + lbl + '</span><b class="dt mt">—</b></div>';
      var d = new Date(t);
      return '<div class="slr"><span class="lb ' + cls + '">' + lbl + '</span><b class="dt">' + fmtD(t) + '</b><b class="tm ' + cls + '">' + (ht ? p2(d.getHours()) + ':' + p2(d.getMinutes()) : '--:--') + '</b></div>';
    }
    return '<div class="sla ' + st.c + '"><div class="slag">' + row('s', 'BAŞLANGIÇ', o.ss, o.hs) + row('e', 'BİTİŞ', o.se, o.he) + '</div><span class="slar"><small>' + esc(st.l) + '</small><b>' + esc(st.v) + '</b></span></div>';
  }
  function slaTickD() {
    var b = document.getElementById('tdk-sla'); if (!b || !b._o || !b.firstChild) return;
    var st = slaSt(b._o, Date.now()); if (!st) return;
    var s = b.querySelector('.sla'), cn = 'sla ' + st.c; if (!s) return; if (s.className !== cn) s.className = cn;
    var bb = s.querySelector('.slar b'), sm = s.querySelector('.slar small');
    if (bb && bb.textContent !== st.v) bb.textContent = st.v;
    if (sm && sm.textContent !== st.l) sm.textContent = st.l;
  }
  var GRP = [/isyeri adi|is yeri adi/, /^yetkili/, /^bildirim n/, /^degisim/];
  function group() {
    var d = document.querySelector('.controls-panel.tdk-desc'); if (!d || !d.parentNode) return;
    var rs = document.querySelectorAll('.controls-panel'), rows = [];
    GRP.forEach(function (re) {
      for (var i = 0; i < rs.length; i++) if (rs[i] !== d && re.test(lab(rs[i])) && rows.indexOf(rs[i]) < 0) { rows.push(rs[i]); break; }
    });
    if (!rows.length) return;
    var need = false, e = d.previousElementSibling, i;
    if (e && e.id === 'tdk-cihaz') e = e.previousElementSibling;
    for (i = rows.length - 1; i >= 0; i--) { if (e !== rows[i]) { need = true; break; } e = e && e.previousElementSibling; }
    if (need) {
      var olds = rows.map(function (r) { return r.parentNode; });
      rows.forEach(function (r) { d.parentNode.insertBefore(r, d); });
      olds.forEach(function (w) {
        if (!w || w === d.parentNode || !w.classList.contains('tdk-wrap')) return;
        if ([].every.call(w.children, function (c) { return c.style.display === 'none' || c.classList.contains('tdk-gone') || c.offsetHeight === 0; })) jobHide(w);
      });
    }
    rows.forEach(function (r) { if (!r.hasAttribute('data-tdk-g')) r.setAttribute('data-tdk-g', '1'); });
  }
  function slaPut() {
    var o = slaInfo(); if (!o) return;
    var d = document.getElementById('tdk-description') || document.querySelector('#pwDurumDetay .controls-panel.tdk-desc'); if (!d || !d.parentNode) return;
    // Sitenin kendi SLA satırları ON/OFF dönüşünde yeniden görünebilir; her turda gizli tutulur.
    [].forEach.call(document.querySelectorAll('.controls-panel'), function (r) { if (r.style.display !== 'none' && /(^|\s)sla(\s|$)/.test(lab(r))) jobHide(r); });
    var box = document.getElementById('tdk-sla');
    if (!box) {
      box = document.createElement('div'); box.id = 'tdk-sla';
      box._o = { ss: +o.ss || 0, se: +o.se || 0, hs: o.hs ? 1 : 0, he: o.he ? 1 : 0 };
      box.innerHTML = slaHtml(box._o);
    }
    if (d.id === 'tdk-description') {
      // Telefonlar ve "İş emri bilgileri" açıklamanın hemen altındadır; kutu onların ardında durur (yoksa her turda yer değiştirirlerdi).
      while (d.nextElementSibling && /^(tdk-phones-out|tdk-info-more-v560)$/.test(d.nextElementSibling.id)) d = d.nextElementSibling;
      if (d.nextElementSibling !== box) d.after(box);
      return;
    }
    var first = d, k = d.previousElementSibling;
    if (k && k.id === 'tdk-cihaz') k = k.previousElementSibling;
    while (k && k.getAttribute && k.getAttribute('data-tdk-g')) { first = k; k = k.previousElementSibling; }
    if (box.nextElementSibling !== first) first.parentNode.insertBefore(box, first);
  }
  // Randevu ekranında SLA kartı (kullanıcı seçimi A, 2027-01-01): iş listesindeki açık kartın SLA kutusunun aynısı, "Randevu Gir" düğmesinin hemen altında.
  // Yazı, renk ve eşikler 01 kSla, kKutu ve earlyEnd ile aynıdır; biri değişince öbürü de değişir (randevu-sla.test.cjs karşılaştırır).
  var SGN = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' });
  function rndSla(o, now) {
    if (!o.se && !o.ss) return { c: 'yok', say: 0, b: 'SLA yok', h: '<b class="ts-bos">SLA yok</b>' };
    var hm = function (d) { return p2(d.getHours()) + ':' + p2(d.getMinutes()); }, x = { c: 'yok', say: 0, b: 'SLA yok', l: '' }, son = o.he ? o.se : o.se + 86399000;
    if (o.se) {
      var k = son - now, d = new Date(o.se), gece = function (t) { return new Date(t).setHours(0, 0, 0, 0); }, bug = gece(o.se) === gece(now), erken = o.he && d.getHours() < 11 && Math.round((gece(o.se) - gece(now)) / 864e5) <= 1 ? 'tur' : 'iyi', g = bug ? 'Bugün' : SGN.format(d), s = o.he ? hm(d) : '';
      if (k <= 0) x = { c: 'kir', say: 0, b: 'SLA doldu', l: '' };
      else if (k <= 108e5) { var t = Math.ceil(k / 1000), h = Math.floor(t / 3600); x = { c: k <= 6e5 ? 'kir' : k <= 36e5 ? 'tur' : k <= 72e5 ? 'sar' : erken, say: 1, b: (h ? h + ':' : '') + p2(Math.floor(t / 60) % 60) + ':' + p2(t % 60), l: 'Kalan' }; }
      else x = { c: erken, say: 0, b: bug ? s || 'Bugün' : g, l: 'SLA bitişi' };
    }
    var z = function (v, saat) { var d = new Date(v); return SGN.format(d) + (saat ? ' ' + hm(d) : ''); };
    x.h = '<div><span><small>' + x.l + '</small><b>' + x.b + '</b></span><span class="ts-tz">' + (o.ss ? 'Başlangıç <b>' + z(o.ss, o.hs) + '</b>' : '') + (o.se ? '<br>Bitiş <b>' + z(o.se, o.he) + '</b>' : '') + '</span></div>' +
      (o.se && o.ss && son > o.ss ? '<i><i style="width:' + Math.max(2, Math.min(100, (now - o.ss) / (son - o.ss) * 100)).toFixed(0) + '%"></i></i>' : '');
    return x;
  }
  function rndCiz() {
    var k = document.getElementById('ts-rnd-sla'); if (!k || !k._o) return;
    var x = rndSla(k._o, Date.now()), b = k.querySelector('b');
    // Geri sayarken yalnız sayı değişir; kutunun tamamı renk ya da çubuk değişince yenilenir.
    var iz = x.c + x.h.replace('<b>' + x.b + '</b>', x.say ? '' : x.b);
    if (k._iz !== iz) { k._iz = iz; k.className = 'ts-sk ts-' + x.c; k.toggleAttribute('data-say', !!x.say); k.innerHTML = x.h; }
    else if (b && b.firstChild && b.firstChild.data !== x.b) b.firstChild.data = x.b;
  }
  function rndPut() {
    var yer = document.getElementById('tk-final-action'), k = document.getElementById('ts-rnd-sla');
    var o = yer && yer.isConnected && document.documentElement.hasAttribute('data-tdk-appointment') && tsRandevu() ? slaInfo() : null;
    if (!o) { if (k) k.remove(); return; }
    if (!k) { k = document.createElement('div'); k.id = 'ts-rnd-sla'; k.setAttribute('role', 'group'); k.setAttribute('aria-label', 'SLA süresi'); }
    k._o = { ss: +o.ss || 0, se: +o.se || 0, hs: o.hs ? 1 : 0, he: o.he ? 1 : 0 };
    if (yer.nextElementSibling !== k) yer.after(k);
    rndCiz();
  }
  function topAnchor() {
    var dd = document.getElementById('ddlDurumDetay_pwDurumDetay'); if (!dd) return null;
    var pv = dd.closest('#pwDurumDetay,.RadPageView,.rmpView'), ws = pv ? [].filter.call(pv.querySelectorAll('.tdk-wrap'), function (w) { return !w.classList.contains('tdk-rnd'); }) : [];
    var dsc = pv && (pv.querySelector('.controls-panel.tdk-desc')||pv.querySelector('#tdk-sla')||pv.querySelector('#tdk-description')); if (dsc && dsc.parentNode) return dsc;
    if (ws.length) return ws[ws.length - 1];
    var row = dd.closest('.controls-panel'); return row && row.parentNode && row.parentNode.classList.contains('tdk-wrap') ? row.parentNode : null;
  }
  function put() {
    if (document.getElementById('tdk-v514-css') || !document.head) return;
    var st = jobStyle(); st.id = 'tdk-v514-css'; st.textContent = css + SLACSS; document.head.appendChild(st);
  }
  function phones(t) {
    var nums = [], seen = {};
    (String(t).match(/\+?\d[\d\s().-]{8,}\d/g) || []).forEach(function (r) {
      var d = r.replace(/\D/g, '').replace(/^0+/, ''); if (/^90\d{10}$/.test(d)) d = d.slice(2);
      // Yan yana yazılmış numaralar tek parça gelir; içinden ayrı ayrı alınır.
      (/^[2-5]\d{9}$/.test(d) ? [d] : r.length > 18 ? (r.match(/[2-5](?:[\s().-]*\d){9}(?!\d)/g) || []).map(function (x) { return x.replace(/\D/g, ''); }) : []).forEach(function (x) {
        var n = '0' + x; if (!seen[n]) { seen[n] = 1; nums.push(n); }
      });
    });
    return nums;
  }
  // Telefon kutusu iş kartındakinin aynısıdır (01 kTel) ve hep açıktır (kullanıcı isteği, 2026-12-27): solda numara (dokununca kopyalanır),
  // sağda WhatsApp ve dolu renkli, telefon simgeli Ara. Sabit hatta WhatsApp çıkmaz; ikinci numara +1 düğmesinin altındadır.
  function phoneRow(p, n, L) {
    var c = p.indexOf('05') === 0, ik = function (d) { return '<svg class="ts-ik" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
    return '<div class="ts-tr"><button type="button" class="ts-no" data-c="' + p + '" title="Numarayı kopyala"><small>' + (c ? 'Cep telefonu' : 'Telefon') + '</small>' + ik('<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M5.5 15.5a2 2 0 0 1-1-1.7V6.5a2 2 0 0 1 2-2h7.3a2 2 0 0 1 1.7 1"/>') +
      '<b>' + p.replace(/^(\d{4})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4') + '</b></button>' +
      (!n && L.length > 1 ? '<button type="button" class="ts-tt" aria-expanded="false" aria-label="Öteki numaralar">+' + (L.length - 1) + ik('<path d="m6 9.5 6 6 6-6"/>') + '</button>' : '') +
      (c ? '<a class="ts-wa" target="_blank" rel="noopener" href="https://wa.me/90' + p.slice(1) + '" aria-label="WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a>' : '') +
      '<a class="ts-ara" href="tel:' + p + '" aria-label="Telefonla ara"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 15.400c-1.200 0-2.400-.200-3.500-.600a1 1 0 0 0-1 .200l-1.600 2c-2.800-1.400-5.500-3.900-6.900-6.800l2-1.700c.200-.300.300-.700.200-1-.400-1.100-.600-2.300-.600-3.500 0-.600-.400-1-1-1H4.200C3.600 3 3 3.200 3 4c0 9.300 7.700 17 17 17 .700 0 1-.600 1-1.200v-3.400c0-.600-.400-1-1-1z"/></svg><span>Ara</span></a></div>';
  }
  function top() {
    var anchor = topAnchor(); if (!anchor || !anchor.parentNode) return;
    var ra = document.getElementById('inputAdres'); ra = ra && ra.closest('.controls-panel');
    ra = ra || rowBy(/^adres(i| bilgisi)?$/);
    var tel = document.getElementById('inputTelefon'), rt = tel && tel.closest('.controls-panel');
    rt = rt || rowBy(/^telefon/);
    var adr = ra ? valOf(ra) : '', tx = tel ? String(tel.value || tel.textContent || '') : (rt ? valOf(rt) : '');
    var nums = phones(tx), key = adr + '|' + tx, box = document.getElementById('tdk-top');
    if (!adr && !nums.length && !tx.trim()) { if (box) box.remove(); return; }
    if (box && box.getAttribute('data-k') === key && box.previousElementSibling === anchor) return;
    if (box) box.remove();
    var q = /istanbul/i.test(adr) ? adr : adr + ' İstanbul', h = '';
    if (adr) {
      h += '<div class="ts-address-head"><div class="tdk-l">Servis adresi</div><button class="ts-copy-address" type="button" aria-label="Adresi kopyala">Kopyala</button></div><div class="tdk-ad">' + esc(adr) + '</div>' +
        '<div class="tdk-mb"><a class="tdk-yx" target="_blank" rel="noopener" href="https://yandex.com.tr/maps/?text=' + encodeURIComponent(q) + '"><img alt="" src="' + YX + '">Yandex</a>' +
        '<a class="tdk-gg" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) + '"><img alt="" src="' + GM + '">Google Haritalar</a></div>';
    }
    if (nums.length || tx.trim()) {
      h += '<div class="tdk-phones-v544 ts-tl">' + (nums.length ? nums.map(phoneRow).join('') : '<div class="tdk-raw">' + esc(tx.replace(/\s+/g, ' ').trim()) + '</div>') + '</div>';
    }
    box = document.createElement('div'); box.id = 'tdk-top'; box.setAttribute('data-k', key); box.innerHTML = h;
    box.querySelector('.ts-tl')?.addEventListener('click',e=>{
      const no=e.target.closest('.ts-no'),tt=e.target.closest('.ts-tt'),tl=e.currentTarget;
      if(tt)tt.setAttribute('aria-expanded',tl.toggleAttribute('data-ac'));
      if(no){const ad=no.firstElementChild,once=ad.dataset.ad||(ad.dataset.ad=ad.textContent);copyJobText(no.dataset.c,ok=>{ad.textContent=ok?'Kopyalandı ✓':'Kopyalanamadı';clearTimeout(no._t);no._t=setTimeout(()=>ad.textContent=once,1500);});}
    });
    const copyAddress=box.querySelector('.ts-copy-address');
    if(copyAddress)copyAddress.addEventListener('click',()=>{
      copyJobText(adr,ok=>{
        copyAddress.textContent=ok?'Kopyalandı ✓':'Tekrar dene';
        clearTimeout(copyAddress._reset);
        copyAddress._reset=setTimeout(()=>copyAddress.textContent='Kopyala',1500);
      });
    });
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    if (ra && adr) ra.classList.add('tdk-gone');
    if (rt && (nums.length || tx.trim())) rt.classList.add('tdk-gone');
    console.log('[TDK] üst adres/telefon kartı');
  }
  function layout() {
    [].forEach.call(document.querySelectorAll('.controls-panel'), function (r) {
      var p = r.parentNode;
      if (r.closest('#pwDosyalar,#tdk-client-more-v544'))return;
      if (p && !p.matches('#pwDurumDetay,#pwGenel,.RadPageView,.rmpView') && p !== document.body && p.tagName !== 'FORM' && !p.classList.contains('tdk-wrap') && !p.querySelector('[id$="RadTabPos"],#tdk-quick,#tdk-top')) p.classList.add('tdk-wrap');
      if (r.getAttribute('data-tdk-w')) return;
      var l = lab(r), f = field(r), big = !!r.querySelector('textarea,select') || !!r.querySelector('#ddlDurumDetay_pwDurumDetay') || /adres|aciklama|\bnot|unvan|ticari|isyeri adi|sube/.test(l);
      if (f && String(f.value || '').length > 22) big = true;
      if (!f && (r.innerText || '').length > 50) big = true;
      r.setAttribute('data-tdk-w', big ? 'f' : 'h');
      if (/aciklama/.test(l)) {
        r.classList.add('tdk-desc'); r.setAttribute('data-tdk-w', 'f');
        var d = r.querySelector('textarea') || f || r.querySelector('div[id^="input"],span[id^="input"]');
        if (d) d.classList.add('tdk-df');
      }
    });
    [].forEach.call(document.querySelectorAll('textarea.tdk-df'), function (t) {
      if (t.getAttribute('data-tdk-v') === t.value && t.getAttribute('data-tdk-hh')) return;
      t.style.height = 'auto'; var hh = Math.max(96, t.scrollHeight + 4); t.style.height = hh + 'px';
      t.setAttribute('data-tdk-v', t.value); t.setAttribute('data-tdk-hh', hh);
    });
  }
  function light(el) { var m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g); return m && m.length >= 3 && (m[3] === undefined || +m[3] > 0.5) && +m[0] > 200 && +m[1] > 200 && +m[2] > 200; }
  function fixLight() {
    if(document.documentElement.dataset.tsTheme==='light')return;
    [].forEach.call(document.querySelectorAll('.controls-panel input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=image]),.controls-panel textarea,.controls-panel div[id^="input"],.controls-panel span[id^="input"]'), function (e) {
      if (e.getAttribute('data-tdk-l') || e.classList.contains('tdk-df')) return;
      e.setAttribute('data-tdk-l', '1');
      if (!light(e)) return;
      var ro = e.readOnly || e.disabled || !/^(INPUT|TEXTAREA)$/.test(e.tagName);
      e.style.setProperty('background-color', ro ? 'transparent' : '#1f1f1e', 'important');
      e.style.setProperty('color', '#f0eee6', 'important');
      e.style.setProperty('-webkit-text-fill-color', '#f0eee6', 'important');
      if (ro) e.style.setProperty('border', '0', 'important');
    });
  }
  onStyle(put);
  onLayout(function () { put(); layout(); group(); slaPut(); rndPut(); fixLight(); top(); });
  setInterval(function () { try { if(!document.hidden){slaTickD();rndCiz();} } catch (e) {} }, 1000);
})();

/* Bölüm 15 */
(function () {
  'use strict';
  if (session) return;
  if (window.top !== window) return;
  var CSS = [
    '.tdk-uyari.tdk-uyari{background:#30302e!important;color:#f0eee6!important;border:1px solid #46453f!important;border-top:5px solid #d97757!important;border-radius:22px!important;box-shadow:0 24px 70px rgba(0,0,0,.6)!important;padding:24px 20px 20px!important;overflow:hidden!important;font-size:16px!important;line-height:1.5!important;text-align:center!important}',
    '.tdk-uyari *{background-color:transparent!important;color:#f0eee6!important;border-color:#46453f!important;font-family:system-ui,sans-serif!important;text-shadow:none!important}',
    '.tdk-uyari .tdk-ut{display:block!important;font:900 22px/1.2 system-ui,sans-serif!important;color:#ff9f80!important;letter-spacing:.05em!important;margin:0 0 12px!important}',
    '.tdk-uyari .tdk-ut:before{content:"⚠️ "}',
    '.tdk-uyari hr{border:0!important;border-top:1px solid #46453f!important;margin:14px 0!important;background:none!important}',
    '.tdk-uyari button:not(.tdk-ux),.tdk-uyari input[type=button],.tdk-uyari input[type=submit]{background:linear-gradient(135deg,#e58a6a,#c96442)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:999px!important;min-width:130px!important;height:50px!important;padding:0 26px!important;font:800 17px system-ui,sans-serif!important;box-shadow:0 3px 0 rgba(0,0,0,.35)!important;opacity:1!important;cursor:pointer!important;margin:8px 6px 0!important}',
    '.tdk-uyari .tdk-ux{position:absolute!important;top:10px!important;right:10px!important;width:40px!important;height:40px!important;min-width:0!important;padding:0!important;border-radius:50%!important;background:#3a3a37!important;border:1px solid #46453f!important;color:#f0eee6!important;font:800 18px system-ui,sans-serif!important;line-height:1!important;cursor:pointer!important;box-shadow:none!important}'
  ].join('\n');
  function put() {
    if (document.getElementById('tdk-uyari-css') || !document.head) return;
    var s = jobStyle(); s.id = 'tdk-uyari-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function closeIt(d) {
    var bs = [].filter.call(d.querySelectorAll('button,input[type=button],input[type=submit],a.confirm,a.cancel'), function (b) { return !b.classList.contains('tdk-ux') && b.getClientRects().length; });
    var pick = null;
    bs.forEach(function (b) { if (!pick && /^(ok|okey|tamam|kapat|anladım|anladim)$/i.test((b.value || b.textContent || '').trim())) pick = b; });
    if(!pick)return;
    if (pick) { pick.click(); return; }
    d.style.display = 'none';
    [].forEach.call(document.querySelectorAll('.sweet-overlay,.swal2-container,.modal-backdrop'), function (o) { o.style.display = 'none'; });
  }
  function find() {
    var els = document.querySelectorAll('h1,h2,h3,h4,h5,div,span,p,b,strong,td,font,label'), t = null, i;
    for (i = 0; i < els.length; i++) {
      var e = els[i]; if (e.children.length || e.closest('[id^="tdk-"]')) continue;
      var x = (e.textContent || '').trim();
      if (x.length < 40 && /^teknoser\s+uyar/i.test(x)) { t = e; break; }
    }
    if (!t) return;
    var d = null, n = t, big;
    while (n && n.parentElement && n.parentElement !== document.body) {
      n = n.parentElement;
      var cs = getComputedStyle(n), r = n.getBoundingClientRect();
      big = r.width >= innerWidth * 0.97 && r.height >= innerHeight * 0.9;
      if (big) break;
      if (cs.position === 'fixed' || cs.position === 'absolute' || /sweet-alert|swal|modal|dialog|rwWindow|RadWindow/i.test(n.className + ' ' + n.id)) { d = n; break; }
    }
    d = d || t.parentElement; if (!d || d === document.body) return;
    d.classList.add('tdk-uyari'); t.classList.add('tdk-ut');
    dismissKnownJobNotice(d);
    if (getComputedStyle(d).position === 'static') d.style.position = 'relative';
    if (!d.querySelector('.tdk-ux,.swal2-close,.close')&&Array.from(d.querySelectorAll('button,input[type=button],input[type=submit]')).some(el=>/^(ok|tamam|kapat)$/i.test((el.value||el.textContent).trim()))) {
      var x2 = document.createElement('button'); x2.type = 'button'; x2.className = 'tdk-ux'; x2.textContent = '✕'; x2.title = 'Kapat';
      x2.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); closeIt(d); });
      d.appendChild(x2);
    }
  }
  setInterval(function () {
    try {
      if (!document.body) return;
      if (!/TEKNOSER\s+UYAR/i.test(document.body.textContent || '')) return;
      put(); find();
    } catch (e) {}
  }, 500);
})();

/* Bölüm 16 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos/i.test(location.pathname)) return;
  var P = 'html body ', W4 = '.controls-panel.controls-panel.controls-panel.controls-panel';
  var css = [
    P + '.tdk-wrap>' + W4 + '[data-tdk-w="n"]{flex:1 1 calc(62% - 5px)!important;min-width:0!important}',
    P + '.tdk-wrap>' + W4 + '[data-tdk-w="s"]{flex:0 1 calc(38% - 5px)!important;min-width:0!important}',
    P + '.tdk-wrap>' + W4 + '[data-tdk-w="n"]>*:first-child,' + P + '.tdk-wrap>' + W4 + '[data-tdk-w="s"]>*:first-child{color:#ff5a4d!important}',
    P + '.tdk-wrap>' + W4 + '[data-tdk-w="s"]>*:first-child{font-size:10px!important}',
    P + '.tdk-wrap>' + W4 + '.tdk-cprow{position:relative!important}',
    P + '.tdk-cp{position:absolute!important;right:0!important;bottom:9px!important;height:36px!important;display:flex!important;align-items:center!important;gap:6px!important;padding:0 14px!important;border-radius:999px!important;border:1px solid #d97757!important;background:#262624!important;color:#d97757!important;font:800 12px system-ui,sans-serif!important;letter-spacing:.05em!important;cursor:pointer!important;box-shadow:0 3px 0 rgba(0,0,0,.28)!important}',
    P + '.tdk-cp:active{transform:translateY(1px)}',
    '#pwDosyalar,#pwDosyalar *{max-width:100%!important;box-sizing:border-box!important}',
    '#pwDosyalar .controls-panel,#pwDosyalar .controls-items-panel,#pwDosyalar .controls-panel>*{float:none!important;position:static!important;left:auto!important;right:auto!important;width:100%!important;min-width:0!important;margin-left:0!important;margin-right:0!important}',
    '#pwDosyalar .controls-panel{padding-left:0!important;padding-right:0!important}',
    /* boşlukları azalt, sayfa yatay kaymasın */
    P + '#tdk-hdr#tdk-hdr{width:0!important;min-width:100%!important;max-width:100%!important;box-sizing:border-box!important}',
    'html body .tdk-emp.tdk-emp.tdk-emp.tdk-emp.tdk-emp{display:none!important}',
    P + '.tdk-tip{display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:999px;background:#5f8be0;color:#fff;font:800 14px system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase}',
    P + '.tdk-wrap.tdk-wrap{margin:6px 2px!important;padding:4px 8px 6px!important;column-gap:10px!important;max-width:100%!important}',
    P + '.tdk-wrap.tdk-wrap>' + W4 + '[data-tdk-w="h"]{flex:1 1 calc(50% - 5px)!important;min-width:calc(50% - 5px)!important}',
    P + '#tdk-top#tdk-top{margin:8px 0!important;padding:10px!important;max-width:100%!important}',
    P + '#tdk-hdr#tdk-hdr{margin:4px 2px 0!important}',
    P + '[id$="RadTabPos"][id$="RadTabPos"][id$="RadTabPos"]{margin:0 2px!important}',
    P + '#tdk-quick#tdk-quick{margin:8px 2px!important;max-width:100%!important}',
    P + '#tdk-cihaz#tdk-cihaz{margin:8px 2px!important;padding:10px 8px!important;max-width:100%!important}',
    P + '.controls-panel.controls-panel:where([data-ts-dd]):not(#_){margin:8px 2px!important}',
    '#pwDosyalar,.RadPageView,.rmpView,.RadMultiPage{overflow-x:clip!important}'
  ].join('\n');
  function fold(x) { return tsFoldLabel(x); }
  function lab(r) { return fold((r.firstElementChild || {}).textContent || ''); }
  function rowBy(re) {
    var rs = document.querySelectorAll('.controls-panel');
    for (var i = 0; i < rs.length; i++) if (re.test(lab(rs[i]))) return rs[i];
    return null;
  }
  function vals(r) { return r.querySelectorAll('input:not([type=hidden]):not([type=image]):not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]),textarea,div[id^="input"],span[id^="input"]'); }
  function valOf(r) { var v = vals(r)[0]; return v ? String(v.value !== undefined && v.value !== '' ? v.value : v.textContent || '').trim() : ''; }
  // Aynı biçim öğeye bir kez yazılır: 01'in okunurluk düzeltmesiyle her turda karşılıklı yazışmasınlar.
  function sty(r, o) { var key = JSON.stringify(o); [].forEach.call(vals(r), function (e) { if (e.__tsSty === key && e.style.length) return; e.__tsSty = key; for (var k in o) e.style.setProperty(k, o[k], 'important'); }); }
  function copy(t, done) {
    function fb() {
      var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:-999px;top:0;opacity:0';
      document.body.appendChild(a); a.focus(); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); done();
    }
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fb); else fb(); } catch (e) { fb(); }
  }
  function attr(e, n, v) { if (e.getAttribute(n) !== v) e.setAttribute(n, v); }
  function head() {
    var nm = rowBy(/isyeri adi|is yeri adi/), yt = rowBy(/^yetkili/), bn = rowBy(/^bildirim n/);
    if (nm) {
      attr(nm, 'data-tdk-w', yt ? 'n' : 'f');
      sty(nm, { 'color': '#f2c46d', '-webkit-text-fill-color': '#f2c46d', 'font': '800 19px/1.25 system-ui,sans-serif' });
    }
    if (yt) {
      attr(yt, 'data-tdk-w', nm ? 's' : 'h');
      sty(yt, { 'font': '600 13px system-ui,sans-serif', 'color': '#cfcdc4', '-webkit-text-fill-color': '#cfcdc4' });
    }
    if (bn && !bn.classList.contains('tdk39-bnrow')) {
      bn.setAttribute('data-tdk-w', 'f'); bn.classList.add('tdk-cprow');
      sty(bn, { 'padding-right': '112px' });
      if (!bn.querySelector('.tdk-cp')) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'tdk-cp'; b.textContent = '⧉ KOPYALA';
        b.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          var t = valOf(bn); if (!t) return;
          copy(t, function () { b.textContent = '✓ KOPYALANDI'; setTimeout(function () { b.textContent = '⧉ KOPYALA'; }, 1300); });
        });
        bn.appendChild(b);
      }
    }
  }
  function lastWrap() {
    var dd = document.getElementById('ddlDurumDetay_pwDurumDetay'); if (!dd) return null;
    var pv = dd.closest('#pwDurumDetay,.RadPageView,.rmpView'), ws = pv ? [].filter.call(pv.querySelectorAll('.tdk-wrap'), function (w) { return !w.classList.contains('tdk-rnd'); }) : [];
    return ws.length ? ws[ws.length - 1] : null;
  }
  function hideOld(old) {
    if (old && old.classList && old.classList.contains('tdk-wrap') && !old.classList.contains('tdk-rnd') && [].every.call(old.children, function (c) { return c.style.display === 'none' || c.classList.contains('tdk-gone') || c.classList.contains('tdk-emp'); })) jobHide(old);
  }
  function place(rows, ref) {
    var prev = ref;
    rows.forEach(function (r) { var old = r.parentNode; if (prev.nextElementSibling !== r) prev.parentNode.insertBefore(r, prev.nextSibling); prev = r; if (old !== r.parentNode) hideOld(old); });
  }
  function rnd() {
    var tk = document.getElementById('input_teknisyennotu');
    var up = [rowBy(/^randevu tarih/), rowBy(/^randevu neden|^randevu sebeb/), rowBy(/^teknisyen not/) || (tk && tk.closest('.controls-panel'))].filter(Boolean);
    var dn = [rowBy(/^banka sube|^sube kod|^banka kod/), rowBy(/^oncelik/), rowBy(/^ticari ad/)].filter(Boolean);
    var ref = document.getElementById('tdk-top') || document.querySelector('.controls-panel.tdk-desc');
    if (up.length && ref && ref.parentNode && !ref.closest('#pwDurumDetay')) place(up, ref);
    if (dn.length) {
      var an = lastWrap(); if (!an || !an.parentNode) return;
      var box = document.getElementById('tdk-rnd');
      if (!box) { box = document.createElement('div'); box.id = 'tdk-rnd'; box.className = 'tdk-wrap tdk-rnd'; }
      if (box.previousElementSibling !== an || box.parentNode !== an.parentNode) an.parentNode.insertBefore(box, an.nextSibling);
      dn.forEach(function (r, i) { var old = r.parentNode; if (box.children[i] !== r) box.insertBefore(r, box.children[i] || null); if (old !== box) hideOld(old); });
    }
  }
  function tipPill() {
    var r = rowBy(/^degisim|^cagri tipi|^is emri tip/); if (!r) return;
    r.classList.add('tdk-gone'); return;   // v5.21: mavi tip şeridi kaldırıldı
    var re = /ariza|degisim|kurulum|geri\s*alim/, lb = (r.firstElementChild || {}).textContent || '', v = '';
    [].forEach.call(r.children, function (c) { if (!c.classList.contains('tdk-tip') && c !== r.firstElementChild && !v) v = String(c.value || c.textContent || '').trim(); });
    var f = vals(r)[0]; if (f && String(f.value || f.textContent || '').trim()) v = String(f.value || f.textContent).trim();
    var t = re.test(fold(v)) ? v : (re.test(fold(lb)) ? lb.replace(/:\s*$/, '').trim() : '');
    if (!t) return;
    var p = r.querySelector('.tdk-tip');
    if (!p) { p = document.createElement('span'); p.className = 'tdk-tip'; r.appendChild(p); }
    [].forEach.call(r.children, function (c) { if (c !== p) jobHide(c,'important'); });
    var f2 = fold(t), em = /ariza|degisim/.test(f2) ? '🔧 ' : /kurulum/.test(f2) ? '📦 ' : /geri\s*alim/.test(f2) ? '🗑️ ' : '';
    var txt = em + t.toLocaleUpperCase('tr'); if (p.textContent !== txt) p.textContent = txt;
    r.setAttribute('data-tdk-w', 'f');
  }
  function emptyRows() {
    var ca = rowBy(/^cagri acilis/); if (ca) ca.classList.add('tdk-gone');
    [].forEach.call(document.querySelectorAll('.tdk-wrap>.controls-panel'), function (r) {
      if (r.classList.contains('tdk-gone') || r.closest('#pwDosyalar') || (r.style.display === 'none')) return;
      var ctl = r.querySelector('select,button,img,a,textarea:not([readonly]):not([disabled]),input:not([type=hidden]):not([readonly]):not([disabled]):not([type=image])');
      var lt = String((r.firstElementChild || {}).textContent || '').trim(), all = String(r.textContent || '').replace(/\s+/g, ' ').trim();
      var rest = all.replace(lt.replace(/\s+/g, ' '), '').trim();
      var empty = !ctl && !rest && !valOf(r);
      if (empty !== r.classList.contains('tdk-emp')) r.classList.toggle('tdk-emp', empty);
    });
  }
  function clampX() {
    var pv = document.getElementById('pwDosyalar');
    if (pv && pv.offsetParent) for (var e = pv; e && e !== document.documentElement; e = e.parentElement) if (e.scrollLeft) e.scrollLeft = 0;
    var vv = window.visualViewport;
    if (vv && vv.scale > 1.02) return;
    if (document.documentElement.scrollLeft) document.documentElement.scrollLeft = 0;
    if (document.body && document.body.scrollLeft) document.body.scrollLeft = 0;
    if (window.scrollX) window.scrollTo(0, window.scrollY);
  }
  var cT = 0;
  ['scroll', 'focusin', 'click', 'change'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (cT) return; cT = setTimeout(function () { cT = 0; clampX(); }, 150); }, true);
  });
  function put() { if (!document.getElementById('tdk-v518-css') && document.head) { var st = jobStyle(); st.id = 'tdk-v518-css'; st.textContent = css; document.head.appendChild(st); } }
  onStyle(put);
  onLayout(function () {
    try {
      if (!document.body) return;
      put();
      head(); tipPill(); emptyRows(); rnd(); clampX();
    } catch (e) {}
  });
})();

/* Bölüm 18 */
(function () {
  'use strict';
  if (session) return;
  if (window.top !== window) return;
  var K = 'tdk_kapat', A = 'tdk_kapat_ack', SF = 'tdk_sf', pid = Math.random().toString(36).slice(2);
  function rd(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function fresh(o) { return o && Date.now() - o.t < 90000; }
  window.__tdkKapatStart = function () {
    wr(K, { t: Date.now(), pid: pid, path: location.pathname });
    var oo = window.open;
    window.open = function (u) {
      if (u) { try {
        var dest=new URL(u,location.href);
        if(dest.origin===location.origin && /\/popup(?:POS|Print)ServiceForm\.aspx$/i.test(dest.pathname))return oo.apply(window,arguments);
      }catch(e){} }
      if (u) { try { var abs = new URL(u, location.href).href; wr(A, { t: Date.now(), url: abs }); location.href = abs; return { closed: false, focus: function () {}, close: function () {}, document: {} }; } catch (e) {} }
      return oo.apply(window, arguments);
    };
    setTimeout(function () { window.open = oo; }, 60000);
  };
  function oldTab() {
    var o = rd(SF), k = rd(K);
    if (fresh(o) && k && k.pid === pid && o.url !== location.href) { try { localStorage.removeItem(SF); localStorage.removeItem(K); } catch (e) {} wr(A, { t: Date.now(), url: o.url }); location.href = o.url; }
  }
  window.addEventListener('storage', function (e) { if (e.key === SF) oldTab(); });
  setInterval(function () { try { oldTab(); } catch (e) {} }, 600);
  setTimeout(function () {
    try {
      if (/\/popup(?:POS|Print)ServiceForm\.aspx$/i.test(location.pathname)) return;
      var k = rd(K), o = rd(SF);
      if (!fresh(k) || k.pid === pid || location.pathname === k.path || fresh(o)) return;
      wr(SF, { t: Date.now(), url: location.href });
      var n = 0, iv = setInterval(function () {
        var a = rd(A); n++;
        if (a && fresh(a) && a.url === location.href) { clearInterval(iv); try { window.close(); } catch (e) {} }
        else if (n > 25) clearInterval(iv);
      }, 600);
    } catch (e) {}
  }, 400);
  if (!/\/popup\//i.test(location.pathname)) return;
  function fold(x) { return tsFoldLabel(x); }
  var css = [
    '.Navigations{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;overflow:hidden!important;opacity:0!important}',
    'html,body{overflow-x:clip!important;max-width:100vw!important}',
    '.tdk-wrap.tdk-wrap input[type=text],.tdk-wrap.tdk-wrap input.riTextBox,.tdk-wrap.tdk-wrap input[type=tel]{height:54px!important;min-height:54px!important;font-size:21px!important;font-weight:600!important;padding:0 12px!important;box-sizing:border-box!important}',
    '.tdk-wrap.tdk-wrap .riSingle,.tdk-wrap.tdk-wrap .RadInput{height:54px!important}',
    '.tdk-wrap.tdk-wrap>[data-tdk-rv]{flex:1 1 100%!important;min-width:100%!important;width:100%!important}'
  ].join('\n');
  function put() { if (!document.getElementById('tdk-v522-css') && document.head) { var st = jobStyle(); st.id = 'tdk-v522-css'; st.textContent = css; document.head.appendChild(st); } }
  onStyle(put);
  function fix() {
    put();
    [].forEach.call(document.querySelectorAll('.tdk-wrap>.controls-panel'), function (r) {
      if (!r.hasAttribute('data-tdk-rv') && /^randevu veren/.test(fold((r.firstElementChild || {}).textContent))) r.setAttribute('data-tdk-rv', '1');
    });
    var w = window.innerWidth;
    [].forEach.call(document.querySelectorAll('body>*,.tdk-wrap,#tdk-quick,#tdk-top'), function (e) {
      if (e.id === 'tdk-hdr' || e.tagName === 'SCRIPT' || e.tagName === 'STYLE') return;
      if (e.getBoundingClientRect().right > w + 4 && getComputedStyle(e).position !== 'fixed') e.style.setProperty('max-width', '100%', 'important');
    });
    if (document.documentElement.scrollLeft) document.documentElement.scrollLeft = 0;
    if (document.body && document.body.scrollLeft) document.body.scrollLeft = 0;
  }
  onLayout(fix);
})();

/* Bölüm 20 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos/i.test(location.pathname)) return;
  var HS = '.tdk35-chips,#tdk-hdr,[data-tdk-hs],#pwBankalar,#pwCihaz,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza,.rcbSlide,.RadComboBoxDropDown';
  function zoomed() { var vv = window.visualViewport; return vv && vv.scale > 1.02; }
  document.addEventListener('scroll', function (e) {
    var t = e.target;
    if (t === document || t === document.documentElement || t === document.body) { if (!zoomed() && window.scrollX) window.scrollTo(0, window.scrollY); return; }
    if (t && t.scrollLeft && t.nodeType === 1 && !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !(t.closest && t.closest(HS))) t.scrollLeft = 0;
  }, true);
  var logged = {};
  function lock() {
    var w = window.innerWidth, seen = [];
    [].forEach.call(document.querySelectorAll('.tdk-wrap,#tdk-top,#tdk-quick,#tdk-sla,#tdk-cihaz'), function (n) {
      for (var e = n.parentElement; e && e !== document.documentElement && seen.indexOf(e) < 0; e = e.parentElement) {
        seen.push(e);
        if (e.scrollLeft && !(e.closest && e.closest(HS))) e.scrollLeft = 0;
        if (e !== document.body && e.scrollWidth > e.clientWidth + 1) {
          var o = getComputedStyle(e).overflowX;
          if (o !== 'visible' && o !== 'clip' && !(e.matches && e.matches(HS))) e.style.setProperty('overflow-x', 'clip', 'important');
        }
      }
    });
    [].forEach.call(document.querySelectorAll('.tdk-wrap,.tdk-wrap *,#tdk-top,#tdk-top *,#tdk-quick,#tdk-quick *,#tdk-sla,#tdk-cihaz,#tdk-cihaz *'), function (e) {
      var r = e.getBoundingClientRect();
      if (r.width && r.right > w + 2 && !e.closest(HS) && getComputedStyle(e).position !== 'fixed') {
        e.style.setProperty('max-width', '100%', 'important');
        e.style.setProperty('box-sizing', 'border-box', 'important');
        var k = e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 30);
        if (!logged[k]) { logged[k] = 1; try { console.log('[TDK] taşan öğe sınırlandı:', k, Math.round(r.right), '>', w); } catch (x) {} }
      }
    });
    if (!zoomed()) {
      if (document.documentElement.scrollLeft) document.documentElement.scrollLeft = 0;
      if (document.body && document.body.scrollLeft) document.body.scrollLeft = 0;
    }
  }
  onLayout(lock);
})();

/* Bölüm 21 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos|isemridetaypos/i.test(location.pathname)) return;

  function nf(x) { return String(x || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/\s+/g, ' ').trim(); }

  function hideOrigMenu() {
    function isProtected(el) {
      return el.closest('.tdk-quick,[id^="tdk-"],[id*="RadTabPos"],[id*="RMPsapscreen"],[class*="rts"],[class*="rmpView"]');
    }

    var logos = document.querySelectorAll('img');
    for (var j = 0; j < logos.length; j++) {
      var im = logos[j];
      if (isProtected(im)) continue;
      var ir = im.getBoundingClientRect();
      if (ir.top < 100 && ir.width > 80 && ir.height > 20) {
        var isLogo = im.src.indexOf('teknoser') >= 0 || im.src.indexOf('logo') >= 0 || im.src.indexOf('TEKN') >= 0 ||
                     im.alt.indexOf('TEKN') >= 0 || im.alt.indexOf('tekn') >= 0 || im.alt.indexOf('SAP') >= 0;
        if (isLogo) {
          jobHide(im,'important');
          var par = im.parentElement, depth = 0;
          while (par && par !== document.body && depth < 2) {
            if (!isProtected(par)) {
              jobHide(par,'important');
              par.style.setProperty('height', '0', 'important');
              par.style.setProperty('min-height', '0', 'important');
              par.style.setProperty('padding', '0', 'important');
              par.style.setProperty('margin', '0', 'important');
              par.style.setProperty('overflow', 'hidden', 'important');
            }
            par = par.parentElement;
            depth++;
          }
        }
      }
    }

    var btns = document.querySelectorAll('button,a,div,span');
    for (var i = 0; i < btns.length; i++) {
      var e = btns[i];
      var r = e.getBoundingClientRect();
      if (r.top < 100 && r.width > 25 && r.width < 80 && r.height > 25 && r.height < 80 && r.right > window.innerWidth - 130 && !isProtected(e)) {
        var bg = getComputedStyle(e).backgroundColor;
        var isRed = /rgb\(1[89]\d|rgb\(2[0-4]\d|rgb\(2[55]0,\s*(5[0-9]|6\d|7\d|8\d|9\d|1[01]\d|12[0-7])/.test(bg) || /rgb\(2[0-5]\d,\s*([5-9]\d|1[01]\d|12[0-7])/.test(bg);
        var hasHamburger = e.innerHTML.indexOf('M4 7h18') >= 0 || e.innerHTML.indexOf('M3 6h18') >= 0 || e.innerHTML.indexOf('M4 6h16') >= 0;
        if (isRed || hasHamburger) {
          jobHide(e,'important');
        }
      }
    }
  }

  function detailBarcodeDevice() {
    var input = document.getElementById('inputCihaz'), card = document.getElementById('tdk-cihaz');
    var raw = String(input && input.value || '').trim() ||
      String(card && card.getAttribute('data-raw') || '').trim();
    var p = raw.split('/').map(function (part) { return part.trim(); });
    return p[1] ? { model: p[0] || '', ser: p[1], con: p[2] || '' } : {};
  }

  function buildTopNav() {
    if (document.getElementById('tdk-topnav')) return;
    var bar = document.createElement('div');
    bar.id = 'tdk-topnav';
    bar.style.cssText = 'display:flex;align-items:center;gap:6px;padding:8px 8px;background:#262624;border-bottom:1px solid #46453f;position:sticky;top:0;z-index:100;box-sizing:border-box;flex:none';

    function mkBtn(label, on) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'flex:1 1 auto;min-width:0;height:44px;padding:0 8px;border-radius:12px;white-space:nowrap;cursor:pointer;font:800 12.5px system-ui,sans-serif;letter-spacing:.04em;' +
        (on ? 'border:0;background:#d97757;color:#fff;box-shadow:0 3px 0 rgba(0,0,0,.3)' : 'border:1px solid #46453f;background:#30302e;color:#f0eee6;box-shadow:0 3px 0 rgba(0,0,0,.3)');
      return b;
    }


    var bSt = mkBtn('STOK LİSTELE', false);
    bSt.style.whiteSpace = 'normal';
    bSt.style.lineHeight = '1.15';

    bSt.addEventListener('click', function () {
      var all = document.querySelectorAll('a');
      for (var i = 0; i < all.length; i++) {
        if (nf(all[i].textContent) === 'stok listele') { all[i].click(); return; }
      }
      try{
        const stock=Array.from(window.opener?.document.links||[]).find(a=>nf(a.textContent)==='stok listele');
        if(stock){stock.click();window.opener.focus();return;}
      }catch(_){}
      const saved=sessionStorage.getItem('tk-stock-url');
      if(saved&&/^\/TEKNODESK\/SAPCONTENT\/Forms\/StockReport[\w]*\.aspx(?:\?|$)/i.test(saved))location.assign(saved);
      else alert('Stok bağlantısı bulunamadı. İşler ekranından Stok Listele’yi açın.');
    });

    var bBc = document.createElement('button');
    bBc.type = 'button';
    bBc.title = 'Barkod oluştur';
    bBc.setAttribute('aria-label','Barkod oluştur');
    bBc.style.cssText = 'flex:none;width:52px;height:44px;padding:0;border-radius:12px;border:1px solid #46453f;background:#1f1f1e;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.3)';
    var scanSvg = TDK_SCAN_ICON;
    bBc.innerHTML = String(scanSvg).replace('width="42" height="28"', 'width="38" height="26"');
    bBc.addEventListener('click', function () {
      if (window.__tdkOpenBc) window.__tdkOpenBc(detailBarcodeDevice());
      else alert('Barkod penceresi hazır değil.');
    });

    var bMn = document.createElement('button');
    bMn.type = 'button';
    bMn.title = 'Menü';
    bMn.style.cssText = 'flex:none;width:48px;height:44px;padding:0;border-radius:12px;border:0;background:linear-gradient(135deg,#e58a6a,#c96442);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.3)';
    bMn.innerHTML = '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="M4 7h18M4 13h18M4 19h18"/></svg>';
    bMn.setAttribute('aria-haspopup','dialog');
    // Menü 01'de tek yerde durur (tsMenu).
    bMn.addEventListener('click', function () { if (document.dispatchEvent(new CustomEvent('ts-menu',{cancelable:true}))) alert('Menü için 01 İş Emri Listesi modülünü güncelle.'); });

    var brand=document.createElement('a');
    brand.innerHTML='<svg width="27" height="27" viewBox="0 0 32 32" aria-hidden="true"><path fill="#97e7c4" d="M2 5h28l-4 6h-8l-6 16H5l6-16H2z"/></svg>TEKNOSER';
    brand.style.cssText='display:flex;gap:7px;align-items:center;color:#b5f5db;font:800 17px system-ui;letter-spacing:-.5px';
    bSt.textContent='Stok Listele';

    bBc.innerHTML='<svg width="26" height="24" viewBox="0 0 26 24" stroke="currentColor" fill="none" stroke-width="2"><path d="M2 8V3h5m12 0h5v5M2 16v5h5m12 0h5v-5M6 7v10m4-10v10m6-10v10m4-10v10"/><path stroke="#93eac2" d="M13 7v10"/></svg>';
    bBc.setAttribute('aria-label','Barkod');
    bMn.setAttribute('aria-label','Menü');
    brand.setAttribute('aria-label','TEKNOSER · İş emirleri');
    brand.title='İş emirleri';
    brand.href='/TEKNODESK/SAPCONTENT/Forms/SapIsEmriDownloadAndList.aspx?operationtype=POS';
    brand.style.cssText+=';text-decoration:none;min-height:40px;white-space:nowrap';
    // Çubukta görünmez; ☰ menüdeki "Stok listele" bu düğmeyi kullanır.
    bSt.style.setProperty('display','none','important');bSt.id='tk-stock-open';bSt.title='Stok Listele';bSt.setAttribute('aria-label','Stok Listele');
    bSt.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" stroke="#a0e3c5" stroke-width="1.7" fill="none" stroke-linejoin="round"><path d="M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 4.8l9 5"/></svg>';
    function openIncoming(){
      const label=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[^a-z]/g,'');
      const docs=[document];
      try{if(window.opener?.document)docs.push(window.opener.document);}catch(_){}
      for(const doc of docs){
        const link=Array.from(doc.links).find(a=>/^gelenonaybekleyentransfer/.test(label(a.textContent)));
        if(link){link.click();if(doc!==document)doc.defaultView.focus();return;}
      }
      try{
        const url=new URL(sessionStorage.getItem('tk-incoming-url')||'about:blank');
        if(url.origin===location.origin && /\/Forms\/StockReport(?!SendList)[\w]+\.aspx$/i.test(url.pathname)){location.assign(url.href);return;}
      }catch(_){}
      alert('Gelen transfer bağlantısı bulunamadı. İşler sayfasındaki Cihaz & Stok Yönetimi menüsünü açın.');
    }
    var incoming=document.createElement('button');incoming.type='button';
    incoming.title='Gelen onay bekleyen transferler';incoming.setAttribute('aria-label',incoming.title);
    incoming.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffce8b" stroke-width="2" stroke-linejoin="round"><path d="M12 2v12m-5-5 5 5 5-5M3 12v8h18v-8"/></svg>';
    incoming.onclick=openIncoming;
    // İş emrinde sağ üstte yalnız barkod durur (kullanıcı isteği, 2026-12-27); transfer ve gelen ☰ menüdedir. Menü "Gelen" için bu gizli düğmeyi kullanır.
    incoming.style.setProperty('display','none','important');
    // ☰ her ekranda solda (kullanıcı isteği, 2026-12-27): uygulamadaki gibi menü soldan açılır.
    // IP: işin bankasının IP ve portu tek dokunuşta; düğme sade, yalnız dünya kırmızı (kullanıcı isteği, 2026-12-27: "çok abartı oldu"). Pencere 01'dedir.
    var bIp=document.createElement('button');bIp.type='button';bIp.id='ts-ip-ust';bIp.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5.5 5 11.5 0 17M12 3.5c-5 5.5-5 11.5 0 17"/></svg>IP';bIp.title='Bankanın IP bilgileri';bIp.setAttribute('aria-label',bIp.title);
    bIp.onclick=function(){if(window.tsIpIs)window.tsIpIs();else alert('IP listesi için 01 İş Emri Listesi modülünü güncelle.');};
    bar.append(bMn,brand,bIp,bBc,bSt,incoming);
    var navStyle=jobStyle();
    navStyle.textContent=`
    html body #tdk-topnav#tdk-topnav{display:grid!important;grid-template-columns:clamp(34px,10.6vw,42px) minmax(0,1fr) clamp(38px,12vw,48px) clamp(34px,10.6vw,42px);align-items:center;gap:4px 7px!important;background:#122924!important;padding:4px 9px 8px!important;box-sizing:border-box!important;height:auto!important;border-bottom:1px solid #427061!important;position:sticky!important;top:0!important}
    html body #tdk-topnav#tdk-topnav button{display:flex!important;align-items:center;justify-content:center;flex:1 1 0!important;min-width:0!important;width:100%!important;padding:0!important;margin:0!important;height:40px!important;min-height:40px!important;box-shadow:none!important;border-radius:10px!important;background:#203d35!important;border:1px solid #39574e!important;color:#e6f6ef!important;font:700 13px system-ui!important;letter-spacing:0!important}
    html body #tdk-topnav#tdk-topnav nav button:first-child{background:#98dfba!important;color:#122e24!important}
    #tdk-topnav>a svg{flex:none}
    @media(max-width:420px){#tdk-topnav>a{font-size:14px!important;gap:3px!important}#tdk-topnav>a svg{width:20px}}
    @media(max-width:360px){html body #tdk-topnav#tdk-topnav{gap:4px!important;padding:5px 6px!important}#tdk-topnav>a{font-size:13px!important}}
    @media(max-width:315px){#tdk-topnav>a{font-size:0!important}#tdk-topnav>a svg{width:27px}}
    html body #tdk-topnav#tdk-topnav button:active{filter:brightness(.86)}
    `;
    document.head.appendChild(navStyle);

    document.body.insertBefore(bar, document.body.firstChild);
  }

  function injectGapFix() {
    if (document.getElementById('tdk-gapfix')) return;
    var st = jobStyle();
    st.id = 'tdk-gapfix';
    st.textContent = [
      /* Orijinal header/logoyu tamamen kaldır */
      'body > div:not(#tdk-topnav):not(.tdk-quick):not(#tdk-hdr):not(#tdk-cihaz):not(#tdk-sla):not(#tdk-bcmodal):not([id^="tdk-"]) { }',
      /* TEKNODESK logo container */
      '[class*="logo-container"],[class*="logoContainer"],[id*="logo-container"],[id*="logoContainer"]{display:none!important;height:0!important;min-height:0!important;padding:0!important;margin:0!important;overflow:hidden!important}',
      /* Header nav */
      'header,nav[class*="top"],nav[class*="main"],[class*="site-header"],[id*="site-header"],[class*="app-header"],[id*="app-header"]{display:none!important;height:0!important;min-height:0!important;padding:0!important;margin:0!important;overflow:hidden!important}',
      /* Boşluk düzeltmesi: üst bar ile ilk içerik arasındaki margin/padding */
      '#tdk-topnav + *{margin-top:0!important}',
      '#tdk-topnav ~ div:first-of-type{margin-top:0!important;padding-top:0!important}'
    ].join('\n');
    document.head.appendChild(st);
  }

  onStyle(injectGapFix);
  onLayout(function () {
    try {
      if (document.body) { buildTopNav(); hideOrigMenu(); injectGapFix(); }
    } catch (e) {}
  });

  function instantHide() {
    try {
      if (!document.body) return;
      var imgs = document.querySelectorAll('img');
      for (var i = 0; i < imgs.length; i++) {
        var im = imgs[i];
        if (im.getAttribute('data-tdk-hidden')) continue;
        var r = im.getBoundingClientRect();
        if (r.top < 180 && r.width > 80 && r.height > 15 && !im.closest('#tdk-topnav,#tdk-quick,#tdk-hdr,#tdk-cihaz')) {
          var src = (im.src || '').toLowerCase(), alt = (im.alt || '').toLowerCase();
          if (src.indexOf('teknoser') >= 0 || src.indexOf('logo') >= 0 || src.indexOf('teknodesk') >= 0 ||
              alt.indexOf('tekn') >= 0 || alt.indexOf('sap') >= 0) {
            im.setAttribute('data-tdk-hidden', '1');
            jobHide(im,'important');
          }
        }
      }
      var allEls = document.querySelectorAll('div,td,span,p,b,strong,font');
      for (var j = 0; j < allEls.length; j++) {
        var el = allEls[j];
        if (el.getAttribute('data-tdk-hidden')) continue;
        var er = el.getBoundingClientRect();
        if (er.top < 180 && er.height > 10 && er.height < 60 && !el.closest('#tdk-topnav,#tdk-quick,#tdk-hdr,#tdk-cihaz,#tdk-sla')) {
          var txt = (el.textContent || '').trim();
          if (/^teknoser\s+a\.?\s?ş\.?\s*-/.test(txt.toLocaleLowerCase('tr')) && txt.length < 120) {
            el.setAttribute('data-tdk-hidden', '1');
            jobHide(el,'important');
          }
          if (el.children.length <= 3 && er.width > 80 && er.width < 400) {
            var hasImg = el.querySelector('img');
            var bg = getComputedStyle(el).backgroundColor;
            var isWhite = /rgb\(2[45]\d/.test(bg) || bg === 'rgb(255, 255, 255)' || bg === 'white';
            if (hasImg && isWhite && (txt.indexOf('TEKNODESK') >= 0 || txt.indexOf('SAP') >= 0)) {
              el.setAttribute('data-tdk-hidden', '1');
              jobHide(el,'important');
              el.style.setProperty('height', '0', 'important');
              el.style.setProperty('padding', '0', 'important');
              el.style.setProperty('margin', '0', 'important');
            }
          }
        }
      }
      var refreshSel = 'img[src*="refresh" i],img[src*="yenile" i],input[type=image][src*="refresh" i],[title*="Yenile" i],[alt*="Yenile" i],[id*="refresh" i],[id*="yenile" i]';
      var rfs = document.querySelectorAll(refreshSel);
      for (var k = 0; k < rfs.length; k++) {
        var rf = rfs[k];
        if (rf.closest('#tdk-topnav') || rf.closest('#tdk-box')) continue;
        if (rf.getAttribute('data-tdk-hidden')) continue;
        rf.setAttribute('data-tdk-hidden', '1');
        jobHide(rf,'important');
        var rp = rf.parentElement, rd = 0;
        while (rp && rp !== document.body && rd < 3) {
          if (rp.closest('#tdk-topnav') || rp.closest('#tdk-box')) break;
          if (rp.children.length <= 2 && rp.getBoundingClientRect().width < 120) {
            rp.setAttribute('data-tdk-hidden', '1');
            jobHide(rp,'important');
          }
          rp = rp.parentElement;
          rd++;
        }
      }
    } catch (e) {}
  }

  try {
    onLayout(instantHide);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', instantHide);
    } else {
      instantHide();
    }
  } catch (e) {}
})();

/* Bölüm 22 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos|isemridetaypos/i.test(location.pathname)) return;
  var css = [
    /* Eski site sekme içeriğini geçişte gizle (stabilite) */
    '[id$="RMPsapscreen"] .rmpView{transition:none!important}',
    /* Boyut sıçramasını önle */
    '.controls-panel{transition:none!important;animation:none!important}',
    /* Zoom'da yatay kaymayı engelle */
    'html,body{overflow-x:hidden!important;max-width:100vw!important}',
    'body{position:relative!important}',
    /* Pinch zoom'da genişlemeyi sınırla */
    'meta[name="viewport"]{content:width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no!important}'
  ].join('\n');
  function put() {
    if (document.getElementById('tdk-stable-css') || !document.head) return;
    var st = jobStyle(); st.id = 'tdk-stable-css'; st.textContent = css; document.head.appendChild(st);
  }
  function fixVp() {
    var m = document.querySelector('meta[name="viewport"]');
    if (m && !/maximum-scale=1/.test(m.content)) m.setAttribute('content', 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no');
  }
  put(); fixVp();
  onLayout(fixVp);
})();

/* Bölüm 23 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos|isemridetaypos/i.test(location.pathname)) return;
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function oneMinBeforeEnd() {
    var bt = document.getElementById('ctl00_ContentPlaceHolder1_time_islembitissaati_dateInput') ||
             document.getElementById('ctl00_ContentPlaceHolder1_time_islembitissaati');
    var raw = bt ? (bt.value || '') : '';
    var m = /^(\d{1,2}):(\d{2})(?::([0-5]\d))?$/.exec(raw.trim());
    if (!m || +m[1] > 23 || +m[2] > 59) return null;
    var mins = ((+m[1]) * 60 + (+m[2]) - 1 + 1440) % 1440;
    return p2(Math.floor(mins / 60)) + ':' + p2(mins % 60);
  }
  function findBs() {
    return document.getElementById('ctl00_ContentPlaceHolder1_time_islembaslamasaati_dateInput') ||
           document.getElementById('ctl00_ContentPlaceHolder1_time_islembaslamasaati');
  }
  function tick() {
    var bs = findBs(); if (!bs) return;
    if (document.getElementById('tdk-saatgir')) return;
    var row = bs.closest('.controls-panel') || bs.parentElement; if (!row) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'tdk-saatgir';
    btn.textContent='Bitişten 1 dk önce';btn.setAttribute('aria-label','Bitişten 1 dk önce');
    btn.style.cssText = 'display:block;width:100%;margin:12px 0 8px;padding:10px;border:0;border-radius:10px;background:linear-gradient(135deg,#3f9b64,#2d8a55);color:#fff;font:800 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.3)';
    btn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var v = oneMinBeforeEnd();
      if (v === null) {
        btn.textContent = 'Bitiş saati boş veya geçersiz. Saat yazılmadı.';
        return;
      }
      try {
        var wid = bs.id ? bs.id.replace(/_dateInput$/, '') : '';
        var pk = window.$find && wid && window.$find(wid);
        if (pk && pk.get_dateInput) { pk.get_dateInput().set_value(v); }
        else { bs.focus(); bs.value = v; bs.dispatchEvent(new Event('input', { bubbles: true })); bs.dispatchEvent(new Event('change', { bubbles: true })); }
      } catch (x) { bs.value = v; }
      btn.textContent = '✓ ' + v + ' YAZILDI';
      setTimeout(function () { btn.textContent = 'Bitişten 1 dk önce'; }, 2000);
    });
    const date=row.parentElement.querySelector(':scope > .controls-panel:has([id*="date_islemtarihi"])');
    if(date&&date.getClientRects().length)date.after(btn);
    else if(row.matches('#pwGenel #sapscreenpanel_container_RMPsapscreen > .controls-panel'))row.after(btn);
    else row.appendChild(btn);
  }
  onLayout(tick);
})();

/* Bölüm 24 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos|isemridetaypos/i.test(location.pathname)) return;
  function fold(x) { return authFold(x); }
  function tick() {
    var els = document.querySelectorAll('td,span,div,label,p,b');
    for (var i = 0; i < els.length; i++) {
      var e = els[i], raw = e.textContent;
      if (raw.length >= 80 || !/^\s*f/i.test(raw)) continue;
      if (e.closest('[id^="tdk-"]')) continue;
      if (e.getAttribute('data-tdk-flk')) continue;
      var t = fold(raw);
      if (t.indexOf('farkli lokasyonda mudahale edildi') === 0) {
        e.setAttribute('data-tdk-flk', '1');
        var row = e.closest('tr') || e.closest('.controls-panel') || e.parentElement;
        if (row) { row.setAttribute('data-tdk-flk', '1'); jobHide(row,'important'); }
        else { jobHide(e,'important'); }
      }
    }
    var cbs = document.querySelectorAll('input[type=checkbox]');
    for (var c = 0; c < cbs.length; c++) {
      var cb = cbs[c];
      if (cb.closest('[id^="tdk-"]') || cb.getAttribute('data-tdk-flk')) continue;
      var lbl = cb.closest('td') || cb.parentElement;
      if (lbl && fold(lbl.textContent).indexOf('farkli lokasyonda') === 0) {
        var rr = cb.closest('tr') || lbl;
        rr.setAttribute('data-tdk-flk', '1');
        jobHide(rr,'important');
      }
    }
    bigStyle();
  }
  function bigStyle() {
    if (!document.getElementById('tdk-bigcheck-css') && document.head) {
      var st = jobStyle(); st.id = 'tdk-bigcheck-css';
      st.textContent = [
        'input[type=checkbox]{width:26px!important;height:26px!important;min-width:26px!important;min-height:26px!important;accent-color:#d97757!important;cursor:pointer!important}',
        'input[type=radio]{width:26px!important;height:26px!important;min-width:26px!important;min-height:26px!important;accent-color:#d97757!important;cursor:pointer!important}',
        /* Büyük onay/tik butonları (popup, uyarı) */
        '.button_skin_ok,.button_skin_finish,.button_skin_save,input[value="OK"],input[value="Okey"],input[value="TAMAM"],input[value="Kaydet"],button[id*="btnOk"],button[id*="btnClose"],button[id*="btnSave"]{min-height:48px!important;min-width:80px!important;font:800 16px system-ui,sans-serif!important;padding:10px 24px!important;border-radius:12px!important;cursor:pointer!important}',
        /* Tik ikonlu görseller/butonlar */
        'img[alt*="tick" i],img[alt*="tik" i],img[src*="tick" i],img[src*="check" i]{width:32px!important;height:32px!important}'
      ].join('\n');
      document.head.appendChild(st);
    }
  }
  onStyle(bigStyle);
  onLayout(tick);
})();

/* Bölüm 25 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos|isemridetaypos|\/popup\//i.test(location.pathname)) return;
  var css = [
    /* RadAlert / Telerik uyarı penceresi */
    '.rwDialog,.rwPopup,.RadWindow,.rwWindow{background:#262624!important;border:1px solid #46453f!important;border-radius:16px!important;box-shadow:0 8px 32px rgba(0,0,0,.5)!important;overflow:hidden!important;max-width:92vw!important}',
    '.rwTitlebar,.rwTitlebarCont{background:#30302e!important;border-bottom:1px solid #46453f!important;color:#f0eee6!important}',
    '.rwTitlebarCont span,.rwTitle{color:#f0eee6!important;font:800 15px system-ui,sans-serif!important}',
    '.rwContent{background:#262624!important;color:#f0eee6!important;padding:16px!important;font:600 15px system-ui,sans-serif!important}',
    '.rwWindow .rwContent *,.rwDialog .rwContent *,.rwPopup .rwContent *{color:#f0eee6!important;text-shadow:none!important}',
    '.rwWindow :is(h1,h2,h3,p,span,div,label,strong,b),.rwDialog :is(h1,h2,h3,p,span,div,label,strong,b),.rwPopup :is(h1,h2,h3,p,span,div,label,strong,b){color:#f0eee6!important;text-shadow:none!important}',
    'div[style*="background-color: white"] :is(h1,h2,h3,p,span,div,label,strong,b),div[style*="background-color:white"] :is(h1,h2,h3,p,span,div,label,strong,b){color:#f0eee6!important;text-shadow:none!important}',
    '.rwWindow .rwPopupButton,.rwDialog .rwPopupButton{background:linear-gradient(135deg,#3f9b64,#2d8a55)!important;color:#fff!important;border:0!important;border-radius:10px!important;min-height:44px!important;min-width:80px!important;font:800 15px system-ui,sans-serif!important;cursor:pointer!important;box-shadow:0 2px 6px rgba(0,0,0,.3)!important}',
    '.rwWindow .rwPopupButton span,.rwDialog .rwPopupButton span{color:#fff!important;font:inherit!important}',
    /*rwAlertMessage metni */
    '.rwAlertMessage,.rwAlertText{color:#f0eee6!important;font:600 15px system-ui,sans-serif!important;text-align:center!important}',
    /* Kapatma X */
    '.rwCloseButton,.rwClose{background:#d97757!important;color:#fff!important;border-radius:8px!important;border:0!important;width:32px!important;height:32px!important}',
    /* Genel modal overlay */
    '.rwOverlay,.rwModalBackground{background:rgba(0,0,0,.65)!important}',
    /* Eski-style dialog (confirm vs) */
    'div[style*="background-color: white"],div[style*="background-color:white"]{background:#262624!important;color:#f0eee6!important;border:1px solid #46453f!important;border-radius:16px!important}',
    /* Uyarı ikonları büyük olsun */
    '.rwAlertIcon,.rwDialog img{max-width:48px!important;max-height:48px!important}'
  ].join('\n');
  function put() {
    if (document.getElementById('tdk-alert-css') || !document.head) return;
    var st = jobStyle(); st.id = 'tdk-alert-css'; st.textContent = css; document.head.appendChild(st);
  }
  put();
  onLayout(put);
})();

/* Bölüm 26 */

/* Bölüm 27 */
// Material defaults are per row. A technician's nonempty choice takes precedence.
const jobSerialSelector='[data-tdk-serial-slot=field] input[type=text],input[id*="seri" i],input[id*="sernr" i],td[data-tdk551-material-label*="Seri" i] input[type=text]';
function formatReceivedPosSerial(e){
  const field=e.target;
  if(e.type==='keydown'&&e.key!=='Enter'||e.isComposing||!field.matches?.('input')||!modeOn())return;
  const row=field.closest('#pwMalzemeler [data-tdk551-material-grid][id$="_Alinan" i] tr[data-tdk551-material-row]');
  if(!row||row.querySelector(jobSerialSelector)!==field)return;
  const title=row.querySelector('[data-tdk551-material-cell=title]')?.textContent||row.cells[0]?.textContent;
  if(authFold(title).replace(/[^a-z0-9]/g,'')!=='posokc')return;
  const match=field.value.trim().match(/^(\d{3})[-*\s]?(\d{3})[-*\s]?(\d{3})$/);
  if(!match)return;
  const value=match.slice(1).join('*');
  if(field.value!==value){
    field.value=value;
    if(e.type!=='input')field.dispatchEvent(new Event('input',{bubbles:true}));
  }
}
window.__tsSeriBicim=field=>formatReceivedPosSerial({type:'input',target:field});
// Tek seferde tarama/yapıştırma veya klavyeli okuyucuda girişin sonu.
document.addEventListener('input',e=>{
  if(e.inputType==='insertFromPaste'||e.data?.length>=9)formatReceivedPosSerial(e);
},true);
for(const type of ['change','blur','keydown'])document.addEventListener(type,formatReceivedPosSerial,true);
const jobTouched=new WeakSet();
let cacheRaw,cacheKey,cacheOrder;
function jobMaterialDefaults(){
  if(!modeOn()||document.hidden||window.tsOkut?.busy())return;
  const pane=document.getElementById('pwMalzemeler');
  if(!pane||!pane.getClientRects().length||window.Sys?.WebForms?.PageRequestManager?.getInstance?.()?.get_isInAsyncPostBack?.())return;
  const norm=v=>authFold(v).replace(/[^a-z0-9]/g,'');
  let no=document.querySelector('[id$="inputBildirimNo"]')?.value?.trim()||'';
  for(const [k,v] of new URLSearchParams(location.search))if(k.toLowerCase()==='bildirimno')no=v;
  let record={};
  try{
    const data=no&&localStorage.getItem('isemri_v1');
    if(no&&(data!==cacheRaw||no!==cacheKey)){
      cacheOrder=Object.values(JSON.parse(data||'{}')).find(o=>String(o?.no)===no)||{};
      cacheRaw=data;cacheKey=no;
    }
    if(no)record=cacheOrder||{};
  }catch(_){}
  const raw=document.querySelector('[id$="inputCihaz"]')?.value||document.getElementById('tdk-cihaz')?.dataset.raw||'';
  const [deviceModel, deviceSerial]=raw.split('/').map(part=>part.trim());
  const heading=pane.querySelector('#div_alinan_malzeme');
  // İş emrindeki cihaz (model + seri no) ayrı kutu yerine "Alınan malzeme" başlığının sağında yazar.
  pane.querySelector('[data-ts-order-device]')?.remove();
  let devTag=heading?.querySelector(':scope>[data-ts-alinan-dev]');
  if(heading&&deviceModel&&deviceSerial){
    if(!devTag){devTag=document.createElement('span');devTag.setAttribute('data-ts-alinan-dev','');heading.append(devTag);}
    if(devTag.dataset.v!==deviceModel+'|'+deviceSerial){
      devTag.dataset.v=deviceModel+'|'+deviceSerial;
      const m=document.createElement('b'),n=document.createElement('span');m.textContent=deviceModel;n.textContent=deviceSerial;devTag.replaceChildren(m,n);
    }
  }else devTag?.remove();
  const models=[deviceModel,record.mc,record.md].filter(Boolean).map(s=>s.trim().toUpperCase()).filter(s=>s.length>2&&!/^(-+|SEÇİNİZ)$/.test(s));
  function current(field){
    if(!field)return '';
    const text=field.matches('select')?field.selectedOptions[0]?.text:field.querySelector('.rcbInput')?.value;
    return /^(seciniz|secim|lutfen|secmek)/.test(norm(text))?'':norm(text);
  }
  function choose(field,match){
    if(!field||!field.isConnected||jobTouched.has(field)||current(field)||field.matches(':disabled,[aria-disabled=true]'))return false;
    if(field.matches('select')){
      const hits=[...field.options].filter(o=>!o.disabled&&match(o.text.trim(),o.value));
      if(hits.length!==1||hits[0].selected)return false;
      jobTouched.add(field);field.selectedIndex=hits[0].index;
      for(const name of ['input','change'])field.dispatchEvent(new Event(name,{bubbles:true}));
      return true;
    }
    const widget=window.$find?.(field.id),items=widget?.get_items?.();
    if(!items||widget.get_enabled?.()===false)return false;
    const hits=[];
    for(let i=0;i<items.get_count();i++){const it=items.getItem(i);if(it.get_enabled?.()!==false&&match(it.get_text().trim(),it.get_value?.()))hits.push(it)}
    if(hits.length!==1)return false;
    jobTouched.add(field);hits[0].select();return true;
  }
  pane.querySelectorAll('[data-tdk551-material-grid]').forEach(grid=>{
    const received=/_Alinan$/i.test(grid.id);
    const rows=[...grid.querySelectorAll('tr[data-tdk551-material-row]')];
    let extra=0;
    for(const row of rows){
      const title=norm(row.querySelector('[data-tdk551-material-cell=title]')?.textContent||row.cells[0]?.textContent);
      const pos=/^pos/.test(title);
      const rare=!!title&&!pos&&!/^sim/.test(title);
      row.toggleAttribute('data-ts-extra',rare);
      const fields=[...row.querySelectorAll('select,.RadComboBox')].filter(el=>!el.parentElement.closest('.RadComboBox'));
      const label=f=>norm([f.closest('td')?.getAttribute('data-tdk551-material-label'),f.id,f.name].join(' '));
      const fault=fields.find(f=>/kullanici|khata/.test(label(f))||f.matches('select')&&[...f.options].some(o=>norm(o.text)==='hayir'));
      const model=fields.find(f=>f!==fault&&/malzeme|material|matnr/.test(label(f)))||(fields.filter(f=>f!==fault).length===1?fields.find(f=>f!==fault):null);
      let filled=false;
      const serialCell=[...row.cells].find(cell=>/^seri(no|numarasi)?$/.test(norm(cell.getAttribute('data-tdk551-material-label'))));
      // Yalnız SAP'nin satırda metin olarak döndürdüğü seriyle çalış. Düzenlenen taslak seriyi kullanma.
      const returnedSerial=serialCell && !serialCell.querySelector('input,select,textarea') && serialCell.textContent.trim();
      const serial=row.querySelector(jobSerialSelector);
      // "Diğer"de okutulan ya da girilen malzeme ana sayfada durur (kullanıcı isteği, 2026-12-27: "okutup okutmadığımı görebileyim"). Kutusu düzenlenirken yerinden oynamaz.
      const dolu=rare&&(!!returnedSerial||!!serial?.value?.trim()||row.hasAttribute('data-ts-ok')||!!current(model)||row.hasAttribute('data-ts-dolu')&&row.contains(document.activeElement));
      row.toggleAttribute('data-ts-dolu',dolu);
      if(rare&&!dolu)extra++;
      // Seri satırda varsa (SAP metni, iş emrindeki seri veya yazılmış kutu) iş emrindeki modeli seç; teknisyen değiştirirse dokunma.
      const orderSerial=norm(deviceSerial);
      const hasSerial=returnedSerial&&/^[\w-]+$/.test(returnedSerial)||orderSerial.length>3&&norm(serialCell?.textContent).includes(orderSerial)||!!serial?.value?.trim();
      if(received && /^posokc$/.test(title) && hasSerial){
        for(const code of models){
          const want=norm(code);
          filled=choose(model,(text,value)=>[text,String(value||'')].some(s=>norm(s)===want))||
            want.length>5&&choose(model,(text,value)=>[text,String(value||'')].some(s=>{const n=norm(s);return n.length>3&&(n.startsWith(want)||want.startsWith(n))}));
          if(filled)break;
        }
      }
      if(filled||current(model)||serial?.value?.trim())choose(fault,text=>/^(hayir|no)$/.test(norm(text)));
    }
    let b=grid.nextElementSibling;
    if(!b?.matches('.ts-extra-btn'))b=null;
    if(!extra&&!grid.hasAttribute('data-extra-open')){b?.remove();return}
    if(!b){
      b=document.createElement('button');b.type='button';b.className='ts-extra-btn';grid.after(b);
      b.onclick=()=>{
        if(grid.hasAttribute('data-extra-open'))return;
        const shade=document.createElement('div'),close=document.createElement('button');
        shade.className='ts-parts-shade';close.className='ts-extra-close';close.type='button';
        close.textContent='Diğer malzemeler · Kapat ×';
        grid.before(shade);grid.prepend(close);grid.setAttribute('data-extra-open','');
        b.setAttribute('aria-expanded','true');
        const escape=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))done()};
        const watch=activeObserver(()=>{if(!grid.isConnected||!close.isConnected)done()});
        function done(){
          watch.disconnect();document.removeEventListener('keydown',escape);
          grid.removeAttribute('data-extra-open');shade.remove();close.remove();
          b.setAttribute('aria-expanded','false');jobMaterialDefaults();if(b.isConnected)b.focus({preventScroll:true});
        }
        watch.observe(document.body,{childList:true,subtree:true});
        document.addEventListener('keydown',escape);close.onclick=shade.onclick=done;
        grid.scrollTop=0;close.focus({preventScroll:true});
      };
    }
    const open=grid.hasAttribute('data-extra-open');
    const text='Diğer malzemeler ('+extra+') ›';
    if(b.textContent!==text)b.textContent=text;
    b.setAttribute('aria-expanded',String(open));
  });
}
document.addEventListener('change',e=>{
  if(e.isTrusted&&e.target.closest?.('#pwMalzemeler'))jobTouched.add(e.target.closest('.RadComboBox')||e.target);
},true);
onLayout(jobMaterialDefaults);
setInterval(jobMaterialDefaults,850);





























/* Bölüm 28 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos|isemridetaypos/i.test(location.pathname)) return;
  function zoomed() { var vv = window.visualViewport; return vv && vv.scale > 1.02; }
  function lockH() {
    if (zoomed()) return;
    if (window.scrollX) window.scrollTo(window.scrollY ? window.scrollX : 0, window.scrollY);
    if (document.documentElement.scrollLeft) document.documentElement.scrollLeft = 0;
    if (document.body && document.body.scrollLeft) document.body.scrollLeft = 0;
    var all = document.querySelectorAll('div,table,section,main,form');
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.scrollWidth <= e.clientWidth + 1 && !e.scrollLeft) continue;
      if (e.closest('#tdk-hdr,.tdk35-chips,#tdk-topnav,#tdk-bcmodal,#pwBankalar,#pwCihaz,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza,.rcbSlide,.RadComboBoxDropDown')) continue;
      if (e.scrollLeft) e.scrollLeft = 0;
      var o = getComputedStyle(e).overflowX;
      if (o === 'auto' || o === 'scroll') {
        if (e.scrollWidth > e.clientWidth + 1 && !e.closest('input,textarea,select')) {
          e.style.setProperty('overflow-x', 'hidden', 'important');
        }
      }
    }
  }
  document.addEventListener('scroll', function (e) {
    var t = e.target;
    if (t === document || t === document.documentElement || t === document.body) {
      if (!zoomed() && window.scrollX) window.scrollTo(0, window.scrollY);
      return;
    }
    if (t && t.scrollLeft && t.nodeType === 1 && !t.closest('#tdk-hdr,.tdk35-chips,#pwBankalar,#pwCihaz,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza,.rcbSlide,.RadComboBoxDropDown') && !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) t.scrollLeft = 0;
  }, true);
  window.addEventListener('scroll', function () { if (!zoomed() && window.scrollX) window.scrollTo(0, window.scrollY); }, { passive: true });
  onLayout(lockH);
})();



/* Bölüm 30 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos|isemridetaypos/i.test(location.pathname)) return;
  if (/bankalar/i.test(location.pathname)) return;  // banka popup'ında bu bölüm çalışmaz

  var css = [
    /* --- 1) Mavi odak çizgisini kaldır --- */
    'input:focus,select:focus,textarea:focus,button:focus{outline:none!important}',
    'input[type=text]:focus,input[type=password]:focus,textarea:focus,select:focus{border-color:#46453f!important;box-shadow:none!important;outline:none!important}',
    '.riTextBox:focus,.riEnabled:focus{border-color:#46453f!important;box-shadow:none!important;outline:none!important}',
    /* Telerik time picker mavi çerçeve */
    '[id*="time_"]:focus,[id*="dateInput"]:focus{outline:none!important;box-shadow:none!important;border-color:#46453f!important}',
    '.riCalendar,.riTimePicker{border-color:#46453f!important}',

    /* --- 2) Girişler arası gereksiz boşluk ve pembe çizgiyi kaldır --- */
    '.controls-panel{border-left:none!important;margin:4px 4px!important;padding:8px 10px!important}',
    '.controls-panel+.controls-panel{margin-top:4px!important}',
    '.warn{border-left:none!important}',
    /* Pembe/sol renkli çizgi */
    '[style*="border-left: 4px solid"],[style*="border-left:4px solid"]{border-left:none!important}',
    /* Bizim gizlediğimiz orijinal satırlar (inline değil stylesheet ile - site niyeti ayrı ayrılsın) */
    '[data-tdk-rowhide]{display:none!important}',

    /* --- Form: gereksiz çizgi ve boşluklar kaldırıldı (alanlar bitişik, tek kart) --- */
    'html body .tdk-wrap{column-gap:14px!important;padding:8px 12px!important}',
    'html body .tdk-wrap>.controls-panel.controls-panel.controls-panel.controls-panel{border-bottom:0!important;padding:6px 0 5px!important;margin:0!important}',
    'html body .tdk-wrap>.controls-panel.controls-panel.controls-panel.controls-panel>*:first-child{margin:0 0 4px!important}',

    /* --- 3) Banka / Kurulan-Alınan Malzeme tabloları: ORİJİNAL görünüm korunuyor (stil eklenmiyor) --- */

    /* --- 4) İŞİ KAPAT yerleşimi: TERMINAL BİLGİLERİ yarı yarıya + yanında İŞİ KAPAT --- */
    /* DİKKAT: display burada !important ile sabitlenmemeli - JS (refresh) açıp kapıyor */
    '#tdk-term{flex:1 1 0!important;min-width:0!important}',
    '#tdk-kapat{flex:1 1 0!important;min-width:0!important;height:46px!important;font-size:13px!important;align-items:center!important;justify-content:center!important}'
  ].join('\n');

  function put() {
    if (document.getElementById('tdk-style30-css') || !document.head) return;
    var st = jobStyle(); st.id = 'tdk-style30-css'; st.textContent = css; document.head.appendChild(st);
  }

  // The site's real checkboxes stay where they are. Their labels provide the visual switch.
  var materialInputs=[
    ['pwGenel','cb_malzemecihazharaketivarmı'],
    ['pwYrdMalzemeler','cb_yrdmalzeme_yok'],
    ['pwEksikAriza','cb_EksikArizali_yok']
  ];
  var materialCSS=[
    'input[data-tdk-material-v547]{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:0!important;clip-path:inset(50%)!important;overflow:hidden!important;white-space:nowrap!important}',
    'input[data-tdk-material-v547]+label{position:relative!important;cursor:pointer;display:flex!important;align-items:center!important;box-sizing:border-box!important;width:min(100%,380px)!important;min-height:46px!important;margin:5px 0 7px!important;padding:6px 72px 6px 10px!important;border:1px solid #4d4c43!important;border-radius:13px!important;background:#30302e!important;color:#f0eee6!important;font:800 13px/1.21 system-ui,sans-serif!important;letter-spacing:0!important;overflow-wrap:anywhere}',
    'input[data-tdk-material-v547]+label::before,input[data-tdk-material-v547]+label::after{content:""!important;display:block!important;position:absolute!important;top:50%!important;transform:translateY(-50%);box-sizing:border-box}',
    'input[data-tdk-material-v547]+label::before{width:54px!important;height:28px!important;right:9px!important;background:#46453f!important;border-radius:999px!important}',
    'input[data-tdk-material-v547]+label::after{width:23px!important;height:23px!important;right:37px!important;background:#fff!important;border-radius:50%!important;box-shadow:0 1px 4px #0006;transition:right .16s ease}',
    'input[data-tdk-material-v547]:checked+label{color:#c2f0d5!important}',
    'input[data-tdk-material-v547]:checked+label::before{background:#3f9b64!important}',
    'input[data-tdk-material-v547]:checked+label::after{right:12px!important}',
    'input[data-tdk-material-v547]:focus-visible+label{outline:2px solid #a6d3fb!important;outline-offset:2px!important}',
    'input[data-tdk-material-v547]:disabled+label{opacity:.55;cursor:default}',
    '@media(prefers-reduced-motion:reduce){input[data-tdk-material-v547]+label::after{transition:none}}'
  ].join('\n');
  function materialStyle(){if(document.getElementById('tdk-material-css-v547')||!document.head)return;var st=jobStyle();st.id='tdk-material-css-v547';st.textContent=materialCSS;document.head.appendChild(st);}
  function bigToggle() {
    materialStyle();
    var end=null;
    materialInputs.forEach(function(spec,i){
      var pane=document.getElementById(spec[0]), cb=document.getElementById(spec[1]);
      if(!pane||!cb||!pane.contains(cb)||cb.type!=='checkbox')return;
      var parent=cb.parentElement, lbl=cb.nextElementSibling;
      if(lbl&&lbl.tagName==='LABEL'&&lbl.htmlFor===cb.id&&!cb.hasAttribute('data-tdk-material-v547'))cb.setAttribute('data-tdk-material-v547','1');
      if(i===2)end=!!(parent&&parent.getClientRects().length&&getComputedStyle(parent).visibility==='visible');
    });
    var root=document.documentElement;
    if(end===null)root.removeAttribute('data-tdk-end');
    else if(root.getAttribute('data-tdk-end')!==(end?'1':'0'))root.setAttribute('data-tdk-end',end?'1':'0');
  }

  put();
  onStyle(materialStyle);
  onLayout(function () { put(); bigToggle(); });
})();

/* Bölüm 31 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/popupisemridetaypos|isemridetaypos|bankalar/i.test(location.pathname)) return;
  var base = 'background:#2a2033!important;' +
    'border:2px solid #a855f7!important;' +
    'color:#fff!important;' +
    'border-radius:10px!important;' +
    'padding:8px 18px!important;' +
    'font:800 14px/1.15 system-ui,sans-serif!important;' +
    'letter-spacing:.02em!important;' +
    'min-height:40px!important;' +
    'cursor:pointer!important;' +
    'text-shadow:0 1px 2px rgba(0,0,0,.45)!important;' +
    'box-shadow:0 0 0 1px rgba(168,85,247,.22),0 2px 8px rgba(0,0,0,.35)!important';
  var hover = 'background:#3a2a48!important;border-color:#c084fc!important;box-shadow:0 0 0 1px rgba(192,132,252,.45),0 3px 10px rgba(0,0,0,.4)!important';
  var css = [
    'input[value*="Ekle" i],input[type=button][value*="Ekle" i],input[type=submit][value*="Ekle" i],input[value*="Add" i],input[type=button][value*="Add" i],button[id*="Ekle" i],button[id*="Add" i],button[class*="ekle" i],a.rgAdd,a[id*="Ekle" i]{' + base + '}',
    'input[value*="Ekle" i]:hover,input[type=button][value*="Ekle" i]:hover,input[type=submit][value*="Ekle" i]:hover,input[value*="Add" i]:hover,button[id*="Ekle" i]:hover,button[id*="Add" i]:hover,a.rgAdd:hover,a[id*="Ekle" i]:hover{' + hover + '}',
    'a.rgAdd,a[id*="Ekle" i]{display:inline-flex!important;align-items:center!important;justify-content:center!important;text-decoration:none!important;box-sizing:border-box!important}',
    'input[value*="Ekle" i]:active,input[type=button][value*="Ekle" i]:active,input[value*="Add" i]:active,button[id*="Ekle" i]:active{transform:translateY(1px)!important}'
  ].join('\n');
  function put() {
    if (document.getElementById('tdk-ekle-css') || !document.head) return;
    var st = jobStyle(); st.id = 'tdk-ekle-css'; st.textContent = css; document.head.appendChild(st);
  }
  put();
  onLayout(put);
})();

/* Bölüm 32 */
(function () {
  'use strict';
  if (window.top !== window) return;
  var path = location.pathname;
  if (!/popupisemridetaypos|isemridetaypos|bankalar/i.test(path)) return;
  var BANKPOP = /bankalar/i.test(path);
  var P = 'html body ';
  var TB = P + 'table[data-tdk-btbl]';
  var RG = P + '.RadGrid';
  var NEUTRAL = 'background:#30302e!important;background-image:none!important;color:#f0eee6!important;border:1px solid #46453f!important;border-radius:10px!important;font:800 13px system-ui,sans-serif!important;min-height:40px!important;padding:8px 13px!important;cursor:pointer!important;box-shadow:0 2px 5px rgba(0,0,0,.25)!important';
  var INP = 'background:#1f1f1e!important;background-image:none!important;color:#f0eee6!important;border:1px solid #46453f!important;border-radius:9px!important;padding:7px 10px!important;font:700 13.5px system-ui,sans-serif!important;min-height:40px!important;box-sizing:border-box!important;-webkit-text-fill-color:#f0eee6!important';
  var css = [
    /* --- sayfa temeli --- */
    P + '{background:#262624!important;color:#f0eee6!important}',
    P + 'label,' + P + '.RadLabel,' + P + '.riLabel{color:#c9c6bd!important}',

    /* --- RadGrid / banka tabloları: kart görünümü --- */
    RG + ',' + RG + ' .rgMasterTable,' + TB + '{background:transparent!important;border:0!important}',
    RG + ' .rgMasterTable,' + TB + '{border-collapse:separate!important;border-spacing:0!important;width:100%!important;max-width:100%!important;background:#262624!important;background-image:none!important;border:1px solid #46453f!important;border-radius:16px!important;overflow:hidden!important;margin:10px 0!important;box-shadow:0 6px 18px rgba(0,0,0,.28)!important}',
    RG + ' .rgMasterTable th,' + TB + ' th,thead th{background:#30302e!important;background-image:none!important;color:#a6a49b!important;border:0!important;border-bottom:1px solid #46453f!important;padding:11px 10px!important;font:800 11.5px system-ui,sans-serif!important;letter-spacing:.06em!important;text-transform:uppercase!important;text-align:left!important;white-space:nowrap!important}',
    RG + ' .rgMasterTable td,' + TB + ' td{background:#262624!important;background-image:none!important;color:#f0eee6!important;border:0!important;border-bottom:1px solid #393936!important;padding:9px 10px!important;font:600 13px/1.35 system-ui,sans-serif!important;vertical-align:middle!important}',
    RG + ' .rgAltRow td,' + TB + ' tr:nth-child(even) td{background:#2a2a28!important}',
    RG + ' .rgMasterTable tr:last-child td,' + TB + ' tr:last-child td{border-bottom:0!important}',
    RG + ' .rgRow:hover td,' + RG + ' .rgAltRow:hover td,' + TB + ' tr:hover td{background:#30302e!important}',
    RG + ' .rgCommandRow td,' + RG + ' .rgCommandCell{background:#30302e!important;background-image:none!important;border-bottom:1px solid #46453f!important}',
    RG + ' .rgPager td,' + RG + ' .rgPagerTable td,' + RG + ' .rgInfoPart{background:transparent!important;background-image:none!important;color:#a6a49b!important;border:0!important;font:700 12px system-ui,sans-serif!important}',
    RG + ' .rgPager a,' + RG + ' .rgPager .rgCurrentPage{display:inline-block!important;background:#30302e!important;background-image:none!important;color:#f0eee6!important;border:1px solid #46453f!important;border-radius:8px!important;padding:4px 9px!important;margin:0 2px!important;text-decoration:none!important}',
    RG + ' .rgPager .rgCurrentPage{background:#d97757!important;border-color:#d97757!important;color:#fff!important}',
    RG + ' th a,' + RG + ' .rgHeader a{color:#a6a49b!important;text-decoration:none!important}',

    /* --- tablo içi form alanları --- */
    RG + ' input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=image]):not([type=button]):not([type=submit]),' +
      RG + ' select,' + RG + ' textarea,' +
      TB + ' input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=image]):not([type=button]):not([type=submit]),' +
      TB + ' select,' + TB + ' textarea{' + INP + '}',
    RG + ' input:focus,' + RG + ' select:focus,' + RG + ' textarea:focus,' + TB + ' input:focus,' + TB + ' select:focus{border-color:#d97757!important;outline:0!important;box-shadow:none!important}',
    TB + ' select option,' + RG + ' select option{background:#262624!important;color:#f0eee6!important}',

    /* --- tablo butonları --- */
    RG + ' input[type=button]:not([value*="Ekle" i]):not([value*="Add" i]):not([value*="Sil" i]),' + RG + ' input[type=submit]:not([value*="Ekle" i]):not([value*="Add" i]):not([value*="Sil" i]),' + RG + ' button{' + NEUTRAL + '}',
    RG + ' input[value*="Sil" i],' + RG + ' input[id*="Sil" i],' + RG + ' a[id*="Sil" i]{background:#b4584e!important;background-image:none!important;color:#fff!important;border:0!important;border-radius:10px!important;font:800 13px system-ui,sans-serif!important;min-height:40px!important;padding:8px 14px!important;cursor:pointer!important;box-shadow:0 2px 5px rgba(0,0,0,.3)!important}',
    RG + ' a.rgAdd,' + RG + ' a[id*="Ekle" i],' + RG + ' a[class*="Add"]{display:inline-flex!important;align-items:center!important;justify-content:center!important;background:#2a2033!important;background-image:none!important;border:2px solid #a855f7!important;border-radius:10px!important;color:#fff!important;font:800 14px system-ui,sans-serif!important;min-height:40px!important;padding:8px 18px!important;text-decoration:none!important}',

    /* --- TELERİK RADCOMBOBOX: kutu --- */
    P + '.RadComboBox{background:transparent!important;border:0!important;box-shadow:none!important;width:100%!important;max-width:100%!important}',
    P + '.RadComboBox .rcbTable{border-collapse:separate!important;border-spacing:0!important;width:100%!important;background:transparent!important}',
    P + '.RadComboBox .rcbInputCell{background:transparent!important;background-image:none!important;border:0!important;padding:0!important}',
    P + '.RadComboBox input.rcbInput,' + P + '.RadComboBox input.riTextBox{background:#1f1f1e!important;background-image:none!important;color:#f0eee6!important;border:1.5px solid #46453f!important;border-right:0!important;border-radius:12px 0 0 12px!important;padding:9px 12px!important;font:700 14px system-ui,sans-serif!important;height:46px!important;box-sizing:border-box!important;-webkit-text-fill-color:#f0eee6!important}',
    P + '.RadComboBox input.rcbInput:focus{border-color:#d97757!important;outline:0!important;box-shadow:none!important}',
    P + '.RadComboBox .rcbArrowCell,' + P + '.RadComboBox .rcbActionButton{background:#30302e!important;background-image:none!important;border:1.5px solid #46453f!important;border-left:0!important;border-radius:0 12px 12px 0!important;width:46px!important;padding:0!important}',
    P + '.RadComboBox .rcbArrowCell a,' + P + '.RadComboBox a.rcbActionButton{display:block!important;position:relative!important;width:100%!important;height:43px!important;background:#30302e!important;background-image:none!important;color:transparent!important;font-size:0!important;text-indent:0!important;overflow:hidden!important}',
    P + '.RadComboBox .rcbArrowCell a:after,' + P + '.RadComboBox a.rcbActionButton:after{content:""!important;position:absolute!important;left:50%!important;top:50%!important;width:9px!important;height:9px!important;margin:-6px 0 0 -5px!important;border-right:2.5px solid #f0eee6!important;border-bottom:2.5px solid #f0eee6!important;transform:rotate(45deg)!important}',

    /* --- TELERİK RADCOMBOBOX: açılır liste (okunurluk) --- */
    P + '.RadComboBoxDropDown,' + P + '.RadComboBoxDropDown_Default,' + P + '.rcbSlide{background:#edf5f0!important;background-image:none!important;border:1.5px solid #89aa9a!important;border-radius:14px!important;box-shadow:0 14px 40px rgba(23,56,39,.24)!important;padding:6px!important;overflow:hidden!important;color:#20362e!important}',
    P + '.RadComboBoxDropDown .rcbScroll,' + P + '.rcbSlide .rcbScroll{background:#edf5f0!important;background-image:none!important}',
    P + '.RadComboBoxDropDown .rcbList,' + P + '.rcbSlide .rcbList{background:#edf5f0!important;background-image:none!important;margin:0!important;padding:0!important;color:#f0eee6!important}',
    P + '.RadComboBoxDropDown .rcbItem,' + P + '.rcbSlide .rcbItem,' + P + '.RadComboBoxDropDown li,' + P + '.rcbSlide li{background:#edf5f0!important;background-image:none!important;color:#20362e!important;border:0!important;border-radius:9px!important;padding:11px 12px!important;margin:2px 0!important;font:600 14px/1.3 system-ui,sans-serif!important;cursor:pointer!important}',
    P + '.RadComboBoxDropDown .rcbItem *,' + P + '.rcbSlide .rcbItem *{background:transparent!important;background-image:none!important;color:inherit!important;font:inherit!important}',
    P + '.RadComboBoxDropDown .rcbHovered,' + P + '.RadComboBoxDropDown .rcbItem:hover,' + P + '.rcbSlide .rcbHovered,' + P + '.rcbSlide .rcbItem:hover{background:#d7eadf!important;color:#173526!important}',
    P + '.RadComboBoxDropDown .rcbSelected,' + P + '.rcbSlide .rcbSelected{background:#b9dfca!important;color:#173526!important}',
    P + '.RadComboBoxDropDown .rcbDisabled,' + P + '.rcbSlide .rcbDisabled{background:#e2ebe5!important;color:#829189!important}',
    P + '.RadComboBoxDropDown .rcbMoreResults,' + P + '.RadComboBoxDropDown .rcbMoreResults a,' + P + '.rcbSlide .rcbMoreResults,' + P + '.rcbSlide .rcbMoreResults a{display:block!important;background:#d7eadf!important;background-image:none!important;color:#20362e!important;border-radius:8px!important;padding:8px 10px!important;margin-top:4px!important;text-decoration:none!important;font:700 13px system-ui,sans-serif!important}',

    /* --- banka popup'ında kalan düz tablo hücreleri --- */
    TB + ' tr{background:transparent!important}',
    TB + ':not(.rgMasterTable) td:first-child{color:#c9c6bd!important}'
  ].join('\n');
  function put() {
    if (document.getElementById('tdk-banka2-css') || !document.head) return;
    var st = jobStyle(); st.id = 'tdk-banka2-css'; st.textContent = css; document.head.appendChild(st);
  }
  function fold(s) { return String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim(); }
  function nearBank(t) {
    var n = t, d = 0;
    while (n && n !== document.body && d < 6) {
      var idc = (n.id || '') + ' ' + (typeof n.className === 'string' ? n.className : '');
      if (/banka/i.test(idc)) return true;
      var pv = n.previousElementSibling;
      if (pv && /banka/.test(fold(pv.textContent))) return true;
      n = n.parentElement; d++;
    }
    return false;
  }
  function tag() {
    var els = document.querySelectorAll('table');
    for (var i = 0; i < els.length; i++) {
      var t = els[i];
      if (t.getAttribute('data-tdk-btbl')) continue;
      if (t.closest('[id^="tdk-"]')) continue;
      if (t.closest('.RadComboBox') || /rcbTable|riCalendar|RadCalendar/i.test(t.className)) continue;
      var inGrid = !!t.closest('.RadGrid');
      if (inGrid && !/rgMasterTable/.test(t.className)) continue;
      var data = t.rows && t.rows.length >= 2 && (t.querySelector('input,select,textarea,button,a') || t.querySelector('th'));
      var hit = false;
      if (BANKPOP) {
        if (inGrid || /rgMasterTable/i.test(t.className)) hit = true;
        else if (data && !t.closest('.controls-panel')) hit = true;
      } else {
        if (/rgMasterTable/i.test(t.className) && (nearBank(t) || /banka/.test(fold(t.textContent)))) hit = true;
        else if (data && /eski banka|yeni banka|banka adi|banka tipi|banka sube/.test(fold(t.textContent))) hit = true;
      }
      if (hit) t.setAttribute('data-tdk-btbl', '1');
    }
  }
  put(); tag();
  onLayout(function () { put(); tag(); });
})();

  // Keep Telerik option popups readable even when the main TEKNOSER styling toggle is OFF.
  (function restoreLightComboMenus(){
    if(!detailPopup)return;
    function paint(){
      var menus=Array.from(document.querySelectorAll('.rcbSlide,.RadComboBoxDropDown,.RadComboBoxDropDown_Default'));
      function put(el,name,value){if(el.style.getPropertyValue(name)!==value||el.style.getPropertyPriority(name)!=='important')el.style.setProperty(name,value,'important');}
      menus.forEach(function(menu){
        put(menu,'background-color','#edf5f0');put(menu,'background-image','none');put(menu,'color','#20362e');put(menu,'border-color','#89aa9a');
        menu.querySelectorAll('.rcbScroll,.rcbList,.rcbList ul,.rcbList ol').forEach(function(el){
          put(el,'background-color','#edf5f0');put(el,'background-image','none');put(el,'color','#20362e');
        });
        menu.querySelectorAll('li,.rcbItem,.rcbMoreResults').forEach(function(item){
          var selected=item.classList.contains('rcbSelected')||item.classList.contains('rcbHovered')||item.getAttribute('aria-selected')==='true';
          put(item,'background-color',selected?'#c3e3d1':'#edf5f0');put(item,'background-image','none');put(item,'color','#20362e');
          item.querySelectorAll('*').forEach(function(child){put(child,'background-color','transparent');put(child,'background-image','none');put(child,'color','#20362e');});
        });
      });
    }
    paint();
    if(document.body){
      var scheduled=false;
      activeObserver(function(records){
        if(scheduled||!records.some(function(r){var n=r.target.nodeType===1?r.target:r.target.parentElement;return n&&n.closest&&n.closest('.rcbSlide,.RadComboBoxDropDown,.RadComboBoxDropDown_Default')||Array.from(r.addedNodes||[]).some(function(a){return a.nodeType===1&&(a.matches('.rcbSlide,.RadComboBoxDropDown,.RadComboBoxDropDown_Default')||a.querySelector('.rcbSlide,.RadComboBoxDropDown,.RadComboBoxDropDown_Default'));});}))return;
        scheduled=true;requestAnimationFrame(function(){scheduled=false;paint();});
      }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','aria-selected']});
    }
    setInterval(paint,900);
  })();

}
/* v5.35 — İlk Durum Detay görünümü; yerel kayıt ve form davranışı değişmez. */
(function () {
  if (window.top !== window || !/\/(?:popup)?isemridetaypos\.aspx$/i.test(location.pathname) || !modeOn()) return;
  var ATTR='data-tdk-detail-v535', BOX='tdk-job-summary-v535', PINS='tdk-job-pins-v535', CALLS='tdk-job-calls-v535';
  var TAB='ctl00_ContentPlaceHolder1_RadTabPos', DD='ddlDurumDetay_pwDurumDetay';
  function fold(v) { return String(v || '').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(); }
  function value(el) { return el ? String(el.value == null ? el.textContent : el.value).replace(/\s+/g,' ').trim() : ''; }
  function node(tag, cls, txt) { var e=document.createElement(tag); if(cls)e.className=cls; if(txt != null)e.textContent=txt; return e; }
  function field(pane, ids) {
    for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e && pane.contains(e))return e;}
    return null;
  }
  function visible(e) { return !!(e && !e.hidden && e.getClientRects().length && getComputedStyle(e).visibility!=='hidden'); }
  function detail() {
    var dd=document.getElementById(DD), tab=document.getElementById(TAB);
    if(!dd)return null;
    var pane=dd.closest('#pwDurumDetay,.RadPageView,.rmpView');
    if(!pane||pane.id==='pwDosyalar')return null;
    var active=cockpitTabKind(tab), primary=cockpitPrimary(tab);
    if(active==='dosyalar'&&visible(document.getElementById('pwDosyalar'))&&
       (primary==='durum detay'||!primary))return {pane:pane,tab:tab,files:true};
    if(!visible(dd)||!visible(pane)||(active&&!/^durum detay/.test(active)))return null;
    return {pane:pane,tab:tab,files:false};
  }
  var parsedStorage={};
  function orderData(key) {
    try { var raw=localStorage.getItem(key)||'{}', old=parsedStorage[key]; if(!old||old.raw!==raw)old=parsedStorage[key]={raw:raw,data:JSON.parse(raw)||{}};return old.data; } catch(e){return {};}
  }
  function number() {
    var v='';new URLSearchParams(location.search).forEach(function(x,k){if(k.toLowerCase()==='bildirimno')v=x;});return v;
  }
  function phoneList(source,view) {
    var src=String(source||''), rx=/(^|[^\d])((?:(?:\+90|0090|90|0)[ \t().-]*)?\(?[2-5]\d{2}\)?[ \t.-]*\d{3}[ \t.-]*\d{2}[ \t.-]*\d{2})(?!\d)/g;
    var m,seen=new Set(),out=[],cursor=0;
    while((m=rx.exec(src))) {
      var start=m.index+m[1].length, prefix=fold(src.slice(Math.max(0,start-42),start));
      if(/(?:bildirim|seri|terminal|uye|is emri|is yeri)(?:[ \t]+(?:no|numara(?:si)?|kodu))?[ \t:=-]*$/.test(prefix))continue;
      var d=m[2].replace(/\D/g,'').replace(/^(?:0090|90|0)(?=[2-5]\d{9}$)/,'');
      if(!/^[2-5]\d{9}$/.test(d))continue;
      if(view){
        var before=src.slice(cursor,start),tel=/(?:^|[; \t]+)\bTEL(?:EFON)?\s*\d*\s*[:=]\s*$/i;
        if(tel.test(before)){
          view.text+=before.replace(tel,'');
          cursor=rx.lastIndex;
        }
      }
      if(seen.has(d))continue;
      seen.add(d);out.push('0'+d);
    }
    if(view){
      view.text+=src.slice(cursor);
      view.preview=view.text;
      if(cursor){
        view.text=view.text.replace(/^\s*;\s*|;\s*$/g,'').trim();
        var retained=phoneList(view.text);
        view.preview=[view.text].concat(out.filter(function(n){return !retained.includes(n);}).map(formatPhone)).filter(Boolean).join(' · ');
      }
    }
    return out;
  }
  function formatPhone(n){return n.replace(/^(\d{4})(\d{3})(\d{2})(\d{2})$/,'$1 $2 $3 $4');}
  function typeTone(v){
    var f=fold(v);return /kurulum/.test(f)?'#7a68ad':/ariza|degisim/.test(f)?'#5a82b8':/geri\s*alim/.test(f)?'#548f6b':'';
  }
  function mount(id, anchor, label) {
    var el=document.getElementById(id);
    if(!el){el=node('section');el.id=id;if(label)el.setAttribute('aria-label',label);}
    if(el.parentNode!==anchor.parentNode||!(el.compareDocumentPosition(anchor)&4))anchor.before(el);
    return el;
  }
  function fill(el,key,make){if(el.__tdkKey!==key){el.replaceChildren.apply(el,make());el.__tdkKey=key;}}
  function remove(id){var e=document.getElementById(id);if(e)e.remove();}
  // Telefon kutusu telefonda "İş emri bilgileri"nin dışında, hemen üstünde durur; kart yenilenince yeni numaralarla değişir, açık +1 açık kalır.
  function phonesOut(anchor){
    var top=document.getElementById('tdk-top'),out=document.getElementById('tdk-phones-out'),src=top&&top.querySelector('.tdk-phones-v544'),k=top&&top.getAttribute('data-k');
    if(src){
      if(!out){out=node('section');out.id='tdk-phones-out';out.setAttribute('aria-label','Telefonlar');}
      if(out.firstElementChild?.hasAttribute('data-ac')){src.setAttribute('data-ac','');src.querySelector('.ts-tt')?.setAttribute('aria-expanded','true');}
      out.replaceChildren(src);out.setAttribute('data-k',k);
    }else if(out&&(!top||out.getAttribute('data-k')!==k)){out.remove();out=null;}
    if(out&&anchor.nextElementSibling!==out)anchor.after(out);
    return out||anchor;
  }
  function phonesHome(){
    var top=document.getElementById('tdk-top'),out=document.getElementById('tdk-phones-out');if(!out)return;
    if(top&&out.firstElementChild&&out.getAttribute('data-k')===top.getAttribute('data-k')&&!top.querySelector('.tdk-phones-v544'))top.append(out.firstElementChild);
    out.remove();
  }
  // Native wrappers can carry inline !important; preserve that style for other tabs.
  var hiddenRows=new Map();
  function setHidden(rows){
    var next=new Set(rows);
    hiddenRows.forEach(function(original,row){
      if(next.has(row))return;
      if(row.style.getPropertyValue('display')==='none' && row.style.getPropertyPriority('display')==='important'){
        if(original[0])row.style.setProperty('display',original[0],original[1]);else row.style.removeProperty('display');
      }
      row.removeAttribute('data-tdk-duplicate-name');
      hiddenRows.delete(row);
    });
    next.forEach(function(row){
      if(!hiddenRows.has(row)){
        hiddenRows.set(row,[row.style.getPropertyValue('display'),row.style.getPropertyPriority('display')]);
        row.setAttribute('data-tdk-duplicate-name','1');
      }
      if(row.style.getPropertyValue('display')!=='none'||row.style.getPropertyPriority('display')!=='important')
        jobHide(row,'important');
    });
  }
  function duplicateRows(pane,firm,owner){
    var ids=(firm?['inputUyeIsYeriAdi','inputUyeIsYeriTicariAdi','input_uyeisyeri']:[]).concat(owner?['inputYetkili']:[]);
    var rows=[];
    ids.forEach(function(id){
      var f=field(pane,[id]), row=f&&f.closest('.controls-panel');
      if(!row || (!f.readOnly&&!f.disabled) || !value(f))return;
      if(fold(value(f))!==fold(id==='inputYetkili'?owner:firm))return;
      if(Array.from(row.querySelectorAll('input,select,textarea,button,a')).some(function(e){
          return e!==f && e.type!=='hidden' && !e.readOnly && !e.disabled;
      }))return;
      if(rows.indexOf(row)<0)rows.push(row);
    });
    return rows;
  }
  function cleanNotice(){
    Array.from(document.querySelectorAll('.tdk39-notice')).forEach(function(n){n.remove();});
    Array.from(document.querySelectorAll('.tdk39-bnrow')).forEach(function(r){r.classList.remove('tdk39-bnrow');});
    var c=document.getElementById('tdk-cihaz');if(c)c.removeAttribute('data-tdk39-model');
  }
  var movedRows=new Map();
  function restoreExtraRows(){
    movedRows.forEach(function(marker,row){
      if(marker.parentNode)marker.replaceWith(row);
    });
    movedRows.clear();
  }
  function descriptionSource(pane){
    var source=pane.querySelector('[id$="inputCagriAciklamasi" i],[id$="input_cagriaciklamasi" i]');
    var row=source?.closest('.controls-panel') || Array.from(pane.querySelectorAll('.controls-panel')).find(function(item){
      return /^(cagri |is emri )?aciklama(si)?\s*:?$/.test(fold(item.firstElementChild?.textContent));
    });
    if(!source && row)source=row.querySelector('textarea,input:not([type=hidden]),.tdk-df,.controls-items-panel')||row.children[1];
    return {row:row,source:source};
  }
  function renderDescription(pane,anchor,message,fromList,view){
    var card=document.getElementById('tdk-description');
    if(!card){
      card=node('details');
      card.id='tdk-description';
    }
    if(anchor && anchor!==pane && pane.contains(anchor) && anchor.nextElementSibling!==card)anchor.after(card);
    else if(!card.isConnected)pane.prepend(card);
    fill(card,JSON.stringify([message,fromList]),function(){
      var summary=node('summary');
      summary.append(node('strong','','Açıklama'),node('span','',view.preview||'Açıklama bilgisi bulunamadı.'));
      var content=[summary];
      if(view.text||!message)content.push(node('p','',view.text||'Açıklama bilgisi bulunamadı.'));
      if(fromList)content.push(node('small','','İş emri listesinden'));
      return content;
    });
    return card;
  }
  function renderMore(pane,extras,rows){
    var more=document.getElementById('tdk-client-more-v544');
    movedRows.forEach(function(marker,row){
      if(!marker.isConnected || !row.isConnected){
        marker.remove();row.remove();movedRows.delete(row);
      }
    });
    if(!extras.length && !rows.length){
      if(more)more.remove();
      return;
    }
    if(!more){
      more=node('details');more.id='tdk-client-more-v544';
      more.append(node('summary','','Diğer bilgiler'),node('div','tdk-extra-values'));
    }
    if(pane.lastElementChild!==more)pane.appendChild(more);
    rows.forEach(function(row){
      if(row.parentElement===more)return;
      var marker=document.createComment('TEKNOSER: ek bilgi');
      row.before(marker);movedRows.set(row,marker);
      more.insertBefore(row,more.lastElementChild);
    });
    fill(more.lastElementChild,JSON.stringify(extras),function(){
      return extras.map(function(pair){
        var block=node('div');
        block.append(node('small','',pair[0]),node('span','',pair[1]));
        return block;
      });
    });
  }
  function cleanDetailBody(){
    setHidden([]);remove(CALLS);cleanNotice();remove('tdk-description');restoreExtraRows();
    remove('tdk-status-label-v544');remove('tdk-client-more-v544');phonesHome();remove('tdk-info-more-v560');
  }
  function off(){
    document.documentElement.removeAttribute(ATTR);remove(BOX);remove(PINS);cleanDetailBody();
  }
  var detailUpdatePending=false,detailUpdateTimer=0;
  // Tam postback (ör. Durum Detay seçimi) sırasında görünüm sökülmesin: sayfa giderken eski arayüz bir an parlamasın.
  var detailLeaving=0,detailLeavingHard=false;
  window.addEventListener('beforeunload',function(){detailLeaving=Date.now();detailLeavingHard=true;},true);
  document.addEventListener('submit',function(){detailLeaving=Date.now();detailLeavingHard=true;},true);
  document.addEventListener('change',function(e){if(e.target&&(e.target.id===DD||(e.target.closest&&e.target.closest('#pwDurumDetay'))))detailLeaving=Date.now();},true);
  window.addEventListener('pageshow',function(){detailLeaving=0;detailLeavingHard=false;});
  function detailIsLeaving(){return !!detailLeaving&&(detailLeavingHard?Date.now()-detailLeaving<15000:Date.now()-detailLeaving<1500);}
  function detailRequestManager(){
    try{return window.Sys&&Sys.WebForms&&Sys.WebForms.PageRequestManager&&Sys.WebForms.PageRequestManager.getInstance();}catch(e){return null;}
  }
  function detailAsyncRequest(){
    var prm=detailRequestManager();
    try{return !!(prm&&typeof prm.get_isInAsyncPostBack==='function'&&prm.get_isInAsyncPostBack());}catch(e){return false;}
  }
  function holdDetailUpdate(){
    detailUpdatePending=true;clearTimeout(detailUpdateTimer);
    detailUpdateTimer=setTimeout(function(){detailUpdatePending=false;detailUpdateTimer=0;safePaint();},12000);
  }
  function finishDetailUpdate(){detailUpdatePending=false;clearTimeout(detailUpdateTimer);detailUpdateTimer=0;safePaint();}
  function bnRowOf(pane){
    var rows=pane.querySelectorAll('.controls-panel');
    var fieldNo=field(pane,['inputBildirimNo']);
    var exact=fieldNo && fieldNo.closest('.controls-panel');
    for(var i=0;i<rows.length;i++){
      var r=rows[i];if(r!==exact && !/^bildirim n/.test(fold((r.firstElementChild||{}).textContent)))continue;
      if(!Array.from(r.querySelectorAll('input,textarea,select,button,a,[contenteditable="true"]')).some(function(e){
        return e.type!=='hidden'&&!e.readOnly&&!e.disabled&&!e.matches('.tdk-cp,.tdk39-notice button');
      }))return r;
    }
    return null;
  }
  function styleOnce() {
    if(document.getElementById(BOX+'-css'))return;
    var D6='[data-tdk-duplicate-name]'.repeat(6);
    var R6='.tdk39-bnrow.tdk39-bnrow.tdk39-bnrow.tdk39-bnrow.tdk39-bnrow.tdk39-bnrow';
    var st=node('style'); st.id=BOX+'-css';
    st.textContent=
      'html['+ATTR+'] body .controls-panel'+D6+',html['+ATTR+'] [data-tdk-duplicate-name],html['+ATTR+'="pins"] #tdk-ids,html['+ATTR+'] #tdk-hdr:has(span){display:none!important}'+
      '#'+BOX+'{margin:8px 4px;padding:12px;background:#30302e;border:1px solid #46453f;border-radius:15px;color:#f0eee6;box-sizing:border-box}'+
      '#'+BOX+' h2{margin:7px 0 2px;color:#fff;font:800 18px/1.25 system-ui,sans-serif;overflow-wrap:anywhere}'+
      '#'+BOX+' .tdk35-auth{margin:3px 0;color:#c7d4e4;font:600 13px/1.3 system-ui,sans-serif}'+
      '#'+BOX+' .tdk35-chips{display:flex;flex-wrap:wrap;gap:6px}'+
      '#'+BOX+' .tdk35-chip{border:1px solid var(--tone,#5b5b54);border-radius:999px;background:#33332e;background:color-mix(in srgb,var(--tone,#555550) 36%,#202020);color:#fff;font:700 12px/1.2 system-ui,sans-serif;padding:4px 8px;overflow-wrap:anywhere}'+
      '#'+PINS+'{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;position:static;margin:5px 4px;padding:4px 0;background:#262624}'+
      '#'+PINS+' button{min-width:0;min-height:44px;display:grid;text-align:left;align-content:center;gap:1px;padding:4px 8px;border:1px solid #89643a;border-left:3px solid #f3b96d;border-radius:12px;background:#342b21;color:#ffd296;font:700 12px/1.12 system-ui,sans-serif}'+
      '#'+PINS+' button.tdk35-terminal{border-color:#476582;border-left-color:#85c5fb;background:#222f3e;color:#b8dfff}'+
      '#'+PINS+' strong{font:700 18px/1.18 ui-monospace,Consolas,monospace;letter-spacing:.025em;color:#fff;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}'+
      '#'+PINS+' button:focus-visible,#'+CALLS+' a:focus-visible{outline:2px solid #b8dfff;outline-offset:2px}'+
      '#'+CALLS+'{display:grid;gap:6px;margin:8px 0;width:100%}'+
      '#'+CALLS+' .tdk35-phone{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3px 6px 3px 10px;border-radius:10px;background:#242421;color:#f0eee6;font:700 14px system-ui,sans-serif}'+
      '#'+CALLS+' a{display:inline-flex;align-items:center;justify-content:center;min-width:64px;min-height:44px;padding:0 11px;border-radius:10px;background:#82cba7;color:#102f21;text-decoration:none;font:800 13px system-ui,sans-serif}'+
      'html['+ATTR+'] #'+BOX+'{margin:8px 4px 0;border-radius:14px 14px 0 0;border-bottom:0;padding-bottom:9px}'+
      'html['+ATTR+'] body #'+TAB+'#'+TAB+'#'+TAB+'{border:1px solid #46453f!important;border-width:0 1px!important;background:#30302e!important;border-radius:0!important;margin:0 4px!important;padding:0 8px 5px!important;box-sizing:border-box!important;box-shadow:none!important;width:auto!important;max-width:100%!important;overflow:visible!important}'+
      'html['+ATTR+'] #'+TAB+' .rtsUL{display:flex!important;gap:6px;margin:0!important;padding:0!important;width:100%!important;background:none!important;box-shadow:none!important}'+
      'html['+ATTR+'] #'+TAB+' .rtsLI{flex:1 1 0!important;min-width:0!important;width:0!important;float:none!important;margin:0!important;padding:0!important}'+
      'html['+ATTR+'] #'+TAB+' .rtsLink{display:flex!important;align-items:center;justify-content:center;text-align:center;min-height:42px!important;width:100%!important;min-width:0!important;margin:0!important;padding:4px!important;box-sizing:border-box!important;background:#343430!important;color:#f0eee6!important;border:1px solid #46453f!important;border-radius:10px!important;box-shadow:none!important}'+
      'html['+ATTR+'] #'+TAB+' :is(.rtsLink,.rtsTxt)::before,html['+ATTR+'] #'+TAB+' :is(.rtsLink,.rtsTxt)::after{content:none!important;display:none!important}'+
      'html['+ATTR+'] #'+TAB+' .rtsSelected .rtsLink,html['+ATTR+'] #'+TAB+' .rtsLink.rtsSelected{background:#df8a68!important;color:#1d1d1b!important;border-color:#df8a68!important;height:46px!important}'+
      'html['+ATTR+'] #'+TAB+' .rtsLink .rtsOut,html['+ATTR+'] #'+TAB+' .rtsLink .rtsIn,html['+ATTR+'] #'+TAB+' .rtsLink .rtsTxt{background:none!important;color:inherit!important;padding:0!important;min-width:0!important;font-size:13px!important;white-space:normal!important}'+
      'html['+ATTR+'] body #tdk-quick#tdk-quick{gap:0!important;margin:0 4px!important;padding:3px 8px 8px;box-sizing:border-box;background:#30302e;border:1px solid #46453f;border-top:0;border-radius:0 0 14px 14px;min-height:0!important;float:none!important}'+
      'html['+ATTR+'] body #tdk-quick>div:last-child{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px!important;align-items:stretch!important}'+
      'html['+ATTR+'] body #tdk-quick>div:last-child>button{width:100%!important;min-width:0!important;box-sizing:border-box!important;align-items:center;justify-content:center;height:52px!important;min-height:52px!important;padding:4px!important;border:1px solid #494842!important;border-radius:12px!important;font:800 14px/1.2 system-ui,sans-serif!important;letter-spacing:0!important;text-align:center;white-space:normal!important;box-shadow:none!important}'+
      'html['+ATTR+'] body #tdk-quick #tdk-term{grid-row:1;grid-column:1;background:#4478a3!important;color:#f5f1e9!important}'+
      'html['+ATTR+'] body #tdk-quick #tdk-term>span{display:block;max-width:9ch;margin-inline:auto}'+
      'html['+ATTR+'] body #tdk-quick #tdk-geri{grid-row:1;grid-column:2;background:#343430!important;color:#f5f1e9!important}'+
      'html['+ATTR+'] body #tdk-quick #tdk-ileri{grid-row:1;grid-column:3;background:#82cba7!important;color:#163026!important}'+
      'html['+ATTR+'] body #tdk-quick #tdk-kapat{grid-row:2;grid-column:1/-1}'+
      'html['+ATTR+'] body #tdk-quick button>span:has(svg){display:none!important}'+
      'html['+ATTR+'] #pwDurumDetay .tdk-wrap{row-gap:4px!important}'+
      'html['+ATTR+'] #pwDurumDetay #'+DD+'#'+DD+'{border-radius:10px!important;min-height:44px!important;height:auto!important;padding:8px 12px!important;font-size:14px!important;box-shadow:none!important}'+
      'html['+ATTR+'] #pwDurumDetay #'+DD+'#'+DD+':not([data-tdk-st="ok"]):not([data-tdk-st="wait"]):not([data-tdk-st="bad"]){background:#343430!important;color:#f5f1e9!important;border-color:#494842!important}'+
      'html['+ATTR+'] #pwDurumDetay .tdk-wrap .tdk39-bnrow{background:#363631!important;border-radius:10px!important;padding:7px 9px!important}'+
      'html['+ATTR+'] #pwDurumDetay .tdk-wrap .tdk-desc{background:#363631!important;border-radius:10px!important;padding:7px 9px!important}'+
      'html['+ATTR+'] #pwDurumDetay .tdk-desc .tdk-df.tdk-df.tdk-df.tdk-df.tdk-df.tdk-df:not(textarea){background:none!important;border:0!important;min-height:0!important;padding:4px 0!important;font-size:14px!important}'+
      'html['+ATTR+'] .tdk39-bnrow'+R6+'>*:not(.tdk39-notice){display:none!important}'+
      'html['+ATTR+'] .tdk39-bnrow'+R6+'>.tdk39-notice{display:flex!important;align-items:center;justify-content:space-between;gap:8px;width:100%;margin:0!important}'+
      '.tdk39-notice small{display:block;color:#a6a49b;font:800 11px/1.2 system-ui,sans-serif;letter-spacing:.06em}'+
      '.tdk39-notice p{margin:3px 0 0;color:#f0eee6;font:700 16px/1.25 system-ui,sans-serif;overflow-wrap:anywhere}'+
      '.tdk39-notice button{flex:none;min-width:88px;min-height:44px;padding:0 12px;border:1px solid #d97757;border-radius:12px;background:#262624;color:#d97757;font:800 13px system-ui,sans-serif;cursor:pointer}'+
      '.tdk39-notice button:focus-visible,#tdk-client-more-v544 summary:focus-visible{outline:2px solid #b8dfff;outline-offset:2px}'+
      'html['+ATTR+'] #pwDurumDetay #tdk-client-more-v544{box-sizing:border-box;width:100%;padding:9px;border:1px solid #46453f;background:#363631;border-radius:10px}'+
      'html['+ATTR+'] #pwDurumDetay [data-tdk-sticker-v544]{display:none!important}'+
      'html['+ATTR+'] #pwDurumDetay .controls-panel:has(>'+ '#tdk-status-label-v544)>#tdk-status-label-v544{display:block!important;margin:0 0 4px!important;color:#f0eee6!important;letter-spacing:0!important;font:650 14px system-ui!important;text-transform:none!important}'+
      'html['+ATTR+'] #pwDurumDetay #'+DD+'#'+DD+'{min-height:51px!important}'+
      'html['+ATTR+'] #pwDurumDetay #tdk-call{display:none!important}';
    document.head.appendChild(st);
  }
  function paint(){
    var tabState=detail();
    if(!tabState){
      if(document.documentElement.hasAttribute(ATTR)&&modeOn()&&(detailUpdatePending||detailAsyncRequest()||detailIsLeaving()))return;
      off();return;
    }
    styleOnce();
    var pane=tabState.pane, tab=tabState.tab, key=value(field(pane,['inputBildirimNo']))||number(), info=orderData('tdk_ids')[key]||{};
    var records=orderData('isemri_v1'), order=Object.keys(records).map(function(k){return records[k];}).find(function(o){return o && String(o.no)===key && key;})||{};
    var firmField=field(pane,['inputUyeIsYeriAdi','inputUyeIsYeriTicariAdi','input_uyeisyeri']);
    var firm=value(firmField)||String(order.isy||'').trim();
    var owner=value(field(pane,['inputYetkili']));
    var editableOwner=value(field(pane,['input_yetkili']));
    if(!owner && editableOwner && !/^(?:kase|seciniz|yok|-)$/i.test(fold(editableOwner)))owner=editableOwner;
    if(/^(?:kase|seciniz|yok|-)$/i.test(fold(owner)))owner='';
    var u0=String(info.u||value(field(pane,['inputUyeIsYeriNo','input_uyeisyeri_no']))||'').trim();
    var t0=String(info.t||value(field(pane,['inputTerminalNo','inputTerminalNumarasi','input_terminalno','inputTerminal']))||'').trim();
    var nativeHdr=document.getElementById('tdk-hdr');
    var chips=nativeHdr?Array.from(nativeHdr.querySelectorAll('span')).map(function(e){return {v:value(e),c:e.style.getPropertyValue('--bk')};}).filter(function(x){return x.v;}):[];
    var type=String(order.tip||'').trim();
    if(!type) {var found=chips.find(function(x){return typeTone(x.v);});type=found?found.v:'';}
    var typeColor=typeTone(type);
    chips=chips.filter(function(x,i){return (i===0||x.v===key) && !typeTone(x.v);});
    var seen={};[firm,owner,u0,t0].forEach(function(v){if(v)seen[fold(v)]=1;});
    chips=chips.filter(function(x){return !seen[fold(x.v)];});
    if(key&&!chips.some(function(x){return x.v===key;}))chips.push({v:key,c:''});
    if(typeColor)chips.push({v:type,c:typeColor});
    var summaryAnchor=tab && tab.parentNode && !/^(TABLE|TBODY|TR)$/.test(tab.parentElement.tagName)?tab:(pane.firstElementChild||pane);
    var mobileSummary=!tabState.files && matchMedia('(max-width: 768px)').matches;
    var q0=document.getElementById('tdk-quick'),box;
    if(mobileSummary){
      box=document.getElementById(BOX)||node("section");
      if(!box.id){box.id=BOX;box.setAttribute("aria-label","İş emri özeti");}
    }else if(q0&&q0.isConnected&&q0.parentElement&&!/^(TABLE|TBODY|TR)$/.test(q0.parentElement.tagName)){
      box=document.getElementById(BOX);if(!box){box=node('section');box.id=BOX;box.setAttribute('aria-label','İş emri özeti');}
      var pa=document.getElementById(PINS);if(!pa||pa.previousElementSibling!==q0)pa=q0;
      if(pa.nextElementSibling!==box)pa.after(box);
    }else box=mount(BOX,summaryAnchor,'İş emri özeti');
    fill(box,JSON.stringify([firm,owner,chips]),function(){
      var out=[], line=node('div','tdk35-chips');
      chips.forEach(function(x){var chip=node('span','tdk35-chip',x.v);if(/^#[0-9a-f]{6}$/i.test(x.c))chip.style.setProperty('--tone',x.c);line.appendChild(chip);});
      if(line.children.length)out.push(line);
      if(firm)out.unshift(node('h2','tdk35-name',firm));
      if(owner)out.push(node('div','tdk35-auth','Yetkili: '+owner));
      return out;
    });
    var legacyIds=document.getElementById('tdk-ids');
    var u=String(info.u||order.uno||value(field(pane,['inputUyeIsYeriNo','input_uyeisyeri_no']))||'').trim();
    var t=String(info.t||order.trm||value(field(pane,['inputTerminalNo','inputTerminalNumarasi','input_terminalno','inputTerminal']))||'').trim();
    if(legacyIds) Array.from(legacyIds.querySelectorAll('button')).forEach(function(b){
      var label=b.querySelector('span');if(!label)return;var val=value(b).replace(value(label),'').trim();
      if(/trm|terminal/.test(fold(value(label))))t=t||val;else if(/uye|isyeri/.test(fold(value(label))))u=u||val;
    });
    var multi=pane.closest('.RadMultiPage,[id$="RMPsapscreen"]')||pane;
    var pinAnchor=multi.parentElement && !/^(TABLE|TBODY|TR)$/.test(multi.parentElement.tagName)?multi:(pane.firstElementChild||pane);
    if(u||t){
      var quick=document.getElementById('tdk-quick'),pins=document.getElementById(PINS);
      if(quick && quick.parentElement && !/^(TABLE|TBODY|TR)$/.test(quick.parentElement.tagName)){
        if(!pins){pins=node('section');pins.id=PINS;pins.setAttribute('aria-label','Sabit iş emri bilgileri');}
        if(quick.nextElementSibling!==pins)quick.after(pins);
      }else pins=mount(PINS,pinAnchor,'Sabit iş emri bilgileri');
      fill(pins,JSON.stringify([u,t]),function(){
        return [['Üye işyeri no',u,'tdk35-member'],['Terminal no',t,'tdk35-terminal']].filter(function(x){return x[1];}).map(function(x){
          var b=node('button',x[2]);b.type='button';b.title='Kopyalamak için dokun';b.append(node('span','',x[0]),node('strong','',x[1]));
          b.addEventListener('click',function(e){e.preventDefault();(window.__tdkCopyPin||(window.__tdkCopyPin=function(b,t){var done=function(){b.setAttribute('data-tdk-copied','');clearTimeout(b.__cpT);b.__cpT=setTimeout(function(){b.removeAttribute('data-tdk-copied');},1500);};var fb=function(){var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;left:-999px;top:0;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(x){}a.remove();done();};try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fb);else fb();}catch(x){fb();}}))(b,x[1]);});
          return b;
        });
      });
      var tn=document.getElementById('tdk-topnav'),ph=tn?Math.round(tn.getBoundingClientRect().height):0;
      if(pins.style.top!==ph+'px')pins.style.top=ph+'px';
    }else remove(PINS);
    var flag=(u&&t)||((u||t)&&(!legacyIds||legacyIds.children.length<=1))?'pins':'detail';
    if(document.documentElement.getAttribute(ATTR)!==flag)document.documentElement.setAttribute(ATTR,flag);
    if(tabState.files){cleanDetailBody();return;}
    var duplicates=duplicateRows(pane,firm,owner);
    var ddEl=document.getElementById(DD), ddRow=ddEl&&ddEl.closest('.controls-panel');
    if(ddRow&&!document.getElementById('tdk-status-label-v544')){
      var label=node('label','','Durum Detay');label.id='tdk-status-label-v544';label.htmlFor=DD;ddRow.prepend(label);
      // Düğmeler görünürken etikete dokunmak gizli seçiciyi açmasın.
      label.addEventListener('click',function(e){if(document.getElementById('ts-durum'))e.preventDefault();});
    }
    Array.from(pane.querySelectorAll('button,a,input[type="button"]')).forEach(function(x){
      if(fold(x.value||x.textContent).replace(/\s+/g,' ')!=='sticker birak')return;
      x.setAttribute('data-tdk-sticker-v544','1');
      var row=x.closest('.controls-panel');
      if(row&&/^sticker birak:?$/.test(fold((row.firstElementChild||{}).textContent))&&
        !Array.from(row.querySelectorAll('input:not([type="hidden"]),select,button,a,textarea')).some(function(e){return e!==x;}))duplicates.push(row);
    });
    var ce=field(pane,['inputMusteri','inputMusteriKodu','input_musteri']), cr=ce&&ce.closest('.controls-panel');
    if(!cr)cr=Array.from(pane.querySelectorAll('.controls-panel')).find(function(r){
      return /^musteri\s*:?$/.test(fold((r.firstElementChild||{}).textContent));
    });
    if(cr && !Array.from(cr.querySelectorAll('a,button,input:not([type="hidden"]),textarea,select,[contenteditable="true"]')).some(function(e){return !e.readOnly&&!e.disabled;})){
      var cv=value(ce||cr.querySelector('input:not([type="hidden"]),textarea,.controls-items-panel'));
      if(cv){
        duplicates.push(cr);
      }
    }
    var devCard=document.getElementById('tdk-cihaz');
    var nativeDevice=field(pane,['inputCihaz']);
    var mirrors=[
      [field(pane,['inputUyeIsYeriNo','input_uyeisyeri_no']),u],
      [field(pane,['inputTerminalNo','inputTerminalNumarasi','input_terminalno','inputTerminal']),t],
      [nativeDevice,devCard && pane.contains(devCard) ? devCard.getAttribute('data-raw') : '']
    ];
    mirrors.forEach(function(m){
      var f=m[0],row=f&&f.closest('.controls-panel');
      if(!row||!m[1]||fold(value(f))!==fold(m[1])||(!f.readOnly&&!f.disabled))return;
      if(Array.from(row.querySelectorAll('input,textarea,select,button,a,[contenteditable="true"]')).some(function(e){
        return e!==f&&e.type!=='hidden'&&!e.readOnly&&!e.disabled;
      }))return;
      if(duplicates.indexOf(row)<0)duplicates.push(row);
    });
    var extras=[], extraRows=[];
    var description=descriptionSource(pane);
    var nativeText=value(description.source);
    var message=nativeText || String(order.ac||'').trim();
    if(description.row && !description.row.querySelector('textarea:enabled:not([readonly]),input:enabled:not([readonly]):not([type=hidden]),select:enabled,button,a')){
      duplicates.push(description.row);
    }
    if(cv)extras.push(['Müşteri',cv]);
    pane.querySelectorAll('.controls-panel').forEach(function(row){
      var caption=row.firstElementChild?.textContent.trim().replace(/\s*:\s*$/,'')||'';
      if(/^(bildirilen ariza neden|randevu tarih|randevu neden|randevu sebeb|teknisyen not)/.test(fold(caption)) || row.querySelector('[id$="input_teknisyennotu" i]')){
        extraRows.push(row);
        return;
      }
      if(!/^(puan|super puan|super puan bitis tarihi|yeni pos modeli|subeden mi|uye isyeri numarasi|tckn\/vkn\/vdairesi|musteri cagri no.*|banka sube.*|sube kod.*|banka kod.*|oncelik|proje|ticari ad.*|uye isyeri ticari adi)$/.test(fold(caption)))return;
      if(row.querySelector('a,button,textarea:not([readonly]):enabled,input:not([type=hidden]):not([readonly]):enabled,select:enabled'))return;
      var control=row.querySelector('input:not([type=hidden]),textarea,select,.controls-items-panel');
      var content=value(control?.selectedOptions?.[0]||control||row.lastElementChild);
      if(content && content.replace(/\s*:\s*$/,'')!==caption && !extras.some(function(pair){return pair[0]===caption && pair[1]===content;}))extras.push([caption,content]);
      if(content && content!==caption)duplicates.push(row);
    });
    setHidden(duplicates);
    var bnRow=bnRowOf(pane);
    if(bnRow){
      bnRow.querySelector(':scope>.tdk-cp')?.remove();
      var bnField=bnRow.querySelector('input:not([type=hidden]),textarea'),no=value(bnField)||key;
      if(!bnRow.classList.contains('tdk39-bnrow'))bnRow.classList.add('tdk39-bnrow');
      var nr=bnRow.querySelector(':scope>.tdk39-notice');
      if(!nr){nr=node('div','tdk39-notice');bnRow.appendChild(nr);}
      fill(nr,no,function(){
        var left=node('div'),b=node('button','','Kopyala');
        left.append(node('small','','Bildirim no'),node('p','',no));
        b.type='button';b.setAttribute('aria-label','Bildirim numarasını kopyala');
        b.addEventListener('click',function(){copyJobText(no,function(ok){b.textContent=ok?'Kopyalandı ✓':'Kopyalanamadı';setTimeout(function(){b.textContent='Kopyala';},1500);});});
        return [left,b];
      });
    }else cleanNotice();
    var descAnchor=devCard && pane.contains(devCard) ? devCard : ddRow||ddEl?.parentElement;
    if(mobileSummary){
      if(descAnchor && descAnchor!==pane && pane.contains(descAnchor)){
        if(descAnchor.nextElementSibling!==box)descAnchor.after(box);
      }else if(pane.firstElementChild!==box)pane.prepend(box);
      // Durum, cihaz ve firma açık kalır; kalan bilgiler tek açılır bölümün altında toplanır.
      var infoMore=document.getElementById('tdk-info-more-v560');
      if(!infoMore){
        infoMore=node('details');infoMore.id='tdk-info-more-v560';
        infoMore.append(node('summary','','İş emri bilgileri'));
        infoMore.open=document.documentElement.hasAttribute('data-ts-info-open');
        infoMore.addEventListener('toggle',function(){document.documentElement.toggleAttribute('data-ts-info-open',infoMore.open);});
      }
      // Açıklama dışarıda, firma kutusunun altında ve kapalı (iki satır önizleme); "İş emri bilgileri" onun altında.
      descAnchor=box;
      var dEl=document.getElementById('tdk-description');
      var afterDesc=dEl&&dEl.previousElementSibling===box?dEl:box;
      afterDesc=phonesOut(afterDesc);
      if(afterDesc.nextElementSibling!==infoMore)afterDesc.after(infoMore);
    }else{phonesHome();remove('tdk-info-more-v560');}
    var view={text:''},nums=phoneList(message,view);
    var descRow=renderDescription(pane,descAnchor,message,!nativeText && !!message,view);
    if(nums.length){
      var calls=document.getElementById(CALLS);
      if(!calls){calls=node('section');calls.id=CALLS;calls.setAttribute('aria-label','Açıklamadaki telefon numaraları');}
      if(calls.parentNode!==descRow)descRow.appendChild(calls);
      fill(calls,JSON.stringify(nums),function(){return nums.map(function(n){
        var row=node('div','tdk35-phone'), label=node('span','',formatPhone(n));
        var a=node('a','','Ara');a.href='tel:+90'+n.slice(1);a.setAttribute('aria-label',label.textContent+' numarasını ara');row.append(label,a);return row;
      });});
    }else remove(CALLS);

    renderMore(pane,extras,extraRows);
  }
  bootStyle(styleOnce);
  function safePaint(){try{paint();}catch(e){if(!detailIsLeaving())off();}}
  function queueDetailPaint(){
    if(queueDetailPaint.queued||layoutFrame)return;queueDetailPaint.queued=true;
    var run=function(){queueDetailPaint.queued=false;if(!layoutFrame)safePaint();};
    if(typeof window.requestAnimationFrame==='function')window.requestAnimationFrame(run);else setTimeout(run,0);
  }
  function boot(){
    safePaint();
    document.addEventListener('input',function(e){if(e.target && /^(input_yetkili|inputYetkili|inputCagriAciklamasi)$/.test(e.target.id))safePaint();});
    document.addEventListener('change',function(e){if(e.target&&e.target.id===DD&&document.documentElement.hasAttribute(ATTR))holdDetailUpdate();},true);
    var prm=detailRequestManager();
    if(prm){
      if(typeof prm.add_beginRequest==='function')prm.add_beginRequest(function(){holdDetailUpdate();});
      if(typeof prm.add_pageLoaded==='function')prm.add_pageLoaded(queueDetailPaint);
      if(typeof prm.add_endRequest==='function')prm.add_endRequest(finishDetailUpdate);
    }
    var relevant='#'+DD+',#'+TAB+',#pwDurumDetay,#pwDosyalar,.RadMultiPage,[id$="RMPsapscreen"]';
    var observer=activeObserver(function(changes){
      var hit=changes.some(function(c){
        if(!tsChanged(c))return false;
        var target=c.target.nodeType===1?c.target:c.target.parentElement;
        // Saniyede bir yenilenen kalan süre yazısı bütün ekranı yeniden çizdirmesin.
        if(target?.closest?.('#tdk-sla'))return false;
        if(target&&target.closest&&target.closest(relevant))return true;
        return Array.from(c.addedNodes).concat(Array.from(c.removedNodes)).some(function(n){
          return n.nodeType===1&&(n.matches(relevant)||n.querySelector(relevant));
        });
      });
      if(hit)queueDetailPaint();
    });
    if(document.body)observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['style','class','hidden','aria-hidden']});
    onLayout(safePaint);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

/* Genel adımı — ilk adımla ortak görünüm, orijinal kontroller korunur. */
(function () {
  'use strict';
  if(window.top!==window || !/\/(?:popup)?isemridetaypos\.aspx$/i.test(location.pathname) || !modeOn())return;
  var attr='data-tdk-genel-v543', moved=null;
  function id(v){return document.getElementById(v);}
  function show(e){return !!(e&&!e.hidden&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible');}
  var css=[
    'body #tdk-hdr#tdk-hdr{padding:9px 8px!important;background:#30302e!important;border:1px solid #46453f!important;border-bottom:0!important;border-radius:14px 14px 0 0!important;margin:8px 4px 0!important;width:auto!important;min-width:0!important;max-width:none!important}',
    'body #tdk-hdr span{background:#383832!important;border-color:#56564e!important;color:#f5f1e9!important;font:750 11px/1.25 system-ui!important;padding:3px 7px!important}',
    'body #tdk-hdr span:first-child{background:var(--bk,#4478a3)!important;border-color:var(--bk,#4478a3)!important;color:white!important}',
    'body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos{border:1px solid #46453f!important;border-width:0 1px!important;background:#30302e!important;border-radius:0!important;margin:0 4px!important;padding:0 8px 5px!important;box-sizing:border-box!important;box-shadow:none!important;width:auto!important;max-width:100%!important;overflow:visible!important}',
    '#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL{display:flex!important;gap:7px;margin:0!important;padding:0!important;width:100%!important;background:transparent!important;box-shadow:none!important}',
    '#ctl00_ContentPlaceHolder1_RadTabPos .rtsLI{flex:1 1 0!important;min-width:0!important;width:0!important;float:none!important;margin:0!important;padding:0!important}',
    '#ctl00_ContentPlaceHolder1_RadTabPos .rtsLink{display:flex!important;align-items:center;justify-content:center;text-align:center;height:44px!important;width:100%!important;min-width:0!important;margin:0!important;padding:4px!important;box-sizing:border-box!important;background:#343430!important;color:#f5f1e9!important;border:1px solid #46453f!important;border-radius:12px!important;box-shadow:none!important}',
    '#ctl00_ContentPlaceHolder1_RadTabPos :is(.rtsSelected .rtsLink,.rtsLink.rtsSelected){background:#df8a68!important;color:#1d1d1b!important;border-color:#df8a68!important}',
    '#ctl00_ContentPlaceHolder1_RadTabPos .rtsLink :is(.rtsOut,.rtsIn,.rtsTxt){background:none!important;color:inherit!important;padding:0!important;height:auto!important;line-height:1.2!important;min-width:0!important;font:800 14px/1.2 system-ui!important;white-space:normal!important}',
    '#ctl00_ContentPlaceHolder1_RadTabPos :is(.rtsLink,.rtsTxt)::before{content:none!important}',
    'body #tdk-quick#tdk-quick{gap:0!important;margin:0 4px!important;padding:3px 8px 8px;box-sizing:border-box;background:#30302e;border:1px solid #46453f;border-top:0;border-radius:0 0 14px 14px;min-height:0!important}',
    'body #tdk-quick>div:last-child{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px!important;align-items:stretch!important}',
    'body #tdk-quick>div:last-child>button{width:100%!important;min-width:0!important;box-sizing:border-box!important;align-items:center;justify-content:center;height:52px!important;min-height:52px!important;padding:4px!important;border:1px solid #494842!important;border-radius:12px!important;font:800 14px/1.2 system-ui,sans-serif!important;letter-spacing:0!important;text-align:center;white-space:normal!important;box-shadow:none!important}',
    'body #tdk-quick #tdk-term{grid-row:1;grid-column:1;background:#4478a3!important;color:#f5f1e9!important}',
    'body #tdk-quick #tdk-term>span{display:block;max-width:9ch;margin-inline:auto}',
    'body #tdk-quick #tdk-geri{grid-row:1;grid-column:2;background:#343430!important;color:#f5f1e9!important}',
    'body #tdk-quick #tdk-ileri{grid-row:1;grid-column:3;background:#82cba7!important;color:#163026!important}',
    'body #tdk-quick #tdk-kapat{grid-row:2;grid-column:1/-1}',
    'body #tdk-quick#tdk-quick>div>#tdk-kapat{min-height:58px!important;font-size:17px!important}',
    '#pwGenel input[id="cb_malzemecihazharaketivarmı"][data-tdk-material-v547]+label{width:100%!important;max-width:none!important;min-height:54px!important}',
    '#pwGenel .controls-panel:has(input[id="cb_malzemecihazharaketivarmı"]){width:100%!important;max-width:100%!important;flex-basis:100%!important;grid-column:1/-1}',
    '#tdk-quick button>span:has(svg){display:none!important}',
    'body #tdk-ids#tdk-ids[data-tdk-genel-pins]{position:static;z-index:auto;margin:5px 4px;padding:4px 0;background:#262624;gap:8px!important}',
    'body #tdk-ids#tdk-ids[data-tdk-genel-pins]>button{display:grid!important;justify-content:start!important;align-content:center!important;text-align:left!important;height:auto!important;min-height:44px!important;padding:4px 8px!important;border:1px solid #89643a!important;border-left:3px solid #f3b96d!important;border-radius:12px!important;background:#342b21!important;color:white!important;font:700 18px/1.13 ui-monospace,Consolas,monospace!important;overflow-wrap:anywhere}',
    'body #tdk-ids#tdk-ids[data-tdk-genel-pins]>button>span{display:block;color:#ffd296!important;font:700 11px/1.13 system-ui!important}',
    'body #tdk-ids#tdk-ids[data-tdk-genel-pins]>button[data-tdk-pin-type="terminal"]{border-color:#476582!important;border-left-color:#85c5fb!important;background:#222f3e!important}',
    'body #tdk-ids#tdk-ids[data-tdk-genel-pins]>button[data-tdk-pin-type="terminal"]>span{color:#b8dfff!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]{display:flex!important;flex-wrap:wrap!important;align-items:flex-start!important;gap:3px 8px!important;padding:5px 8px 6px!important;box-sizing:border-box!important;margin:6px 4px!important;max-width:none!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>.controls-panel.controls-panel{flex:0 0 100%!important;width:100%!important;min-width:0!important;margin:0!important;padding:2px 0 3px!important;box-sizing:border-box!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>.controls-panel.controls-panel[data-tdk-genel-half]{flex:0 0 calc(50% - 4px)!important;width:calc(50% - 4px)!important;min-width:0!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>.controls-panel.controls-panel>label:first-child,#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>.controls-panel.controls-panel>div:first-child:not(.controls-items-panel){font-size:10px!important;margin:0 0 3px!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"] .RadPicker,#pwGenel [id="sapscreenpanel_container_RMPsapscreen"] .controls-items-panel,#pwGenel [id="sapscreenpanel_container_RMPsapscreen"] .rcTable{max-width:100%!important;width:100%!important;box-sizing:border-box!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"] .rcTable td:first-child{width:100%!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"] :is(input[type="text"]:not(.rdfd),select,.riSingle,.RadInput){min-height:44px!important;height:44px!important;font-size:14px!important;box-sizing:border-box!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"] textarea{min-height:54px!important;height:60px!important;font-size:14px!important;resize:vertical}',
    '#pwGenel #tdk-saatgir{height:auto!important;min-height:42px!important;margin:5px 0 0!important;padding:5px!important;font-size:12px!important;white-space:normal!important}',
    // Yan yana alanlar (saatler, faaliyet/ulaşıldı): etiket üstte sabit yükseklikte, kutu altta tam genişlik; iç içe geçmez.
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>.controls-panel.controls-panel:is([data-tdk-genel-half],[data-job-pair]){display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:3px!important;grid-column:auto/span 1!important;width:auto!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>.controls-panel.controls-panel:is([data-tdk-genel-half],[data-job-pair])>*{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;float:none!important;margin:0!important;flex:none!important;position:static!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>.controls-panel.controls-panel:is([data-tdk-genel-half],[data-job-pair])>:first-child{display:flex!important;align-items:flex-end!important;height:30px!important;overflow:hidden!important;font:700 11px/1.2 system-ui!important;white-space:normal!important;overflow-wrap:anywhere!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>.controls-panel.controls-panel:is([data-tdk-genel-half],[data-job-pair])>:first-child *{display:inline!important;width:auto!important;font:inherit!important;white-space:normal!important}',
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>.controls-panel.controls-panel:is([data-tdk-genel-half],[data-job-pair]) :is(.RadPicker,.RadComboBox,.riSingle,select,input[type="text"]:not(.rdfd)){width:100%!important;max-width:100%!important;min-width:0!important}',
    // Seçim kutusunda tek ok (yerel ok kapalı, tek çizgi ok).
    '#pwGenel#pwGenel#pwGenel [id="sapscreenpanel_container_RMPsapscreen"] select:not([multiple]){-webkit-appearance:none!important;appearance:none!important;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23c9d6d0\' stroke-width=\'2.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 10px center!important;background-size:16px!important;padding-right:32px!important;text-overflow:ellipsis}',
    '#pwGenel#pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen>.controls-panel[data-ts-clock][data-tdk-genel-half]{max-width:none!important;flex:0 0 calc(50% - 4px)!important}',
    // Tarih alanı yoksa saatlerin altına yerleşir.
    '#pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>#tdk-saatgir#tdk-saatgir{flex:0 0 100%!important;width:100%!important;max-width:none!important;min-height:44px!important;margin:4px 0 2px!important;padding:6px 12px!important;border-radius:12px!important;font:700 14px/1.2 system-ui!important}'
  ].map(function(s){return 'html['+attr+'] '+s.replace(/,(?=#pwGenel)/g,',html['+attr+'] ');}).join('\n');
  function clear(){
    document.documentElement.removeAttribute(attr);
    if(moved){
      if(moved.ids.parentNode===moved.quick.parentNode&&moved.quick.isConnected)moved.quick.append(moved.ids);
      moved.ids.removeAttribute('data-tdk-genel-pins');
      moved.ids.style.removeProperty('--tdk-genel-sticky');
      moved=null;
    }
  }
  function paint(){
    var pane=id('pwGenel'), tab=id('ctl00_ContentPlaceHolder1_RadTabPos'), detail=id('pwDurumDetay');
    var active=tab&&tab.querySelector('.rtsSelected,[aria-selected="true"]');
    var current=cockpitTabKind(tab), primary=cockpitPrimary(tab);
    var onFiles=current==='dosyalar'&&show(id('pwDosyalar'));
    if(!tab||(onFiles&&(primary==='durum detay'||(!primary&&id('ddlDurumDetay_pwDurumDetay'))))||
       show(detail)||(current==='durum detay'&&!onFiles)||
       (!onFiles&&!show(pane)&&(!current||current==='dosyalar'||/^harita/.test(current)))){clear();return;}
    if(!id('tdk-genel-v543-css')){
      var style=jobStyle();style.id='tdk-genel-v543-css';style.textContent=css;document.head.appendChild(style);
    }
    document.documentElement.setAttribute(attr,'1');
    if(show(pane)){
    bankOptions(pane);
      var row=function(key){var f=id(key),r=f&&f.closest('.controls-panel');return r&&pane.contains(r)?r:null;};
      const panels=Array.from(pane.querySelectorAll('.controls-panel'));
      var reach=panels.slice().reverse().find(function(r){
        return r.querySelector('select,.RadComboBox')&&/isyeri.*sahib.*ulas/.test(authFold(r.querySelector('label')?.textContent||r.textContent).replace(/[^a-z]/g,''));
      });
      var pair=function(a,b){
        if(!a||!b||a===b||a.parentNode!==b.parentNode||!show(a)||!show(b))return;
        for(const r of [a,b])if(!r.hasAttribute('data-tdk-genel-half'))r.setAttribute('data-tdk-genel-half','1');
        if(a.nextElementSibling!==b){
          var active=document.activeElement;if(!b.contains(active))a.after(b);
        }
      };
      // Uzun işyeri adını tarih alanıyla aynı satıra sıkıştırma.
      var endTime=row('ctl00_ContentPlaceHolder1_time_islembitissaati_dateInput')||row('ctl00_ContentPlaceHolder1_time_islembitissaati');
      var startTime=row('ctl00_ContentPlaceHolder1_time_islembaslamasaati_dateInput')||row('ctl00_ContentPlaceHolder1_time_islembaslamasaati');
      if(endTime&&startTime&&endTime!==startTime&&endTime.parentNode===startTime.parentNode){
        endTime.dataset.tsClock='end';startTime.dataset.tsClock='start';
        if(startTime.nextElementSibling===endTime&&!endTime.contains(document.activeElement))startTime.before(endTime);
        pair(endTime,startTime);
        const trigger=id('tdk-saatgir');
        const date=startTime.parentElement.querySelector(':scope > .controls-panel:has([id*="date_islemtarihi"])');
        const anchor=date&&show(date)?date:startTime;
        if(trigger&&anchor.nextElementSibling!==trigger&&!trigger.contains(document.activeElement))anchor.after(trigger);
      }
      const bank=row('ddl_mudahale_edilen_banka')||pane.querySelector('[id$="ddl_mudahale_edilen_banka"]')?.closest('.controls-panel');
      const sector=row('ddlPosSector')||panels.find(r=>r.querySelector('select,.RadComboBox')&&/^faaliyetalani/.test(authFold(r.firstElementChild?.textContent||'').replace(/[^a-z]/g,'')));
      if(bank&&sector&&bank!==sector&&bank.parentNode===sector.parentNode&&show(bank)&&show(sector)){
        pair(bank,sector);
        for(const r of [bank,sector])if(!r.hasAttribute('data-job-bank-pair'))r.dataset.jobBankPair='';
      }
      reach=id('divissahip')||reach;
      const owner=row('input_yetkili')||pane.querySelector('[id$="input_yetkili"]')?.closest('.controls-panel');
      if(owner&&reach&&owner.parentNode!==reach.parentNode&&!reach.contains(owner)&&!owner.contains(reach)){let box=reach;while(box.parentNode&&box.parentNode!==owner.parentNode&&pane.contains(box.parentNode))box=box.parentNode;if(box.parentNode===owner.parentNode&&!box.contains(owner)&&box.querySelectorAll('select,input:not([type=hidden]),textarea').length<=2)reach=box;}
      if(owner&&reach&&owner!==reach&&show(reach)&&owner.parentNode===reach.parentNode&&!reach.contains(owner)&&!owner.contains(reach)){
        for(const r of [owner,reach])if(!r.hasAttribute('data-job-pair'))r.dataset.jobPair='';
        if(owner.nextElementSibling!==reach&&!reach.contains(document.activeElement))owner.after(reach);
      }
      panels.forEach(r=>{
        const label=authFold(r.firstElementChild?.textContent).replace(/[^a-z]/g,'');
        if(/^(uyeisyeri|uyeisyeriadi|uyeisyeriticariadi)$/.test(label)&&!r.querySelector('select,button,textarea'))r.dataset.jobCompany='';
      });
    }
    var quick=id('tdk-quick'), pins=id('tdk-ids');
    if(!quick||!pins||!pins.children.length)return;
    if(moved && moved.ids!==pins)clear();
    let anchor=quick;
    while(anchor.nextElementSibling?.matches('#tdk-job-pins-v535,#tdk-job-summary-v535'))anchor=anchor.nextElementSibling;
    if(quick.parentNode&&!/^(TABLE|TBODY|TR)$/.test(quick.parentNode.tagName)&&anchor.nextElementSibling!==pins)anchor.after(pins);
    moved={ids:pins,quick:quick};
    pins.setAttribute('data-tdk-genel-pins','1');
    var top=id('tdk-topnav'), height=top?Math.round(top.getBoundingClientRect().height):0;
    pins.style.setProperty('--tdk-genel-sticky',height+'px');
    Array.from(pins.children).forEach(function(b){
      var label=b.querySelector('span');if(!label)return;
      if(/^(trm|terminal(?: no)?)$/i.test(label.textContent.trim())){
        b.setAttribute('data-tdk-pin-type','terminal');
        if(label.textContent!=='Terminal no')label.textContent='Terminal no';
      }else if(label.textContent!=='Üye işyeri no')label.textContent='Üye işyeri no';
    });
  }
    function bankOptions(pane){
      const main=pane.querySelector('select[id$="ddl_mudahale_edilen_banka"]');
      const choose=main&&authFold(main.selectedOptions[0]?.textContent)==='diger';
      const other=Array.from(pane.querySelectorAll('select')).find(s=>s!==main&&(/diger.*bank|bank.*diger/.test(authFold(s.id))||/diger bankalar/.test(authFold(s.closest('.controls-panel')?.firstElementChild?.textContent))));
      const prev=pane.querySelector('.ts-bank-picks');
      if(!choose||!other||!other.options.length||!other.getClientRects().length){prev?.remove();pane.querySelector('.ts-bank-cur')?.remove();return;}
      let box=prev;
      if(!box||box.field!==other){
        prev?.remove();box=document.createElement('div');box.className='ts-bank-picks';box.field=other;
        box.setAttribute('role','group');box.setAttribute('aria-label','Diğer bankalar');other.after(box);
      }
      const key=JSON.stringify(Array.from(other.options,o=>[o.text,o.hidden]));
      if(box.key!==key){
        box.key=key;box.replaceChildren();
        Array.from(other.options).forEach((opt,i)=>{
          if(opt.hidden||!opt.text.trim())return;
          const b=document.createElement('button');b.type='button';b.textContent=opt.text;b.dataset.index=i;
          b.onclick=()=>{if(other.disabled||opt.disabled||opt.closest('optgroup:disabled')||other.options[i]!==opt)return;
            if(other.multiple)opt.selected=!opt.selected;else if(other.selectedIndex===i)return;else other.selectedIndex=i;
            other.dispatchEvent(new Event('input',{bubbles:true}));other.dispatchEvent(new Event('change',{bubbles:true}));bankOptions(pane);};
          box.append(b);
        });
      }
      const BKC={GAR:'#00a65a',ISB:'#0b5cad',VAK:'#9c6b00',VKF:'#9c6b00',AKB:'#e31e24',YKB:'#2b3990',YK:'#0072aa',FNS:'#7b2d8b',QNB:'#7b2d8b',DEN:'#00a3e0',ZRT:'#e30613',ZKB:'#c8102e',HALK:'#d71920',HLK:'#d71920',TEB:'#006b63',ING:'#ff6200',KVT:'#00843d',ALB:'#c8102e',SEK:'#00599c',ODE:'#7a1b3e',FIB:'#e00034',VAKTL:'#25477b',EMK:'#5c2d91',TFK:'#1f6f43'};
      const NM={GAR:'Garanti BBVA',ISB:'İş Bankası',VAKTL:'Vakıf Katılım',VAK:'VakıfBank',AKB:'Akbank',YKB:'Yapı Kredi',FNS:'QNB Finansbank',DEN:'DenizBank',ZRT:'Ziraat Bankası',HALK:'Halkbank',TEB:'TEB'};
      const code=t=>String(t||'').trim().toLocaleUpperCase('tr').replace(/İ/g,'I').replace(/Ş/g,'S').replace(/^(VAKTL|VKT|VAK(?:IF)?[ _-]*KAT).*$/,'VAKTL');
      for(const b of box.querySelectorAll('button')){const c=BKC[code(b.textContent)];if(c&&b.style.getPropertyValue('--bk')!==c)b.style.setProperty('--bk',c);}
      const chosen=Array.from(other.selectedOptions).filter(o=>o.value&&!/^(seciniz|secim)/.test(authFold(o.text)));
      let cur=box.previousElementSibling?.classList?.contains('ts-bank-cur')?box.previousElementSibling:null;
      if(!cur){cur=document.createElement('div');cur.className='ts-bank-cur';cur.setAttribute('aria-live','polite');box.before(cur);}
      const ctext=chosen.length?chosen.map(o=>NM[code(o.text)]||o.text.trim()).join(', '):'';
      const cc=chosen.length===1?BKC[code(chosen[0].text)]||'':'';
      if(cur.dataset.t!==ctext+cc){cur.dataset.t=ctext+cc;cur.textContent=ctext?'Seçili banka: '+ctext:'Banka seçilmedi';cur.toggleAttribute('data-empty',!ctext);cc?cur.style.setProperty('--bk',cc):cur.style.removeProperty('--bk');}
      for(const b of box.children){const o=other.options[b.dataset.index];b.disabled=other.disabled||o.disabled||!!o.closest('optgroup:disabled');b.setAttribute('aria-pressed',String(o.selected));}
    }
    document.addEventListener('change',e=>{const p=e.target.closest?.('#pwGenel');if(p&&modeOn()&&e.target.tagName==='SELECT')bankOptions(p);});
  function safe(){try{paint();}catch(e){clear();}}
  function boot(){safe();onLayout(safe);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();


(function bankStageCards() {
  if (!detailPopup || !modeOn()) return;
  var css=[
    '#pwBankalar[data-tdk-bank-stage]{margin:8px 5px 24px!important;padding:10px!important;max-width:calc(100% - 10px)!important;background:#292927;border:1px solid #484840;border-radius:15px;box-sizing:border-box}',
    '#pwBankalar[data-tdk-bank-stage] > .header-pos[data-tdk-bank-title]{position:static!important;display:block!important;width:auto!important;height:auto!important;min-height:0!important;margin:12px 0 5px!important;padding:8px 10px!important;border-radius:9px!important;background:#353530!important;color:#f3eee4!important;font:800 13px/1.25 system-ui!important;box-sizing:border-box}',
    '#pwBankalar[data-tdk-bank-stage] > .header-pos[data-tdk-bank-title="new"]{color:#b7eed0!important;background:#293e35!important}',
    '#pwBankalar[data-tdk-bank-stage] > .header-pos[data-tdk-bank-title="old"]{color:#ffd0c8!important;background:#492e2d!important;border-left:4px solid #d97869!important}',
    '#pwBankalar[data-tdk-bank-stage] > .header-pos[data-tdk-bank-title="old"]{margin-bottom:10px!important}',
    '#pwBankalar[data-tdk-bank-stage] > .header-pos[data-tdk-bank-title="new"]{margin-top:18px!important}',
    '#pwBankalar tr[data-tdk-bank-row] > td[data-tdk-bank-cell="Banka tipi"]{max-width:112px!important}',
    '#pwBankalar tr[data-tdk-bank-row] > td[data-tdk-bank-cell="Banka tipi"] :is(.RadComboBox,.RadInput,select,input[type=text]){width:min(100%,104px)!important;max-width:104px!important;min-height:38px!important;height:38px!important}',

    '#pwBankalar #btn_banka_ekle{min-height:44px!important;width:auto!important;max-width:100%!important;padding:0 18px!important;margin:0 0 4px!important;border:1px solid #82c9a3!important;border-radius:10px!important;background:#82c9a3!important;color:#142b21!important;font:800 14px system-ui!important}',
    '#pwBankalar [data-tdk-bank-grid]{height:auto!important;min-height:0!important;width:100%!important;border:0!important;background:none!important;overflow:visible!important}',
    '#pwBankalar [data-tdk-bank-grid] :is(.rgDataDiv,.rgHeaderDiv){height:auto!important;min-height:0!important;max-height:none!important;width:100%!important;max-width:100%!important;overflow:visible!important;background:transparent!important}',
    '#pwBankalar [data-tdk-bank-grid] .rgHeaderDiv{position:absolute!important;clip-path:inset(50%);width:1px!important;height:1px!important;pointer-events:none}',
    '#pwBankalar [data-tdk-bank-grid] table.rgMasterTable{display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;table-layout:auto!important;background:transparent!important;border:0!important}',
    '#pwBankalar [data-tdk-bank-grid] table.rgMasterTable > colgroup{display:none!important}',
    '#pwBankalar [data-tdk-bank-grid] table.rgMasterTable > thead{position:absolute!important;clip-path:inset(50%);width:1px!important;height:1px!important;overflow:hidden!important;pointer-events:none}',
    '#pwBankalar [data-tdk-bank-grid] table.rgMasterTable > tbody{display:grid!important;gap:7px!important;width:100%!important}',
    '#pwBankalar tr[data-tdk-bank-row]{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 9px!important;width:100%!important;margin:0!important;padding:8px!important;background:#2f2f2b!important;color:#f6f2ea!important;border:1px solid #484840!important;border-radius:11px!important;box-sizing:border-box}',
    '#pwBankalar tr[data-tdk-bank-row="new"]{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 112px!important}',
    '#pwBankalar tr[data-tdk-bank-row] > td[data-tdk-bank-cell]{display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;width:auto!important;min-width:0!important;max-width:100%!important;gap:4px!important;margin:0!important;padding:4px 6px!important;border:0!important;background:transparent!important;color:#f6f2ea!important;font:700 14px/1.3 system-ui!important;overflow:visible!important;overflow-wrap:anywhere!important;text-align:left!important;box-sizing:border-box}',
    '#pwBankalar [data-tdk-bank-cell]:not([data-tdk-bank-cell="Sil"])::before{content:attr(data-tdk-bank-cell)!important;color:#c4c1b5!important;font:700 11px/1.2 system-ui!important;text-transform:none!important;letter-spacing:.1px}',
    '#pwBankalar [data-tdk-bank-row="new"] > [data-tdk-bank-cell="Banka"]{grid-column:1/3!important;grid-row:1!important}',
    '#pwBankalar [data-tdk-bank-row="new"] > [data-tdk-bank-cell="Banka tipi"]{grid-column:3!important;grid-row:2!important}',
    '#pwBankalar [data-tdk-bank-row="new"] > [data-tdk-bank-cell="Üye işyeri no"]{grid-column:1!important;grid-row:2!important}',
    '#pwBankalar [data-tdk-bank-row="new"] > [data-tdk-bank-cell="Terminal no"]{grid-column:2!important;grid-row:2!important}',
    '#pwBankalar [data-tdk-bank-row="old"] > [data-tdk-bank-cell="Banka"]{grid-column:1!important;grid-row:1!important}',
    '#pwBankalar [data-tdk-bank-row="old"] > [data-tdk-bank-cell="Banka tipi"]{grid-column:2!important;grid-row:1!important}',
    '#pwBankalar [data-tdk-bank-row="old"] > [data-tdk-bank-cell="Üye işyeri no"]{grid-column:1!important;grid-row:2!important}',
    '#pwBankalar [data-tdk-bank-row="old"] > [data-tdk-bank-cell="Terminal no"]{grid-column:2!important;grid-row:2!important}',
    '#pwBankalar [data-tdk-bank-cell="Sil"]{grid-column:3;grid-row:1;justify-self:end;align-self:center}',
    '#pwBankalar [data-tdk-bank-cell="Sil"] :is(a,button,input:not([type=hidden])){min-height:44px!important;min-width:49px!important;display:inline-flex!important;justify-content:center;align-items:center;padding:0 8px!important;color:#fff!important;background:#a95048!important;border:1px solid #c16c62!important;border-radius:9px!important;box-sizing:border-box;text-decoration:none}',
    '#pwBankalar [data-tdk-bank-cell]:not([data-tdk-bank-cell="Sil"]) :is(.RadComboBox,.RadInput,input[type=text],select){width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box}',
    '#pwBankalar [data-tdk-bank-cell] :is(input[type=text],select){min-height:44px!important}',
    '#pwBankalar :is(#btn_banka_ekle,input,select,button,a):focus-visible{outline:2px solid #b3e2ff!important;outline-offset:2px}',
    // Banka renkleri (Banka ekle penceresindeki kartlarla aynı): sol şerit, hafif renkli zemin, üstte bankanın tam adı.
    'html body #pwBankalar#pwBankalar#pwBankalar tr[data-tdk-bank-row][data-tdk-bk]{border-left:6px solid var(--bk)!important;background:color-mix(in srgb,var(--bk) 14%,#2f2f2b)!important}',
    'html[data-ts-theme=light] body #pwBankalar#pwBankalar#pwBankalar tr[data-tdk-bank-row][data-tdk-bk]{background:color-mix(in srgb,var(--bk) 9%,#ffffff)!important;border-left-color:var(--bk)!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar tr[data-tdk-bk]>[data-tdk-bank-cell="Banka"]::before{content:attr(data-tdk-bk-name)!important;color:color-mix(in srgb,var(--bk) 55%,#ffffff)!important;-webkit-text-fill-color:currentColor!important}',
    'html[data-ts-theme=light] body #pwBankalar#pwBankalar#pwBankalar tr[data-tdk-bk]>[data-tdk-bank-cell="Banka"]::before{color:color-mix(in srgb,var(--bk) 75%,#000000)!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar tr[data-tdk-bk]>[data-tdk-bank-cell="Banka"]{font-weight:900!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar tr[data-tdk-bank-row]>td[data-tdk-bank-cell="Banka tipi"] :is(.RadComboBox,.rcbInner,table,tbody,tr,td,div,span){background:transparent!important;border-color:transparent!important;box-shadow:none!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar tr[data-tdk-bank-row]>td[data-tdk-bank-cell="Banka tipi"] :is(select,input[type=text]){width:100%!important;max-width:none!important;height:44px!important;min-height:44px!important;box-sizing:border-box!important;border:1px solid #466070!important;border-radius:10px!important;background-color:#141f26!important;color:#eaf5fb!important;font:700 15px system-ui!important;padding:0 8px!important}',
    'html[data-ts-theme=light] body #pwBankalar#pwBankalar#pwBankalar#pwBankalar tr[data-tdk-bank-row]>td[data-tdk-bank-cell="Banka tipi"] :is(select,input[type=text]){background-color:#fff!important;color:#17332e!important;border-color:#9fcdb6!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar tr[data-tdk-bank-row]>td[data-tdk-bank-cell="Banka tipi"]{max-width:none!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title]{cursor:pointer!important;display:flex!important;align-items:center;justify-content:space-between;min-height:44px!important;box-sizing:border-box!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title]::after{content:attr(data-ts-count) "  ▾";font:700 12px system-ui;opacity:.85;white-space:pre}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title][data-ts-open]::after{content:attr(data-ts-count) "  ▴"}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title]:not([data-ts-open])+[data-tdk-bank-grid]{display:none!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title]:not([data-ts-open])+[data-tdk-bank-grid]+hr,html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title]:not([data-ts-open])+hr{display:none!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title][data-ts-open]{position:fixed!important;left:10px!important;right:10px!important;top:9vh!important;z-index:2147483001!important;margin:0!important;border-radius:14px 14px 0 0!important;box-shadow:0 -2px 0 #9ae4c5!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title][data-ts-open]+[data-tdk-bank-grid]{display:block!important;position:fixed!important;left:10px!important;right:10px!important;top:calc(9vh + 44px)!important;max-height:calc(82vh - 44px)!important;overflow:auto!important;overscroll-behavior:contain;z-index:2147483001!important;margin:0!important;padding:8px!important;box-sizing:border-box!important;background:#1b2529!important;border-radius:0 0 14px 14px!important;box-shadow:0 18px 40px #000a!important}',
    'html[data-ts-theme=light] body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title][data-ts-open]+[data-tdk-bank-grid]{background:#f4f8f6!important;box-shadow:0 18px 40px #0e1a1455!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.ts-bk-shade{display:none}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar:has(>[data-ts-open])>.ts-bk-shade{display:block!important;position:fixed!important;inset:0!important;z-index:2147483000!important;background:#0e1a14aa!important}'
,
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title]{min-height:52px!important;padding:0 10px 0 14px!important;border-radius:12px!important;font:800 15px system-ui!important;letter-spacing:.3px;box-shadow:0 2px 6px #0004!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title][data-tdk-bank-title=old]{background:#5a2f2c!important;color:#ffe1db!important;border:1px solid #d97869!important;border-left:6px solid #d97869!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title][data-tdk-bank-title=new]{background:#1f5240!important;color:#dffbee!important;border:1px solid #7fe3b4!important;border-left:6px solid #7fe3b4!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title]::after{content:attr(data-ts-count) "   Göster ›"!important;padding:8px 12px!important;border-radius:999px!important;background:#ffffff22!important;border:1px solid currentColor!important;font:800 13px system-ui!important;opacity:1!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title][data-ts-open]::after{content:attr(data-ts-count) "   Kapat ✕"!important}',
    'html[data-ts-theme=light] body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title][data-tdk-bank-title=old]{background:#fde8e4!important;color:#8a2c20!important;border-color:#e3a197!important;border-left-color:#c8503f!important;box-shadow:0 2px 6px #8a2c2022!important}',
    'html[data-ts-theme=light] body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title][data-tdk-bank-title=new]{background:#dff3e8!important;color:#0b5d40!important;border-color:#8fd0b0!important;border-left-color:#1f8a5c!important;box-shadow:0 2px 6px #0b5d4022!important}',
    'html[data-ts-theme=light] body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title]::after{background:#ffffffcc!important}',
    'html body #pwBankalar#pwBankalar#pwBankalar#pwBankalar>.header-pos[data-tdk-bank-title]:active{transform:scale(.985)}'
  ].join('\n');
  var TDK_BK={'İŞB':['İş Bankası','#0b5cad'],'ISB':['İş Bankası','#0b5cad'],'GAR':['Garanti BBVA','#00a65a'],'DEN':['DenizBank','#00a3e0'],'ZKB':['Ziraat Katılım','#c8102e'],'FNS':['QNB Finansbank','#7b2d8b'],'QNB':['QNB','#7b2d8b'],'ZRT':['Ziraat Bankası','#e30613'],'YKB':['Yapı Kredi','#2b3990'],'YK':['Yurtiçi Kargo','#0072aa'],'AKB':['Akbank','#e31e24'],'VAK':['VakıfBank','#9c6b00'],'VKF':['VakıfBank','#9c6b00'],'HALK':['Halkbank','#d71920'],'HLK':['Halkbank','#d71920'],'TEB':['TEB','#006b63'],'ING':['ING','#ff6200'],'KVT':['Kuveyt Türk','#00843d'],'KUV':['Kuveyt Türk','#00843d'],'HSBC':['HSBC','#db0011'],'ALB':['Albaraka','#c8102e'],'ODE':['Odeabank','#7a1b3e'],'SEK':['Şekerbank','#00599c'],'FIB':['Fibabanka','#e00034'],'VAKTL':['Vakıf Katılım','#25477b'],'EMK':['Emlak Katılım','#5c2d91'],'TFK':['Türkiye Finans','#1f6f43']};
  function bankColor(row){
    var cell=row.querySelector('[data-tdk-bank-cell="Banka"]');if(!cell)return;
    var inp=cell.querySelector('input[type=text],select');
    var code=((inp&&inp.value)||cell.textContent||'').replace(/\s+/g,'').toLocaleUpperCase('tr');
    var bk=/^(VAKTL|VKT|VAK(?:[Iİ]F)?KAT)/.test(code)?TDK_BK.VAKTL:TDK_BK[code]||TDK_BK[code.slice(0,3)]||null;
    if(!bk){row.removeAttribute('data-tdk-bk');return;}
    set(row,'data-tdk-bk',code);set(cell,'data-tdk-bk-name',bk[0]);
    if(row.style.getPropertyValue('--bk')!==bk[1])row.style.setProperty('--bk',bk[1]);
    // Renk satırın kendi stiline yazılır: sayfadaki diğer kurallar bastıramasın.
    var light=document.documentElement.dataset.tsTheme==='light';
    var bg='color-mix(in srgb,'+bk[1]+' '+(light?'10%,#ffffff':'16%,#232a2e')+')';
    if(row.dataset.tsBkApplied!==bg||row.style.getPropertyPriority('background')!=='important'){
      row.dataset.tsBkApplied=bg;
      row.style.setProperty('background',bg,'important');
      row.style.setProperty('border-left','6px solid '+bk[1],'important');
      Array.from(row.cells).forEach(function(td){td.style.setProperty('background','transparent','important');});
    }
  }
  function set(el,k,v){if(el.getAttribute(k)!==v)el.setAttribute(k,v);}
  // Banka ekleme formu kısa karttır (kullanıcı seçimi B, 2026-12-27). Sitenin kutuları yerinde kalır, yalnız dizilişi değişir;
  // dört alanla iki düğmeden biri tanınmazsa form sitedeki gibi bırakılır.
  var BF={banka:/^banka( adi)?$/,tip:/^banka tipi$/,isyeri:/^(uye )?is ?yeri no$/,terminal:/^terminal no$/},
    BF_AD={banka:'Banka',tip:'Banka tipi',isyeri:'İş yeri no',terminal:'Terminal no'},BF_HEP=['banka','tip','isyeri','terminal','ekle','cik'];
  var sade=function(t){return authFold(t).replace(/[:*\u00a0]/g,' ').replace(/\s+/g,' ').trim();};
  var bfBos=function(t){return !t||/^(yeni )?banka ekle(me)?$/.test(t)||Object.keys(BF).some(function(a){return BF[a].test(t);});};
  function bfEtiket(e,pane){
    for(;e&&e!==pane;e=e.parentElement)for(var y=e.previousSibling;y;y=y.previousSibling){
      if(y.nodeType!==3&&(y.nodeType!==1||y.matches('script,style,.ts-bfo,.tdk-status-trigger')))continue;
      var t=sade(y.textContent);if(t)return t;
    }
    return '';
  }
  function bfRenk(t){
    var c=String(t||'').replace(/\s+/g,'').toLocaleUpperCase('tr'),r=/^(VAKTL|VKT|VAK(?:[Iİ]F)?KAT)/.test(c)?TDK_BK.VAKTL:TDK_BK[c];if(r)return{ad:r[0],renk:r[1],kod:r[0]!==String(t).trim()};
    var f=sade(t).replace(/ /g,''),en='';
    Object.keys(TDK_BK).forEach(function(k){var a=authFold(TDK_BK[k][0]).replace(/ /g,''),q=a.replace(/(bankasi|bank|bbva)$/,'');if(q.length<4)q=a;if(q.length>en.length&&f.includes(q)){en=q;r=TDK_BK[k];}});
    return r?{ad:r[0],renk:r[1]}:null;
  }
  function bfYap(yer,ad,etiket,yazi){
    var o=yer.previousElementSibling;while(o&&!(o.matches('.ts-bfo')&&o.dataset.y===ad))o=o.previousElementSibling;
    if(!o){o=document.createElement(etiket);o.className='ts-bfo';o.dataset.y=ad;if(yazi)o.textContent=yazi;yer.before(o);}
    return o;
  }
  function bfSil(pane){
    if(!pane.hasAttribute('data-ts-bfac'))return;
    pane.removeAttribute('data-ts-bfac');pane.querySelectorAll('.ts-bfo,#ts-bf-banka,#ts-bf-tip').forEach(function(e){e.remove();});
    pane.querySelectorAll('[data-ts-bfk],[data-ts-bfa]').forEach(function(e){e.removeAttribute('data-ts-bfk');e.removeAttribute('data-ts-bfa');e.classList.remove('tdk-native-status');});
  }
  function bankaForm(pane){
    var kutu={},ok=true,k=null;
    pane.querySelectorAll('select,input[type=text],.RadComboBox').forEach(function(x){
      if(x.closest('.RadGrid')||x.matches('.rcbInput'))return;
      var t=bfEtiket(x,pane);for(var a in BF)if(BF[a].test(t)){if(kutu[a])ok=false;kutu[a]=x;}
    });
    pane.querySelectorAll('[data-ts-bf]').forEach(function(b){var a=b.getAttribute('data-ts-bf');if(kutu[a])ok=false;kutu[a]=b;});
    ok=ok&&BF_HEP.every(function(a){return kutu[a];});
    if(ok){
      k=kutu.banka.parentElement;while(k&&k!==pane&&!BF_HEP.every(function(a){return k.contains(kutu[a]);}))k=k.parentElement;
      var yabanci=function(e){return e===pane||!!e.querySelector('.RadGrid,.header-pos,#btn_banka_ekle');};
      ok=!!k&&!yabanci(k);while(ok&&!yabanci(k.parentElement))k=k.parentElement;
    }
    // Sitenin gizlediği bölüm açılmaz.
    if(ok&&!k.hasAttribute('data-ts-bfk'))ok=BF_HEP.every(function(a){for(var e=kutu[a];;e=e.parentElement){if(getComputedStyle(e).display==='none')return false;if(e===k)return true;}});
    if(!ok)return bfSil(pane);
    set(k,'data-ts-bfk','');set(pane,'data-ts-bfac','');
    (function isaretle(e){Array.from(e.childNodes).forEach(function(d){
      if(d.nodeType===3&&/[^ \t\r\n\f]/.test(d.data)){var s=document.createElement('span');d.replaceWith(s);s.append(d);d=s;}
      if(d.nodeType!==1||d.matches('.ts-bfo,.tdk-status-trigger'))return;
      var a=BF_HEP.find(function(a){return kutu[a]===d;}),ic=!a&&BF_HEP.some(function(a){return d.contains(kutu[a]);});
      set(d,'data-ts-bfa',a||(ic?'ic':bfBos(sade(d.textContent))?'gizli':'not'));
      if(ic)isaretle(d);
    });})(k);
    if(!k.querySelector(':scope>.ts-bfo[data-y=bas]')){var h=document.createElement('strong');h.className='ts-bfo';h.dataset.y='bas';h.textContent='Banka ekle';k.prepend(h);}
    Object.keys(BF).forEach(function(a){var l=bfYap(kutu[a],'l-'+a,'label',BF_AD[a]);if(kutu[a].id&&/^(isyeri|terminal)$/.test(a)&&l.htmlFor!==kutu[a].id)l.htmlFor=kutu[a].id;});
    if(kutu.banka.tagName==='SELECT'){
      choicePicker(kutu.banka,'ts-bf-banka','Banka');
      var tr=document.getElementById('ts-bf-banka'),r=bfRenk(kutu.banka.selectedOptions[0]?.label);
      if(tr){
        if(tr.style.getPropertyValue('--bk')!==(r?r.renk:''))r?tr.style.setProperty('--bk',r.renk):tr.style.removeProperty('--bk');
        if(r&&r.kod)set(tr,'data-ad',r.ad);else tr.removeAttribute('data-ad');
        if(!tr.__bf){tr.__bf=true;tr.addEventListener('click',function(){
          var d=document.getElementById('tdk-status-dialog');if(!d)return;set(d,'data-ts-bfl','');
          Array.from(d.children).slice(0,-1).forEach(function(b){
            if(/^(seciniz|seciminiz|secim)$/.test(sade(b.textContent))){b.hidden=true;return;}
            var r=bfRenk(b.textContent);if(r){b.style.setProperty('--bk',r.renk);if(r.kod)set(b,'data-ad',r.ad);}
          });
        });}
      }
    }
    if(kutu.tip.tagName==='SELECT'){
      var tip=kutu.tip,sec=Array.from(tip.options).filter(function(o){return !o.hidden&&o.label.trim()&&!/^sec/.test(sade(o.label));});
      if(sec.length&&sec.length<4&&sec.every(function(o){return o.label.trim().length<4;})){
        var g=bfYap(tip,'tip','div'),key=JSON.stringify(sec.map(function(o){return[o.value,o.label];}));
        var boya=function(){Array.from(g.children).forEach(function(b){var o=tip.options[b.dataset.i];set(b,'aria-pressed',String(!!o&&o.selected));var kapali=tip.disabled||!o||o.disabled;if(b.disabled!==kapali)b.disabled=kapali;});};
        if(g.__key!==key||g.__tip!==tip){
          g.__key=key;g.__tip=tip;g.setAttribute('role','group');g.setAttribute('aria-label','Banka tipi');
          g.replaceChildren.apply(g,sec.map(function(o){
            var b=document.createElement('button');b.type='button';b.textContent=o.label.trim();b.dataset.i=o.index;
            b.addEventListener('click',function(e){e.preventDefault();if(tip.disabled||o.disabled||o.selected||!tip.isConnected)return;tip.selectedIndex=o.index;tip.dispatchEvent(new Event('input',{bubbles:true}));tip.dispatchEvent(new Event('change',{bubbles:true}));boya();});
            return b;
          }));
        }
        boya();
      }else choicePicker(tip,'ts-bf-tip','Banka tipi');
    }
    // Düğme sitenin kendi düğmesine bir kez basar.
    [['cik','Vazgeç'],['ekle','Bankayı ekle']].forEach(function(x){
      var b=bfYap(kutu[x[0]],'d-'+x[0],'button',x[1]);if(b.type!=='button')b.type='button';if(b.__k===kutu[x[0]])return;b.__k=kutu[x[0]];
      b.onclick=function(e){e.preventDefault();var a=b.__k;if(!a.isConnected||a.disabled)return;b.disabled=true;setTimeout(function(){b.disabled=false;},1500);a.click();};
    });
  }
  function refresh(){
    var pane=document.getElementById('pwBankalar');if(!pane)return;
    var old=pane.querySelector('[id$="_grdBankalar_eski"]'), fresh=pane.querySelector('[id$="_grdBankalar_yeni"]');
    if(!old&&!fresh)return;
    set(pane,'data-tdk-bank-stage','1');
    // Ekle yalnız ekleme formunu açar; banka listesi başlığına dokunulmadan açılmaz (kullanıcı isteği, 2026-12-27). Formun düğmeleri adından tanınır.
    pane.querySelectorAll('input[type=button],input[type=submit],button,a').forEach(function(b){
      var ad=authFold(b.value||b.textContent).replace(/\s+/g,' ').trim(),r=ad==='banka ekle'?'ekle':ad==='cikis'?'cik':'';if(r)set(b,'data-ts-bf',r);
    });
    try{bankaForm(pane);}catch(e){console.warn('[TEKNOSER] banka formu',e);bfSil(pane);}
    [[old,'old',['Banka','Banka tipi','Üye işyeri no','Terminal no']],[fresh,'new',['Sil','Banka','Banka tipi','Üye işyeri no','Terminal no']]].forEach(function(item){
      var root=item[0];if(!root)return;
      var title=root.previousElementSibling;
      if(title&&title.matches('.header-pos')){
        set(title,'data-tdk-bank-title',item[1]);
        // Bölüm varsayılan kapalı; başlığa dokununca açılır. Durum sekme boyunca hatırlanır.
        // Başlığa dokununca bölüm açılır pencere olarak açılır; dışına, başlığa veya Esc'e basınca kapanır.
        if(!pane.querySelector(':scope>.ts-bk-shade')){var sh=document.createElement('div');sh.className='ts-bk-shade';sh.onclick=function(){pane.querySelectorAll(':scope>[data-ts-open]').forEach(function(t){t.removeAttribute('data-ts-open');});};pane.appendChild(sh);}
        if(!title.dataset.tsBkToggle){title.dataset.tsBkToggle='1';title.setAttribute('role','button');title.tabIndex=0;
          var flip=function(){var open=!title.hasAttribute('data-ts-open');pane.querySelectorAll(':scope>[data-ts-open]').forEach(function(t){t.removeAttribute('data-ts-open');});if(open)title.setAttribute('data-ts-open','');};
          title.addEventListener('click',flip);title.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}});}
        var cnt=root.querySelectorAll('table.rgMasterTable > tbody > tr:is(.rgRow,.rgAltRow)').length;
        set(title,'data-ts-count',cnt?String(cnt)+' banka':'');
      }
      var rows=Array.from(root.querySelectorAll('table.rgMasterTable > tbody > tr:is(.rgRow,.rgAltRow)'));
      var rowsToShow=rows.map(function(r){
        return [r,Array.from(r.cells).filter(function(c){return !c.hidden&&c.style.display!=='none';})];
      });
      if(!rows.length||!rowsToShow.every(function(pair){return pair[1].length===item[2].length;})){
        root.removeAttribute('data-tdk-bank-grid');
        rows.forEach(function(r){r.removeAttribute('data-tdk-bank-row');Array.from(r.cells).forEach(function(c){c.removeAttribute('data-tdk-bank-cell');});});
        return;
      }
      set(root,'data-tdk-bank-grid',item[1]);
      rowsToShow.forEach(function(pair){
        set(pair[0],'data-tdk-bank-row',item[1]);
        pair[1].forEach(function(c,i){set(c,'data-tdk-bank-cell',item[2][i]);});
        try{bankColor(pair[0]);}catch(e){}
      });
    });
  }
  document.addEventListener('keydown',function(e){if(e.key==='Escape')document.querySelectorAll('#pwBankalar>[data-ts-open]').forEach(function(t){t.removeAttribute('data-ts-open');});});
  function stil(){if(document.getElementById('tdk-bank-cards-v551'))return;var style=jobStyle();style.id='tdk-bank-cards-v551';style.textContent=css;document.head.appendChild(style);}
  bootStyle(stil);
  function boot(){
    stil();
    refresh();
    var queued=false;
    activeObserver(function(changes){
      if(queued||!changes.some(function(c){
        return c.target.nodeType===1&&(c.target.closest('#pwBankalar')||Array.from(c.addedNodes).some(function(n){return n.nodeType===1&&(n.id==='pwBankalar'||n.querySelector('#pwBankalar'));}));
      }))return;
      queued=true;requestAnimationFrame(function(){queued=false;refresh();});
    }).observe(document.body,{subtree:true,childList:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

/* Aşama 4: aynı Telerik kontrolleri, yatay kaydırmasız malzeme satırları. */
(function materialCards551() {
  'use strict';
  if (!detailPopup || !modeOn()) return;
  var ROOT='#pwMalzemeler', GRID='[data-tdk551-material-grid]', ROW='[data-tdk551-material-row]';
  var accepted=/^(?:.+_)?grdMalzemeler_(Verilen|Alinan)$/i;
  var controls='input:not([type=hidden]),select,textarea,button,a[href],[onclick],[role=button],.RadComboBox,.RadInput';
  var css=[
    ROOT+'{box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;padding:2px 5px 55px!important}',
    ROOT+' :is(#div_verilen_malzeme,#div_alinan_malzeme){display:flex!important;align-items:center!important;box-sizing:border-box!important;width:100%!important;max-width:none!important;min-height:30px!important;padding:6px 11px!important;margin:7px 0 6px!important;background:#343632!important;color:#f6f2e8!important;border-radius:9px!important;border-left:3px solid #82cba7!important;font:800 12px/1.2 system-ui!important}',
    ROOT+' :is(#div_verilen_malzeme,#div_alinan_malzeme){min-height:40px!important;padding:9px 12px!important;font-size:14px!important}',
    ROOT+' #div_verilen_malzeme{background:#233d34!important;color:#c6f4df!important}',
    ROOT+' #div_alinan_malzeme{margin-top:26px!important;background:#453128!important;color:#ffe0d0!important;border-left-color:#e19878!important}',
    ROOT+' > br{display:none!important}',
    ROOT+' '+GRID+','+ROOT+' [data-tdk551-material-wrap]{box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;max-height:none!important}',
    ROOT+' '+GRID+' :is(.rgDataDiv,.rgHeaderDiv,.rgMasterTable){box-sizing:border-box!important;min-width:0!important;width:100%!important;max-width:100%!important;height:auto!important;max-height:none!important;overflow:visible!important}',
    ROOT+' '+GRID+' .rgHeaderDiv:has(.rgMasterTable){position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important}',
    ROOT+' '+GRID+' table.rgMasterTable:has('+ROW+'){display:block!important;border:0!important;margin:0!important;background:transparent!important}',
    ROOT+' '+GRID+' table.rgMasterTable:has('+ROW+') > thead{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important}',
    ROOT+' '+GRID+' table.rgMasterTable:has('+ROW+') > colgroup{display:none!important}',
    ROOT+' '+GRID+' table.rgMasterTable:has('+ROW+') > tbody{display:block!important;width:100%!important}',
    ROOT+' '+GRID+' .rgMasterTable '+ROW+'{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:9px!important;margin:0 0 8px!important;background:#2f302d!important;border:1px solid #464842!important;border-radius:12px!important;box-sizing:border-box!important;min-width:0!important;width:100%!important;height:auto!important}',
    ROOT+' '+GRID+' .rgMasterTable '+ROW+' > td[data-tdk551-material-cell]{display:block!important;box-sizing:border-box!important;width:auto!important;min-width:0!important;max-width:100%!important;min-height:0!important;height:auto!important;padding:0!important;margin:0!important;background:transparent!important;border:0!important;text-align:left!important;white-space:normal!important;overflow-wrap:anywhere}',
    ROOT+' '+GRID+' .rgMasterTable '+ROW+' > td[data-tdk551-material-cell="title"]{grid-column:1/-1!important;font:800 13px/1.2 system-ui!important;color:#f6f2e8!important;margin:0!important}',
    ROOT+' '+GRID+' .rgMasterTable '+ROW+' > td[data-tdk551-material-empty]{display:none!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row]>td:is([data-tdk-serial-slot=edit],[data-tdk-serial-slot=delete]) :is(input[type=image],img){box-sizing:border-box!important;width:38px!important;min-width:38px!important;height:38px!important;min-height:38px!important;padding:38px 0 0 0!important;overflow:hidden!important;border-radius:10px!important;background-repeat:no-repeat!important;background-position:center!important;background-size:20px!important;cursor:pointer;color:transparent!important;font-size:0!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row]>td[data-tdk-serial-slot=edit] :is(input[type=image],img){background-color:#24485a!important;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23d8f3ff\' stroke-width=\'2.2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M12 20h9\'/%3E%3Cpath d=\'M16.4 3.6a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z\'/%3E%3C/svg%3E")!important;border:1px solid #3f7891!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row]>td[data-tdk-serial-slot=delete] :is(input[type=image],img){background-color:#5a2a28!important;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23ffd2c9\' stroke-width=\'2.2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M3 6h18\'/%3E%3Cpath d=\'M8 6V4h8v2\'/%3E%3Cpath d=\'M19 6l-1 14H6L5 6\'/%3E%3Cpath d=\'M10 11v6M14 11v6\'/%3E%3C/svg%3E")!important;border:1px solid #93504a!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row]>td:is([data-tdk-serial-slot=edit],[data-tdk-serial-slot=delete]) :is(a,button):has(:is(input[type=image],img)){min-width:0!important;width:auto!important;min-height:0!important;padding:0!important;background:none!important;border:0!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]>td[data-tdk-serial-slot]:not([data-tdk-serial-slot=field]) :is(button,input[type=image],input[type=button],a){min-width:38px!important;width:38px!important;min-height:38px!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row] .RadComboBox{position:relative!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row] .RadComboBox>table{width:100%!important;table-layout:fixed!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row] .RadComboBox td.rcbInputCell{width:100%!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row] .RadComboBox td.rcbInputCell .rcbInput{width:100%!important;box-sizing:border-box!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row] .RadComboBox td.rcbArrowCell{width:0!important;min-width:0!important;padding:0!important;border:0!important;background:none!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row] .RadComboBox td.rcbArrowCell>a{position:absolute!important;top:0!important;right:0!important;bottom:0!important;width:30px!important;height:auto!important;border:0!important;background-color:transparent!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row] .RadComboBox td.rcbInputCell{padding:0!important;border:0!important;background:transparent!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-tdk551-material-row] .RadComboBox .rcbInput{padding-right:28px!important;border-radius:10px!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]{gap:6px 6px!important;padding:8px!important;align-items:end!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]>td[data-tdk551-material-cell=title]{display:none!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]>td{grid-row:1!important;min-width:0!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]>td[data-ts-kind]::before{content:attr(data-ts-kind) " seri no"!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]>td::before{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=as]>td[data-ts-kind]::before{content:"SIM seri no"!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]>td :is(.RadComboBox,select,input[type=text]){width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]>td[data-tdk-serial-slot]:not([data-tdk-serial-slot=field]) :is(button,input[type=image],input[type=button],a){min-width:42px!important;width:42px!important;min-height:44px!important;padding:0!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=k]{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto auto!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=k]>td[data-tdk-serial-slot=field]{grid-column:1!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=k]>td[data-ts-wide-i]{grid-column:2!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]>td[data-tdk-serial-slot=edit]{grid-column:-3!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]>td[data-tdk-serial-slot=delete]{grid-column:-2!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=a]{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto auto!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=a]>td[data-tdk-serial-slot=field]{grid-column:1/3!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=a]>td[data-ts-wide-i]{grid-row:2!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=a]>td[data-ts-wide-i="0"]{grid-column:1!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=a]>td[data-ts-wide-i="1"]{grid-column:2/-1!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=as]{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) auto auto!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=as]>td[data-tdk-serial-slot=field]{grid-column:1!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=as]>td[data-ts-wide-i="0"]{grid-column:2!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=as]>td[data-ts-wide-i="1"]{grid-column:3!important}',
    'html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml=as]>td :is(.RadComboBox,select,input[type=text]){font-size:13px!important;padding-inline:6px!important}',
    'html body #pwMalzemeler#pwMalzemeler #div_alinan_malzeme{gap:10px!important}',
    'html body #pwMalzemeler#pwMalzemeler #div_alinan_malzeme>[data-ts-alinan-dev]{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;text-align:right;min-width:0;text-transform:none;letter-spacing:0}',
    'html body #pwMalzemeler#pwMalzemeler #div_alinan_malzeme>[data-ts-alinan-dev]>b{font:800 13px/1.2 system-ui;overflow-wrap:anywhere}',
    'html body #pwMalzemeler#pwMalzemeler #div_alinan_malzeme>[data-ts-alinan-dev]>span{font:700 13px/1.25 ui-monospace,Consolas,monospace;opacity:.9}',
    ROOT+' '+GRID+' .rgMasterTable '+ROW+' > td[data-tdk551-material-label]::before{content:attr(data-tdk551-material-label);display:block;font:700 10px/1.2 system-ui;letter-spacing:.025em;color:#c6c5bb;margin:0 0 4px}',
    ROOT+' '+GRID+' .rgMasterTable '+ROW+' > td > :is(select,input[type=text],input[type=number],textarea,.RadComboBox,.RadInput){box-sizing:border-box!important;min-width:0!important;width:100%!important;max-width:100%!important}',
    ROOT+' '+GRID+' '+ROW+' .RadComboBox table,'+ROOT+' '+GRID+' '+ROW+' .RadInput table{width:100%!important;min-width:0!important}',
    ROOT+' '+GRID+' '+ROW+' :is(select,input[type=text],input[type=number],.rcbInput){box-sizing:border-box!important;min-height:44px!important}',
    ROOT+' '+GRID+' '+ROW+' :is(button,a[href],a[onclick],img[onclick],input[type=image],input[type=button],input[type=submit],[role=button]){min-width:44px!important;min-height:44px!important;box-sizing:border-box!important;max-width:100%!important}',
    ROOT+' '+GRID+' '+ROW+' :is(a[href],a[onclick]){display:inline-flex!important;align-items:center;justify-content:center}',
    ROOT+' '+GRID+' '+ROW+' :is(input[type=image],img[onclick]){object-fit:contain!important;padding:7px!important}',
    ROOT+' '+GRID+' '+ROW+' .RadComboBox table{display:table!important;table-layout:fixed!important;border-collapse:collapse!important}',
    ROOT+' '+GRID+' '+ROW+' .RadComboBox table > tbody{display:table-row-group!important}',
    ROOT+' '+GRID+' '+ROW+' .RadComboBox table > tbody > tr{display:table-row!important}',
    ROOT+' '+GRID+' '+ROW+' .RadComboBox table > tbody > tr > td{display:table-cell!important;padding:0!important;min-width:0!important;vertical-align:middle!important}',
    ROOT+' '+GRID+' '+ROW+' .RadComboBox .rcbInputCell{width:auto!important}',
    ROOT+' '+GRID+' '+ROW+' .RadComboBox .rcbArrowCell{width:44px!important;min-width:44px!important}',
    ROOT+' '+GRID+' '+ROW+' .RadComboBox .rcbInput{width:100%!important;min-width:0!important}',
    ROOT+' '+GRID+' '+ROW+' :focus-visible{outline:2px solid #9ad7ff!important;outline-offset:1px!important}',
    '@media(max-width:355px){'+ROOT+' '+GRID+' .rgMasterTable '+ROW+'{gap:5px;padding:7px!important}}'
  ].join('\n');
  function set(node,key,value) {
    if (value===null) { if(node.hasAttribute(key))node.removeAttribute(key); }
    else if (node.getAttribute(key)!==value) node.setAttribute(key,value);
  }
  function normalize(s) {
    return s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
  }
  function hidden(e) {
    return e.hidden || e.getAttribute('aria-hidden')==='true' || getComputedStyle(e).display==='none' && !e.hasAttribute('data-tdk551-material-cell') && !e.hasAttribute('data-tdk551-material-empty') ||
           e.style.display==='none' || e.style.visibility==='hidden';
  }
  function headerLabels(grid,table) {
    var section=table.tHead || (grid.querySelector('.rgHeaderDiv table')||{}).tHead;
    return section&&section.rows.length?Array.from(section.rows[section.rows.length-1].cells,function(c){return c.textContent.trim();}):[];
  }
  function fieldLabel(el,head) {
    if(head) return head;
    var field=el.querySelector('select,.rcbInput,input[type=text],input[type=number],textarea');
    if (!field) return '';
    var k=normalize([field.id,field.name,field.getAttribute('aria-label')].join(' '));
    if (/kullanici|kullanıcı|khata/.test(k)) return 'Kullanıcı hatası';
    if (/sernr|seri|serial/.test(k)) return 'Seri no';
    if (/stck|stok/.test(k)) return 'Stok tipi';
    if (/bank|matnr bank/.test(k)) return 'Banka kodu';
    if (/material|matnr|malzem/.test(k)) return 'Malzeme';
    return field.tagName==='SELECT'?'Seçim':'';
  }
  var observer, scheduled=false;
  function enhance() {
    scheduled=false;if(!modeOn())return;
    var pane=document.getElementById('pwMalzemeler');
    if(!pane||pane.hidden||pane.getAttribute('aria-hidden')==='true'||!pane.getClientRects().length)return;
    pane.querySelectorAll('.RadGrid[id]').forEach(function(grid){
      if(!accepted.test(grid.id))return;
      var parent=grid.parentElement;
      if(parent && parent!==pane && parent.children.length===1 && parent.style.getPropertyPriority('overflow')==='important' &&
        /^(scroll|auto|hidden)$/.test(parent.style.getPropertyValue('overflow'))) {
        parent.style.setProperty('overflow','visible','important');
        set(parent,'data-tdk551-material-wrap','');
      }
      var table=Array.from(grid.querySelectorAll('table.rgMasterTable')).find(function(t){
        return !t.closest('.rgHeaderDiv') && Array.from(t.tBodies).some(function(b){return Array.from(b.rows).some(function(r){return r.matches('.rgRow,.rgAltRow,.rgEditRow,.rgSelectedRow');});});
      });
      if(!table)return;
      set(grid,'data-tdk551-material-grid','');
      var headings=headerLabels(grid,table);
      Array.from(table.tBodies).forEach(function(body){
        Array.from(body.rows).forEach(function(row){
          if(!row.matches('.rgRow,.rgAltRow,.rgEditRow,.rgSelectedRow')||row.cells.length<2||Array.from(row.cells).some(function(td){return td.colSpan!==1;}))return;
          set(row,'data-tdk551-material-row','');
          var title=false;
          Array.from(row.cells).forEach(function(td,i){
            if (hidden(td)) {
              set(td,'data-tdk551-material-cell',null);set(td,'data-tdk551-material-label',null);set(td,'data-tdk551-material-empty',null);return;
            }
            var text=td.textContent.trim(), interactive=!!td.querySelector(controls), image=!!td.querySelector('img,svg');
            if(!text&&!interactive&&!image){set(td,'data-tdk551-material-empty','');set(td,'data-tdk551-material-cell',null);set(td,'data-tdk551-material-label',null);return;}
            set(td,'data-tdk551-material-empty',null);
            var name=headings.length===row.cells.length?(headings[i]||''):'';
            var isTitle=!title&&!interactive&&!!text&&(i<=1||/malzeme tipi|malzeme turu|cihaz tipi/.test(normalize(name)));
            if(isTitle)title=true;
            set(td,'data-tdk551-material-cell',isTitle?'title':'field');
            set(td,'data-tdk551-material-label',isTitle?null:(fieldLabel(td,name)||null));
            set(td,'data-tdk-material-wide',td.querySelector('select,.RadComboBox')?'':null);
            set(td,'data-tdk-material-action',td.querySelector('button,input[type=image],input[type=button],a[onclick],img[onclick]')&&!td.querySelector('select,.RadComboBox')?'':null);
          });
          var cells=Array.from(row.cells);
          var serial=cells.find(function(td){
            var input=td.querySelector('input[type=text]');
            return td.getAttribute('data-tdk551-material-cell')==='field' && input && !td.hasAttribute('data-tdk-material-wide') &&
              /seri|sernr|serial/.test(normalize([td.getAttribute('data-tdk551-material-label'),input.id,input.name,input.getAttribute('aria-label')].join(' ')));
          });
          var actions=[],isaret=null;
          if(serial){
            for(var i=serial.cellIndex+1;i<cells.length;i++){
              var cell=cells[i], kind=cell.getAttribute('data-tdk551-material-cell');
              if(kind===null)continue;
              // Numara kabul edilince site araya yalnız işaret (✓) olan bir hücre koyar; o hücrede durulursa silme düğmesi alt satıra kayar.
              if(!isaret&&!cell.querySelector(controls)&&cell.querySelector('img,svg')&&!cell.textContent.trim()){isaret=cell;continue;}
              if(!cell.hasAttribute('data-tdk-material-action')||cell.querySelector('input[type=text],input[type=number],textarea'))break;
              actions.push(cell);
            }
          }
          var inline=title&&actions.length>0&&actions.length<=2;
          set(row,'data-tdk-serial-line',inline?'':null);
          var deleteCell=actions.find(function(cell){
            return Array.from(cell.querySelectorAll('button,input,a,img')).some(function(el){
              return /(^| )(sil|delete|remove)( |$)|(?:btn|img)(?:sil|delete|remove)/.test(normalize([el.id,el.name,el.title,el.alt,el.getAttribute('aria-label'),el.getAttribute('src'),el.textContent].join(' ')));
            });
          });
          if(!deleteCell&&actions.length===2)deleteCell=actions[1];
          // Kabul edilmiş satırda tek düğme kalır, o da silmedir; adı düzenleme diyorsa kalem sayılır.
          if(!deleteCell&&isaret&&actions.length===1&&!/edit|duzenle|guncelle|update|kaydet|save|pencil|kalem/.test(normalize(actions[0].innerHTML.replace(/<\/?[a-z]+/gi,' '))))deleteCell=actions[0];
          var isImg=isaret&&isaret.querySelector('img'),olumlu=!!isImg&&/(^| )(ok|tick|check|checked|onay|onayli|success|accept|yes|green|dogru|tamam)\d*( |$)/.test(normalize([isImg.getAttribute('src'),isImg.id,isImg.alt,isImg.title].join(' ')));
          cells.forEach(function(td){
            var slot=td===serial?'field':td===deleteCell?'delete':td===isaret?'ok':actions.includes(td)?'edit':null;
            set(td,'data-tdk-serial-slot',inline?slot:null);
          });
          // SIM'de site kabul edilen numaranın yanında kalemi bırakır. Basılabiliyorsa kendi sütununda durur, kapalıysa görünmez; yoksa malzeme adının üstüne düşüyordu.
          var kalem=!!isaret&&cells.some(function(td){return td.getAttribute('data-tdk-serial-slot')==='edit'&&!!td.querySelector(controls)&&!td.querySelector(':disabled,.aspNetDisabled');});
          set(row,'data-ts-kalem',kalem?'':null);
          // Tek satır düzeni: kurulan (k) seri + malzeme; alınan POS (a) seri / malzeme + K.hatası; alınan SIM (as) üçü tek satırda.
          var wides=cells.filter(function(td){return td.hasAttribute('data-tdk-material-wide')&&!hidden(td);});
          var tcell=cells.find(function(td){return td.getAttribute('data-tdk551-material-cell')==='title';});
          var kind=tcell?tcell.textContent.replace(/\s+/g,' ').trim():'';
          var alinan=/_Alinan$/i.test(grid.id);
          var ml=inline&&serial?(alinan?(wides.length===2?(/sim/i.test(kind)?'as':'a'):null):(wides.length===1?'k':null)):null;
          set(row,'data-ts-ml',ml);
          set(row,'data-ts-sim',ml&&/sim/i.test(kind)?'':null);
          set(row,'data-ts-uzun',ml&&isaret&&serial.querySelector('input[type=text]').value.length>14?'':null);
          set(row,'data-ts-ok',ml&&isaret?(olumlu?'evet':'var'):null);
          cells.forEach(function(td){set(td,'data-ts-wide-i',ml&&wides.includes(td)?String(wides.indexOf(td)):null);});
          if(serial)set(serial,'data-ts-kind',ml&&kind?kind:null);
        });
      });
    });
    // Site satırları sonradan getirir ya da sekmeyi sonradan açar: barkod ve "Stoktan SIM seç" kutuya dokunmayı beklemez.
    window.tsOkut?.dugme();
  }
  function queue() { if(!scheduled){scheduled=true;window.requestAnimationFrame(enhance);} }
  function stil(){if(document.getElementById('tdk-stage4-v551'))return;var style=jobStyle();style.id='tdk-stage4-v551';style.textContent=css;document.head.appendChild(style);}
  bootStyle(stil);
  function boot() {
    stil();
    observer=activeObserver(function(entries){
      if(entries.some(function(change){
        var target=change.target;
        if(target.nodeType===1 && (target.closest(ROOT)||target.querySelector(ROOT)))return true;
        return Array.from(change.addedNodes).some(function(n){return n.nodeType===1&&(n.id==='pwMalzemeler'||n.querySelector(ROOT));});
      }))queue();
    });
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden']});
    enhance();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

/* Stage 5: keep every Telerik control and postback in its native place. */
(function yardimciAsama551() {
  if (!detailPopup || !modeOn()) return;
  var paneId='pwYrdMalzemeler', selector='#'+paneId, cssId='tdk-yardimci-v551';
  var groups=[
    { heading:'div_verilen_yardimci_malzeme', suffix:'_grdyardimcimalzemeler_verilen', kind:'kurulan', title:'Kurulan yardımcı malzeme' },
    { heading:'div_alinan_yardimci_malzeme', suffix:'_grdyardimcimalzemeler_alinan', kind:'alinan', title:'Alınan yardımcı malzeme' }
  ];
  var css=`
  #pwYrdMalzemeler { max-width:100%; min-width:0; box-sizing:border-box; }
  #pwYrdMalzemeler .chck_yrd_mlzm { display:block; margin:6px 4px 12px; }
  #pwYrdMalzemeler [data-tdk-yrd-group] { box-sizing:border-box!important; height:auto!important; min-height:0!important; max-height:none!important; width:auto!important; min-width:0!important; max-width:100%!important; position:relative!important; margin:0 4px 14px!important; clear:both; padding:0 0 7px; border:1px solid #464640; border-radius:13px; background:#292927; }
  #pwYrdMalzemeler [data-tdk-yrd-heading] { display:block!important; float:none!important; min-height:0!important; height:auto!important; width:auto!important; max-width:none!important; margin:0!important; padding:10px 12px!important; background:#32322f!important; color:#f1eee7!important; border-left:4px solid #70b5df; border-radius:12px 12px 0 0; font:800 13px/1.4 system-ui,sans-serif!important; text-transform:none!important; }
  #pwYrdMalzemeler [data-tdk-yrd-heading="kurulan"] { background:#233d34!important; color:#c6f4df!important; border-left-color:#82cba7; }
  #pwYrdMalzemeler [data-tdk-yrd-heading="alinan"] { background:#453128!important; color:#ffe0d0!important; border-left-color:#e19878; }
  #pwYrdMalzemeler [data-tdk-yrd-grid],#pwYrdMalzemeler [data-tdk-yrd-grid] :is(.rgDataDiv,.rgMasterTable) { width:100%!important; height:auto!important; min-height:0!important; max-height:none!important; margin:0!important; box-sizing:border-box!important; }
  #pwYrdMalzemeler [data-tdk-yrd-grid],#pwYrdMalzemeler [data-tdk-yrd-grid] .rgDataDiv { position:relative!important; overflow:visible!important; float:none!important; }
  #pwYrdMalzemeler [data-tdk-yrd-grid] > .rgMasterTable { max-width:100%!important; }
  @media screen {
    #pwYrdMalzemeler [data-tdk-yrd-cards] :is(.rgHeaderDiv,table.rgMasterTable>thead) { position:absolute!important; inset:0 auto auto 0!important; width:1px!important; height:1px!important; overflow:hidden!important; clip-path:inset(50%)!important; white-space:nowrap!important; padding:0!important; }
    #pwYrdMalzemeler [data-tdk-yrd-cards] table.rgMasterTable:not(.rgClipCells) { border-spacing:0!important; }
    #pwYrdMalzemeler [data-tdk-yrd-cards] table.rgMasterTable,
    #pwYrdMalzemeler [data-tdk-yrd-cards] table.rgMasterTable>tbody { display:block!important; width:100%!important; min-width:0!important; box-sizing:border-box!important; }
    #pwYrdMalzemeler [data-tdk-yrd-cards] table.rgMasterTable>colgroup { display:none!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row] { display:grid!important; grid-template-columns:minmax(0,1.4fr) minmax(165px,.95fr) minmax(155px,1.1fr); align-items:end; column-gap:8px; row-gap:6px; box-sizing:border-box!important; width:auto!important; min-width:0!important; height:auto!important; margin:6px 7px!important; padding:7px 8px!important; border:1px solid #494942!important; border-radius:10px; background:#333330!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell] { display:block!important; grid-column:1/-1; width:auto!important; min-width:0!important; height:auto!important; overflow:visible!important; white-space:normal!important; overflow-wrap:anywhere!important; color:#f5f1e9!important; background:none!important; border:0!important; padding:0!important; box-sizing:border-box!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell][hidden],
    #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell][style*="display:none"],
    #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell][style*="display: none"] { display:none!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="name"] { grid-column:1/-1!important; grid-row:1!important; align-self:center; font:750 13px/1.3 system-ui,sans-serif!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="validation"] { display:none!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="material"] { grid-column:1!important; grid-row:2!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="condition"] { grid-column:3!important; grid-row:2!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="quantity"] { grid-column:2!important; grid-row:2!important; }
    @media(max-width:560px){#pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="material"]{grid-column:1/-1!important;grid-row:2!important}#pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="quantity"]{grid-column:1/-1!important;grid-row:3!important}#pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell="condition"]{grid-column:1/-1!important;grid-row:4!important}}
    #pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-label]::before { content:attr(data-tdk-yrd-label); display:block; margin:0 0 3px; color:#cecabf; font:700 11px/1.25 system-ui,sans-serif; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row] :is(.RadComboBox,.RadInput,.RadInputMgr,.rcbInputCell,select,input[type=text],input[type=number]) { max-width:100%!important; min-width:0!important; box-sizing:border-box!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row] :is(.RadComboBox,.RadInput,.RadInputMgr,select,input[type=text],input[type=number]) { width:100%!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row] :is(.RadComboBox>table,.RadInput>table,table.rcbTable) { width:100%!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row] :is(input[type=text],input[type=number],select,.rcbInput,button,input[type=button],input[type=image]) { min-height:44px!important; }
    #pwYrdMalzemeler tr[data-tdk-yrd-row] :focus-visible { outline:2px solid #a4d7fc!important; outline-offset:1px; }
  }`;
  function mark(el,key,value) { if(el.getAttribute(key)!==value) el.setAttribute(key,value); }
  function folded(s){ return String(s||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(); }
  function readHeaders(grid){
    var heads=grid.querySelectorAll('table.rgMasterTable>thead>tr');
    var row=Array.from(heads).find(function(r){return r.cells.length>=3 && !Array.from(r.cells).some(function(c){return c.colSpan!==1;});});
    return row ? Array.from(row.cells).map(function(c){return folded(c.textContent);}) : [];
  }
  // Yalnız boş ve henüz düzenlenmemiş adedi 1 yapar (adaptör; Malzeme Saha işinde Garanti MRC).
  const touchedAmounts=new Set();
  function defaultAmount(row){
    const field=row.querySelector('[data-tdk-yrd-cell=quantity] input:is([type=text],[type=number])');
    if(!field||field.matches(':disabled,[readonly]')||!field.getClientRects().length)return;
    const key=field.name||field.id||row.closest('table').id+':'+row.rowIndex;
    if(!field.dataset.tsAmountWatch){
      field.dataset.tsAmountWatch='1';
      for(const type of ['input','change','tk-amount'])field.addEventListener(type,()=>touchedAmounts.add(key));
    }
    if(touchedAmounts.has(key))return;
    const api=field.id?window.$find?.(field.id.replace(/_text$/,'')):null;
    const value=api?.get_value?.();
    const nonzero=v=>v!=null&&String(v).trim()!==''&&!/^0+([.,]0+)?$/.test(String(v).trim());
    if(nonzero(field.defaultValue)||nonzero(field.value)||nonzero(value)){
      touchedAmounts.add(key);return;
    }
    const quick=row.querySelector('[data-tdk-qty-one]');
    if(quick){touchedAmounts.add(key);quick.click();}
  }
  // "Malzeme Saha" işi Garanti kurulumunun yanında ayrı iş olarak gelir. Bu işte adaptör ve yardımcı malzemeler
  // Seçiniz / 0 kalır; yalnız kurulan MRC Malzemesi "Garanti MRC" ve 1 adet gelir. Kurulum işi etkilenmez.
  let siteJob=false,siteBank='',siteKey=null,siteRecord={};
  function readJob(){
    const read=id=>document.querySelector('[id$="'+id+'"]')?.value?.trim()||'';
    let no=read('inputBildirimNo');
    if(!no)for(const [k,v] of new URLSearchParams(location.search))if(k.toLowerCase()==='bildirimno')no=v;
    if(no!==siteKey){
      siteKey=no;siteRecord={};
      try{if(no)siteRecord=Object.values(JSON.parse(localStorage.getItem('isemri_v1')||'{}')).find(o=>String(o?.no)===no)||{};}catch(_){}
    }
    siteJob=/malzemesaha/.test(folded(read('inputCagriTipi')+' '+(siteRecord.tip||'')).replace(/[^a-z0-9]/g,''));
    siteBank=folded(read('inputMusteri')||siteRecord.mus);
  }
  const isGaranti=text=>/garanti|(?:^|[^a-z])gar(?:[^a-z]|$)/.test(folded(text));
  const isMrc=row=>/^mrc(?:malzeme(?:si|leri)?)?(?:0?1)?$/.test(folded(row.cells[0].textContent).replace(/[^a-z0-9]/g,''));
  const touchedModels=new Set();
  function defaultMrc(row){
    const busy=()=>window.Sys?.WebForms?.PageRequestManager?.getInstance?.()?.get_isInAsyncPostBack?.();
    const field=row.querySelector('[data-tdk-yrd-cell=material] select');
    if(!field||field.matches(':disabled,[readonly]')||!row.getClientRects().length||siteBank&&!isGaranti(siteBank)||busy())return;
    const key=row.closest('table').id+':'+row.rowIndex, chosen=field.selectedOptions[0];
    if(!touchedModels.has(key)){
      if(chosen&&!/^(?:$|seciniz|secim|lutfen)/.test(folded(chosen.label)))touchedModels.add(key);
      else{
        // Tek ve kesin eşleşme yoksa seçim teknisyene kalır.
        let hits=Array.from(field.options).filter(o=>!o.disabled&&isGaranti(o.label));
        if(hits.length>1)hits=hits.filter(o=>/mrc/.test(folded(o.label)));
        if(hits.length!==1)return;
        touchedModels.add(key);field.selectedIndex=hits[0].index;
        for(const name of ['input','change'])field.dispatchEvent(new Event(name,{bubbles:true}));
        if(busy())return;
        picker(field.closest('td'),row.cells[0].textContent.trim()+' modeli');
      }
    }
    if(isGaranti(field.selectedOptions[0]?.label))defaultAmount(row);
  }
  function classify(row,heads) {
    var cells=Array.from(row.cells);
    var columns=cells.map(function(cell,i){
      if(i===0)return 'name';
      var h=heads.length===cells.length ? heads[i] : '';
      if(/miktar|adet/.test(h) || cell.querySelector('input[type=number],.RadNumericTextBox'))return 'quantity';
      if(/hata|neden|durum/.test(h))return 'condition';
      if(cell.querySelector('select,.RadComboBox') && /malzem/.test(h))return 'material';
      var ctl=cell.querySelector('select,.RadComboBox,input:not([type=hidden]):not([type=image]),textarea,button,a[href]');
      if(!ctl && (cell.querySelector('img,[role=alert],.validator,[id*=validator i]') || !cell.textContent.trim()))return 'validation';
      if(cell.querySelector('select,.RadComboBox'))return 'choice';
      if(cell.querySelector('.RadInput,input[type=text],input[type=number]'))return 'entry';
      return 'other';
    });
    var chosen=columns.indexOf('material');
    if(chosen<0)chosen=columns.indexOf('choice');
    if(chosen>=0)columns[chosen]='material';
    var quantity=columns.indexOf('quantity');
    if(quantity<0 && chosen>=0)quantity=columns.indexOf('entry',chosen+1);
    if(quantity>=0)columns[quantity]='quantity';
    columns=columns.map(function(k){return k==='choice'?'condition':k;});
    if(chosen<0||quantity<0)return false;
    var indicator=columns.findIndex(function(k,i){return k==='validation'&&!!cells[i].querySelector('img,input[type=image],[role=alert],.validator,[id*=validator i]');});
    columns=columns.map(function(k,i){return k==='validation'&&i!==indicator?'other':k;});
    if(/^adapto?r/.test(folded(cells[0].textContent)))mark(row,'data-tdk-adapter','');
    var quantityCell=cells[quantity];
    var amount=quantityCell.querySelector('input[type=number],input[type=text]');
    if(amount&&!quantityCell.querySelector('[data-tdk-qty-one]')){
      var quick=document.createElement('button');quick.type='button';quick.textContent='0 ↔ 1';
      quick.setAttribute('data-tdk-qty-one','');
      quick.setAttribute('aria-label',cells[0].textContent.trim()+' miktarını 0 ile 1 arasında değiştir');
      if(!amount.hasAttribute('aria-label'))amount.setAttribute('aria-label',cells[0].textContent.trim()+' miktarı');
      quantityCell.appendChild(quick);
    }
    var labels={quantity:'Miktar',condition:'Kullanıcı hatası'};
    picker(cells[chosen],cells[0].textContent.trim()+' modeli');
    var condition=columns.indexOf('condition');
    if(condition>=0){
      var fault=picker(cells[condition],'Kullanıcı hatası');
      if(!siteJob&&row.hasAttribute('data-tdk-adapter')&&fault&&!fault.disabled&&!fault.matches('[readonly],[aria-disabled=true]')){
        var currentFault=folded(fault.selectedOptions[0]?.label);
        if(!fault.dataset.tdkAdapterEdited&&(!currentFault||/^(seciniz|secim|lutfen)/.test(currentFault))){
          var noOptions=Array.from(fault.options).filter(function(option){return !option.disabled&&/^(hayir|no)$/.test(folded(option.label));});
          if(noOptions.length===1){fault.selectedIndex=noOptions[0].index;fault.dispatchEvent(new Event('change',{bubbles:true}));}
        }
        if(!fault.dataset.tdkAdapterWatching){
          fault.dataset.tdkAdapterWatching='1';
          fault.addEventListener('change',function(){fault.dataset.tdkAdapterEdited='1';});
        }
      }
      var selected=folded(fault?.selectedOptions[0]?.label);
      row.toggleAttribute('data-tk-required',Number(amount?.value)>0&&(!selected||/^seci(m|n)/.test(selected)));
    }
    mark(row,'data-tdk-yrd-row','');
    cells.forEach(function(cell,i){
      var val=columns[i];
      mark(cell,'data-tdk-yrd-cell',val);
      var iconOnly=(val==='validation'||val==='other')&&!cell.textContent.trim()&&
        !cell.querySelector('select,textarea,input:not([type=hidden]):not([type=image]),.RadComboBox,.RadInput');
      if(iconOnly)mark(cell,'data-tdk-yrd-quiet-icon','');
      else cell.removeAttribute('data-tdk-yrd-quiet-icon');
      if(val==='material'){
        var materialInput=cell.querySelector('select,.rcbInput');
        if(materialInput&&!materialInput.labels?.length&&!materialInput.hasAttribute('aria-label'))
          mark(materialInput,'aria-label',cells[0].textContent.trim()+' malzeme seçimi');
      }
      if(labels[val])mark(cell,'data-tdk-yrd-label',labels[val]);
      else cell.removeAttribute('data-tdk-yrd-label');
    });
    return true;
  }
  var pickerId=0;
  function picker(cell,title){
    var combo=cell.querySelector('.RadComboBox'),field=cell.querySelector('select');
    if(combo){
      var input=combo.querySelector('.rcbInput');
      if(input){input.inputMode='none';input.style.caretColor='transparent';}
      var api=combo.id&&window.$find?.(combo.id),items=api?.get_items?.(),count=items?.get_count?.();
      if(!count||!window.HTMLDialogElement?.prototype.showModal||api.get_enableLoadOnDemand?.()){
        if(combo._tkMirror){
          document.getElementById(combo._tkMirror._tkPicker)?.remove();
          combo._tkMirror.remove();combo._tkMirror=null;
          combo.removeAttribute('data-tk-mirrored');
        }
        return;
      }
      if(!combo._tkMirror){
        field=document.createElement('select');
        field.dataset.jobMirror='';
        combo.before(field);
        combo._tkMirror=field;
        field.addEventListener('change',function(){
          var widget=window.$find?.(combo.id);
          var item=widget?.get_items()?.getItem(field.selectedIndex);
          if(item && item.get_enabled?.()!==false && item.get_text()===field.selectedOptions[0]?.label)item.select();
        });
      }
      field=combo._tkMirror;
      field.disabled=api.get_enabled?.()===false||!!input?.disabled;
      if(field.options.length>count)field.options.length=count;
      for(var i=0;i<count;i++){
        var it=items.getItem(i),opt=field.options[i];
        if(!opt){opt=new Option(it.get_text());field.add(opt);}
        if(opt.textContent!==it.get_text())opt.textContent=it.get_text();
        opt.disabled=it.get_enabled?.()===false;
      }
      field.selectedIndex=api.get_selectedIndex?.()??Array.from(field.options).findIndex(function(o){return o.label===input?.value;});
      combo.setAttribute('data-tk-mirrored','');
    }
    if(!field)return;
    if(!field._tkPicker)field._tkPicker='tk-material-'+(++pickerId);
    choicePicker(field,field._tkPicker,title);
    return field;
  }
  function groupExtras(table,grid,rows){
    var rare=rows.filter(function(row){
      var name=folded(row.cells[0].textContent).replace(/[^a-z0-9]/g,'');
      if(/^mrcmalzemesi(?:0?1)?$/.test(name)){
        const label=row.cells[0],walk=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);
        for(let n=walk.nextNode();n;n=walk.nextNode()){
          if(folded(n.data).replace(/[^a-z0-9]/g,'')===name&&n.data!=='MRC Malzemesi'){n.data='MRC Malzemesi';break;}
        }
      }
      var type=/^(?:baseler|piller|portcoklayici(?:lar)?|anten(?:ler)?)$/.test(name)?'unused':
        /^(?:kablolar|kablo|diger)[0-9]*$|^mrcmalzemesi0?[23]$/.test(name)||(/^yardimcimalz(?:eme)?$/.test(name)&&grid.getAttribute('data-tdk-yrd-grid')==='kurulan')?'rare':'';
      if(grid.getAttribute('data-tdk-yrd-grid')==='alinan'&&!row.hasAttribute('data-tdk-adapter'))type='rare';
      if(type)mark(row,'data-ts-row',type);else row.removeAttribute('data-ts-row');
      // Adedi girilen kalem "Diğer"de gizlenmez, ana sayfada durur; kutusu düzenlenirken yerinden oynamaz.
      row.toggleAttribute('data-ts-dolu',type==='rare'&&(parseFloat(String(row.querySelector('[data-tdk-yrd-cell=quantity] input:not([type=hidden])')?.value||'').replace(',','.'))>0||row.hasAttribute('data-ts-dolu')&&row.contains(document.activeElement)));
      return type==='rare';
    });
    var button=grid.nextElementSibling;
    if(!button?.matches('button.ts-rare'))button=null;
    if(!rare.length){button?.remove();return;}
    if(!button){button=document.createElement('button');button.type='button';button.className='ts-rare';grid.after(button);}
    var label=(rare.some(r=>/^yardimci/.test(folded(r.cells[0].textContent)))?'Yardımcı malzeme, kablolar ve diğerleri':'Kablolar ve diğer malzemeler')+'  ›';
    if(button.textContent!==label)button.textContent=label;
    button.setAttribute('aria-expanded',String(table.hasAttribute('data-ts-open')));
    button.onclick=function(){
      if(table.hasAttribute('data-ts-open'))return;
      var cap=document.createElement('caption'), close=document.createElement('button'), shade=document.createElement('div');
      cap.className='ts-close';close.className='ts-rare';close.type='button';close.textContent='Diğer malzemeler  ·  Kapat ×';
      shade.className='ts-shade';cap.append(close);table.prepend(cap);table.before(shade);
      table.setAttribute('data-ts-open','');button.setAttribute('aria-expanded','true');table.scrollTop=0;
      function done(){
        table.removeAttribute('data-ts-open');cap.remove();shade.remove();button.setAttribute('aria-expanded','false');paint();
        document.removeEventListener('keydown',escape);watch.disconnect();if(button.isConnected)button.focus({preventScroll:true});
      }
      function escape(e){if(e.key==='Escape'&&!document.querySelector('dialog[open]'))done();}
      var watch=activeObserver(function(){if(!table.isConnected||!cap.isConnected)done();});
      watch.observe(document.body,{childList:true,subtree:true});
      close.onclick=shade.onclick=done;document.addEventListener('keydown',escape);close.focus({preventScroll:true});
    };
  }
  function paint(){
    var panel=document.getElementById(paneId);
    if(!panel)return;
    readJob();
    groups.forEach(function(g){
      var head=panel.querySelector('#'+g.heading);
      if(!head)return;
      mark(head,'data-tdk-yrd-heading',g.kind);
      if(/^(kurulan|alinan)\s*yrd\.?\s*malzeme$/.test(folded(head.textContent)))head.textContent=g.title;
    });
    panel.querySelectorAll('table').forEach(function(table){
      if(table.closest('.RadComboBox,.RadInput'))return;
      var rows=Array.from(table.tBodies).flatMap(function(body){return Array.from(body.rows);}).filter(function(r){
        return r.cells.length>=3 && r.cells.length<=7 && !r.querySelector('th') &&
          Array.from(r.cells).some(function(c){return c.querySelector('select,.RadComboBox')?.closest('table')===table;});
      });
      if(!rows.length)return;
      var grid=table.closest('.RadGrid')||table;
      var headers=readHeaders(grid);
      if(!headers.length && table.tHead)headers=Array.from(table.tHead.rows[0]?.cells||[]).map(function(c){return folded(c.textContent);});
      var cards=rows.map(function(r){return classify(r,headers);}).filter(Boolean);
      if(!cards.length)return;
      var kind=/alinan/.test(folded(grid.id))||table.querySelector('[data-tdk-yrd-cell=condition]')?'alinan':'kurulan';
      var head=panel.querySelector('#'+groups[kind==='alinan'?1:0].heading);
      if(head&&head.parentElement===grid.parentElement&&head.parentElement!==panel)mark(head.parentElement,'data-tdk-yrd-group',kind);
      mark(grid,'data-tdk-yrd-grid',kind);
      mark(grid,'data-tdk-yrd-cards','');
      mark(table,'data-tk-material','');
      const mrc=siteJob&&!/alinan/.test(folded(grid.id))?rows.filter(r=>r.hasAttribute('data-tdk-yrd-row')&&isMrc(r)):[];
      rows.forEach(r=>r.toggleAttribute('data-ts-mrc',mrc.includes(r)));
      if(!siteJob)rows.filter(r=>r.hasAttribute('data-tdk-adapter')).forEach(defaultAmount);
      else mrc.forEach(defaultMrc);
      groupExtras(table,grid,rows);
    });
  }
  var scheduled=false;
  function queue(){
    if(scheduled)return; scheduled=true;
    var next=function(){scheduled=false;paint();};
    if(typeof window.requestAnimationFrame==='function')window.requestAnimationFrame(next);else window.setTimeout(next,16);
  }
  function stil(){
    if(document.getElementById(cssId))return;
    var style=jobStyle(); style.id=cssId; style.textContent=css;
    (document.head||document.documentElement).appendChild(style);
  }
  bootStyle(stil);
  function boot(){
    stil();
    paint();
    ['input','change','tk-amount'].forEach(function(type){
      document.addEventListener(type,function(e){if(e.target.closest?.('#pwYrdMalzemeler'))queue();});
    });
    window.Sys?.Application?.add_load?.(queue);
    var observer=activeObserver(function(records){
      var panel=document.getElementById(paneId); if(!panel)return;
      if(records.some(function(r){
        // Kendi düğmelerimizin etiketleri değişince bütün tabloyu tekrar kurma.
        if(r.target.closest?.('.tdk-status-trigger,.ts-rare,[data-job-mirror]'))return false;
        if(r.addedNodes.length && !r.removedNodes.length && Array.from(r.addedNodes).every(n=>
          n.matches?.('.tdk-status-trigger,.ts-rare,[data-tdk-qty-one],[data-job-mirror]')))return false;
        return panel===r.target || panel.contains(r.target) || Array.from(r.addedNodes).some(function(n){
          return n===panel || (n.nodeType===1 && n.contains(panel));
        });
      }))queue();
    });
    observer.observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();




function serviceValue(doc, label) {
  var spans=doc.querySelectorAll('#divServisForm #printerGenerator span');
  for(var span of spans){
    if(label.test(span.textContent.trim()) && span.nextSibling && span.nextSibling.nodeType===3)
      return span.nextSibling.textContent.trim();
  }
  return '';
}
function serviceNumber(doc) {
  return serviceValue(doc,/^(?:Servis Formu\s*[-–]\s*)?Bildirim No\s*:$/i);
}
// Recognize an already rendered, upright QR in the thermal receipt. Do not
// read its contents, create a QR, or call the native printer/data services.
function receiptQrReady(doc) {
  var graphics=doc.querySelectorAll('#divServisForm #printerGenerator :is(img,canvas)');
  for(var el of graphics){
    var img=el.tagName==='IMG',w=img?el.naturalWidth:el.width,h=img?el.naturalHeight:el.height;
    if(!el.getClientRects().length || !w || !h || Math.abs(w-h)>Math.min(w,h)*0.1 || (img&&!el.complete))continue;
    try{
      var size=Math.min(384,w,h),probe=doc.createElement('canvas');probe.width=probe.height=size;
      var ctx=probe.getContext('2d',{willReadFrequently:true});
      ctx.fillStyle='white';ctx.fillRect(0,0,size,size);ctx.imageSmoothingEnabled=false;ctx.drawImage(el,0,0,size,size);
      var pixels=ctx.getImageData(0,0,size,size).data;
      function dark(x,y){var i=4*(y*size+x);return pixels[i]+pixels[i+1]+pixels[i+2]<300;}
      var left=size,top=size,right=-1,bottom=-1;
      for(var y=0;y<size;y++)for(var x=0;x<size;x++)if(dark(x,y)){
        left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
      }
      var width=right-left+1,height=bottom-top+1;
      if(width<21 || height<21 || Math.abs(width-height)>Math.max(2,width*0.04))continue;
      for(var modules=21;modules<=Math.min(177,width,height);modules+=4){
        function cell(x,y){return dark(left+Math.floor((x+0.5)*width/modules),top+Math.floor((y+0.5)*height/modules));}
        function finder(x,y){
          for(var row=0;row<7;row++)for(var col=0;col<7;col++){
            var distance=Math.max(Math.abs(row-3),Math.abs(col-3));
            if(cell(x+col,y+row)!==(distance!==2))return false;
          }
          return true;
        }
        if(!finder(0,0)||!finder(modules-7,0)||!finder(0,modules-7)||!cell(8,modules-8))continue;
        var good=true;
        for(var k=8;k<modules-8;k++)if(cell(k,6)!==(k%2===0)||cell(6,k)!==(k%2===0)){good=false;break;}
        if(good)return true;
      }
    }catch(e){/* Unreadable pixels provide no readiness signal. */}
  }
  return false;
}
function makeModeSwitch() {
  var toggle=document.createElement('button');
  toggle.type = 'button'; toggle.id = 'tdk-kart-btn'; toggle.setAttribute('role','switch');
  toggle.setAttribute('aria-label','TEKNOSER');
  toggle.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483647;display:inline-flex;align-items:center;gap:9px;border:0;border-radius:999px;padding:8px 14px 8px 18px;background:linear-gradient(#2c3036,#181b1f);font:800 14px system-ui,sans-serif;letter-spacing:.5px;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:box-shadow .2s';
    var l1 = document.createElement('span'); l1.textContent = 'TEKNOSER';
    var l2 = document.createElement('span'); l2.style.cssText = 'font-size:12px;font-weight:900;letter-spacing:1px';
    var dot = document.createElement('i'); dot.style.cssText = 'width:16px;height:16px;border-radius:50%;display:inline-block;transition:background .2s,box-shadow .2s';
  toggle.appendChild(l1); toggle.appendChild(l2); toggle.appendChild(dot);
  toggle.__paint = function (on) {
      if (toggle.__on === on) return; toggle.__on = on;
      l1.style.color='#e8f4f1';
      l2.textContent = on ? 'ON' : 'OFF';
      l2.style.color=on?'#9ce9c7':'#c6ced7';
      dot.style.cssText='width:11px;height:11px;border-radius:50%;background:'+(on?'#90dfbc':'#94a3af');
      toggle.style.cssText+=';background:#1c2b30;border:1px solid #48665f;box-shadow:0 3px 12px #0003;min-height:42px;padding:0 16px;gap:8px;font:750 13px system-ui';
      toggle.setAttribute('aria-checked',String(on));
    };
  return toggle;
}



function nativeUsable(el) {
  if(!el||el.disabled||el.getAttribute('aria-disabled')==='true'||!el.getClientRects().length)return false;
  var cs=getComputedStyle(el);
  return cs.visibility!=='hidden'&&cs.visibility!=='collapse'&&cs.display!=='none';
}
function nativeLabel(el) {
  return authFold(el.textContent||el.getAttribute('aria-label')||el.getAttribute('value')||el.getAttribute('alt')||el.getAttribute('title'));
}
function noticeWarning(text) {
  return /hata|uyari|error|warning|dogrulanamad|basarisiz|guvenlik|sifre|parola|oturum|onay|emin misiniz|istiyor musunuz|kabul|sozlesme|dogrulama kodu/.test(authFold(text));
}
// Sadece tanınan tek düğmeli mesajları kapat. Sonuç alınmazsa pencere görünür kalır.
const jobNoticeAttempts=new WeakMap();
function knownJobNotice(box){
  if(!detailPopup||!modeOn()||!box.isConnected||!box.getClientRects().length||box.getAttribute('aria-hidden')==='true')return;
  if([...box.querySelectorAll('select,textarea,input:not([type=hidden],[type=button],[type=submit]),[role=checkbox],.alert-danger')].some(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'))return;
  const buttons=[...box.querySelectorAll('button,input[type=button],input[type=submit],a[href],[role=button]')]
    .filter(b=>!b.matches('.tdk-ux,.swal2-close,.close,.btn-close,.tdk-info-toggle')&&b.getClientRects().length);
  const plain=s=>authFold(s).replace(/[^a-z0-9]/g,'');
  if(buttons.length!==1||buttons[0].disabled||!['ok','kapat','tamam'].includes(plain(buttons[0].textContent||buttons[0].value)))return;
  const visibleMessage=()=>plain(box.innerText).replace(/(ok|kapat|tamam)$/,'');
  const text=visibleMessage();
  const activation=/^teknoseruyariposterminaliicerisindeqnbfinansbankyadaykbterminaliyeralantumcagrilardaaktivasyonislemiyapilmasizorunluduryapilmamasihalindebankatarafindancezaiislemyapilmaktadirkontrolunuzlutfen$/.test(text);
  if(activation||text==='teknoserbilgilendirmeversiyonbilgisitoplama')return {text,button:buttons[0],activation};
}
function dismissKnownJobNotice(box){
  const notice=knownJobNotice(box);
  if(!notice){
    if(box.hasAttribute('data-ts-activation-pending'))box.removeAttribute('data-ts-activation-pending');
    if(!box.getClientRects().length||box.getAttribute('aria-hidden')==='true')jobNoticeAttempts.delete(box);
    return;
  }
  const {text,button,activation}=notice;
  if(!activation)box.removeAttribute('data-ts-activation-pending');
  const last=jobNoticeAttempts.get(box);
  if(last?.text===text&&last.button===button)return;
  jobNoticeAttempts.set(box,notice);
  if(activation)box.setAttribute('data-ts-activation-pending','');
  const reveal=()=>{
    if(activation&&jobNoticeAttempts.get(box)===notice)box.removeAttribute('data-ts-activation-pending');
  };
  setTimeout(()=>{
    if(jobNoticeAttempts.get(box)!==notice)return;
    const current=knownJobNotice(box);
    if(current?.text!==text||current.button!==button){reveal();return;}
    if(activation)setTimeout(reveal,450);
    button.click();
  },30);
}
if(detailPopup&&modeOn()){
  const mask=jobStyle();
  mask.textContent='html:not([data-job-native]) [data-ts-activation-pending]{clip-path:inset(100%)!important;pointer-events:none!important;transition:none!important}';
  (document.head||document.documentElement).appendChild(mask);
  let tsCnQ=0;const checkNotice=records=>{if(Array.isArray(records)&&!records.some(tsChanged))return;if(!tsCnQ)tsCnQ=requestAnimationFrame(()=>{tsCnQ=0;checkNotice0()})};
  const checkNotice0=()=>document.querySelectorAll('[data-ts-current-alert],.sweet-alert,.swal2-popup,.tdk-uyari,.swal-modal,.modal-content,.ui-dialog,.jconfirm-box,[data-ts-activation-pending]').forEach(dismissKnownJobNotice);
  new MutationObserver(checkNotice).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeOldValue:true,attributeFilter:['data-ts-current-alert','aria-hidden','hidden','class','style','disabled']});
  onLayout(checkNotice);
}
function decorateInformation(box){
  if(box&&box!==document.body)dismissKnownJobNotice(box);
  if(!box || box.querySelector('input[type=password]'))return;
  var heading=box.querySelector('h1,h2,h3,h4,.swal-title,.rwTitle,.modal-title,.swal2-title');
  if(box!==document.body && !/^teknoser\s+bilgilendirme/.test(authFold(heading?.textContent||box.textContent))){
    box.classList.remove('tdk-info-panel');
    box.querySelector('.tdk-info-toggle')?.remove();
    box.querySelector('.tdk-info-preview')?.classList.remove('tdk-info-preview');
    return;
  }
  box.classList.add('tdk-info-panel');
  var actions=Array.from(box.querySelectorAll('button,input[type=button],input[type=submit],a[role=button],.rwPopupButton')).filter(function(el){
    return !el.matches('.tdk-info-toggle,.swal2-close,.close,[data-dismiss=modal].btn-close') && /^(ok|tamam|kapat|evet|hayir|iptal|vazgec)$/.test(authFold(el.textContent||el.value)) && getComputedStyle(el).display!=='none';
  });
  actions.forEach(function(el){
    var label=authFold(el.textContent||el.value);
    if(label==='ok'&&actions.length===1){
      if(el.tagName==='INPUT')el.value='Kapat';
      else {
        var leaf=Array.from(el.querySelectorAll('*')).reverse().find(n=>authFold(n.textContent)==='ok')||el;
        var node=Array.from(leaf.childNodes).find(n=>n.nodeType===3&&authFold(n.nodeValue)==='ok');
        if(node)node.nodeValue='Kapat';
      }
      el.setAttribute('aria-label','Kapat');label='kapat';
    }
    if(el.dataset.tsAnswer!==label)el.dataset.tsAnswer=label;
  });
  // Yerel iletişim kutusunu gizleme veya otomatik yanıt verme.
  // Telerik aynı düğümü bir sonraki doğrulama mesajı için tekrar kullanabiliyor.
  if(actions.length>1||authFold(box.textContent).length<220||/hata|uyari|secilmemis|emin misiniz/.test(authFold(box.textContent))){
    box.querySelector('.tdk-info-toggle')?.remove();box.querySelector('.tdk-info-preview')?.classList.remove('tdk-info-preview');return;
  }

  var text=box.querySelector('.swal2-html-container,.rwAlertMessage,.rwAlertText,.modal-body,.swal-text,.sweet-alert p,[id*="aciklama" i]');
  if(!text)text=Array.from(box.querySelectorAll('p,span,td,div')).find(function(el){
    return !el.children.length && el.textContent.trim().length>90;
  });
  if(!text || text.querySelector('button,input,select,textarea,a,[role=button]') || text.matches('input,textarea,button,a'))return;
  var toggle=text.nextElementSibling;
  if(toggle?.classList.contains('tdk-info-toggle') && toggle._message===text.textContent)return;
  if(!toggle?.classList.contains('tdk-info-toggle')){
    toggle=document.createElement('button');
    toggle.type='button';
    toggle.className='tdk-info-toggle';
    text.after(toggle);
    text.addEventListener('click',function(){
      if(text.classList.contains('tdk-info-preview'))toggle.click();
    });
  }
  toggle._message=text.textContent;
  function expand(open){
    text.classList.toggle('tdk-info-preview',!open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.textContent=open?'Daralt':'Açıklamanın tamamını göster';
  }
  toggle.onclick=function(){expand(toggle.getAttribute('aria-expanded')!=='true');};
  expand(false);
  toggle.hidden=text.scrollHeight<=text.clientHeight+1 && text.clientHeight>0;
  if(toggle.hidden)expand(true);
}
const faultOrder=['Cihaz açılmıyor değiştirildi','Haberleşme ayarları yapıldı','Pil arızalı değiştirildi','GPRS haberleşmiyor değiştirildi','Genel bakım','SIM bozuk SIM değiştirildi'];
const faultKey=text=>authFold(text).replace(/[^a-z0-9]/g,'');
onLayout(()=>{
  const matches=[...document.querySelectorAll('form select')].filter(el=>
    /arizatipi/.test(faultKey(el.id+' '+el.name)) || [...(el.labels||[])].some(label=>faultKey(label.textContent)==='arizatipi') ||
    faultKey(el.closest('.controls-panel')?.querySelector('label')?.textContent)==='arizatipi');
  if(matches.length!==1)return;
  const field=matches[0],prior=detailEdits.get(editKey('fault'));
  if(tsFaultEmpty(field) && prior && !field.matches(':disabled,[readonly],[aria-disabled=true]')){
    const option=[...field.options].find(o=>o.value===prior&&!o.hidden&&!o.disabled&&!o.parentElement.disabled);
    if(option){field.selectedIndex=option.index;field.dispatchEvent(new Event('change',{bubbles:true}));}
  }
  // Varsayılan: Haberleşme ayarları yapıldı (kullanıcı sonra değiştirebilir; elle seçim ve kayıtlı seçim korunur).
  if(tsFaultEmpty(field)&&!prior&&!field.__tdkManual&&!field.matches(':disabled,[readonly],[aria-disabled=true]')){
    const def=[...field.options].find(o=>faultKey(o.label||o.text).includes('haberlesmeayarlariyapildi')&&!o.hidden&&!o.disabled&&!o.parentElement.disabled);
    if(def){field.selectedIndex=def.index;field.dispatchEvent(new Event('change',{bubbles:true}));}
  }
  choicePicker(field,'tdk-fault-button','Arıza Tipi');
});
// Sorunlu kapama: "Sorun nedeni" seçimi de kısa listeli açılır pencereyle seçilir (sık kullanılanlar önde, gerisi "Diğer"de).
const problemOrder=['cihazmevcutdegil','sureklikapali','adrestelefonhatali','firmanintalebiyok','sehirdisinda','yetkiliolmadigindan','ulasilamadi'];
onLayout(()=>{
  // Etiket <label>, panelin ilk öğesi ya da selectten önceki öğe olabilir; birden çok eşleşmede görünür olan seçilir.
  const txt=e=>faultKey(e?.textContent||'');
  const isProblem=el=>{
    if(/sorunneden/.test(faultKey(el.id+' '+el.name)))return true;
    if([...(el.labels||[])].some(l=>txt(l).startsWith('sorunneden')))return true;
    const panel=el.closest('.controls-panel,.form-group,td,tr,div');
    for(const c of [panel?.firstElementChild,panel?.querySelector('label,span,.control-label'),el.previousElementSibling,el.closest('.RadComboBox,div')?.previousElementSibling])
      if(c&&c!==el&&!c.contains(el)&&txt(c).startsWith('sorunneden'))return true;
    return false;
  };
  let matches=[...document.querySelectorAll('form select')].filter(el=>el.id!=='ddl_randevunedeni'&&!/randevu/i.test(el.id)&&isProblem(el));
  if(matches.length>1)matches=matches.filter(el=>el.getClientRects().length||document.getElementById('tdk-problem-button')?._field===el);
  if(matches.length===1)choicePicker(matches[0],'tdk-problem-button','Sorun Nedeni');
  const no=String(document.querySelector('[id$="inputBildirimNo"]')?.value||new URLSearchParams(location.search).get('bildirimno')||'').trim().replace(/^0+/,''),dd=document.querySelector('select[id$="ddlDurumDetay_pwDurumDetay"]');
  if(!no)return;
  const why=matches.length===1?faultKey(matches[0].selectedOptions[0]?.text):'';
  try{if(successStatus(dd)||tsRandevu())sessionStorage.removeItem('ts-sorun:'+no);else if(why&&!/^sec/.test(why))sessionStorage.setItem('ts-sorun:'+no,why);}catch(e){}
});
// Eksik/Arızalı malzemeler: Base, Paypass, Pinpad ve kablolar "Diğer" düğmesinin altında.
const ekMore=['base','paypass','paypasskablo','pinpad','pinpadkablo','powerkablo','telefonkablosu','yazarkasakablosu','yazarkasakablo'];
onLayout(()=>{
  const pane=document.getElementById('pwEksikAriza');if(!pane||!pane.getClientRects().length)return;
  for(const table of pane.querySelectorAll('table.rgMasterTable')){
    const rows=[...table.querySelectorAll(':scope>tbody>tr')].filter(r=>r.cells.length>1&&r.querySelector('input[type=checkbox]'));
    let n=0;
    rows.forEach(r=>{const k=faultKey(r.cells[0].textContent);const more=ekMore.includes(k);r.toggleAttribute('data-ts-ek-more',more);if(more)n++;});
    let b=table.nextElementSibling?.matches?.('button.ts-ek-more')?table.nextElementSibling:null;
    if(!n){b?.remove();continue;}
    if(!b){b=document.createElement('button');b.type='button';b.className='ts-ek-more';table.after(b);
      b.onclick=()=>{pane.toggleAttribute('data-ts-ek-open');scheduleLayout();};}
    const open=pane.hasAttribute('data-ts-ek-open'),t=open?'Diğer malzemeleri gizle ‹':'Diğer malzemeler ('+n+') ›';
    if(b.textContent!==t)b.textContent=t;b.setAttribute('aria-expanded',String(open));
  }
});
// İşlem bilgileri: "Müdahale edilen banka" boşsa iş emrinin bankası kendiliğinden seçilir (elle seçim korunur).
const tsBankTokens=[['ziraatkatilim','ziraatkatilim'],['vakifkatilim','vakifkatilim'],['emlakkatilim','emlakkatilim'],['kuveyt','kuveyt'],['albaraka','albaraka'],['turkiyefinans','turkiyefinans'],['garanti','garanti'],['deniz','deniz'],['ziraat','ziraat'],['isbank','is(bank|bankasi)'],['yapikredi','(yapikredi|ykb)'],['ykb','(yapikredi|ykb)'],['akbank','akbank'],['vakif','vakif'],['halk','halk'],['qnb','(qnb|finans)'],['finans','(qnb|finans)'],['teb','teb'],['ing','^ing'],['hsbc','hsbc'],['seker','seker'],['fiba','fiba'],['odea','odea']];
const tsBankCodes={gar:'garanti',den:'deniz',zrt:'ziraat',zkb:'ziraatkatilim',isb:'isbank',ykb:'yapikredi',yk:'yapikredi',akb:'akbank',vak:'vakif',vkf:'vakif',hlk:'halk',halk:'halk',fns:'finans',qnb:'qnb',teb:'teb',kvt:'kuveyt',kuv:'kuveyt',alb:'albaraka',sek:'seker',fib:'fiba',ode:'odea',vaktl:'vakifkatilim',vkt:'vakifkatilim',vakkatilim:'vakifkatilim',vakifkatilim:'vakifkatilim',emk:'emlakkatilim',tfk:'turkiyefinans'};
// Liste kodlarla (GAR, VAK…) gelir. Banka ana listede yoksa önce "Diğer" seçilir (sayfa yenilenir), sonra Diğer bankalar'dan seçilir.
// Her adım iş emri başına bir kez yapılır; kullanıcı bankayla ilgili bir seçim yaparsa otomatik seçim durur.
// Başlık şeridi yenileme sırasında kısa süre yok olabilir; sayfadaki iş değişmediği için son görülen değer kullanılır.
let tsHdrSon={raw:'',ad:''};
const tsHdr=()=>{const h=document.getElementById('tdk-hdr'),raw=h?.getAttribute('data-raw');if(raw)tsHdrSon={raw,ad:h.querySelector('span')?.textContent||''};return tsHdrSon;};
const tsJobNo=()=>String(tsHdr().raw).split(/\s\/\s/)[1]?.trim()||'';
const tsOtherBank=(pane,main)=>[...pane.querySelectorAll('select')].find(s=>s!==main&&(/diger.*bank|bank.*diger/.test(authFold(s.id))||/diger bankalar/.test(authFold(s.closest('.controls-panel')?.firstElementChild?.textContent))));
// Kullanıcının seçtiği Faaliyet Alanı, sayfa yenilenince yeniden AVM yapılmaz.
const tsSektorElle=()=>{try{return sessionStorage.getItem('ts-sektor-user:'+tsJobNo())==='1';}catch(_){return false;}};
document.addEventListener('change',e=>{
  if(!e.isTrusted||e.target?.tagName!=='SELECT'||!e.target.closest?.('#pwGenel'))return;
  if(e.target.id==='ddlPosSector'&&tsJobNo())try{sessionStorage.setItem('ts-sektor-user:'+tsJobNo(),'1');}catch(_){}
  const p=e.target.closest('#pwGenel'),main=p.querySelector('select[id$="ddl_mudahale_edilen_banka"]');
  if(e.target===main||e.target===tsOtherBank(p,main))try{sessionStorage.setItem('ts-bank-user:'+tsJobNo(),'1');}catch(_){}
},true);
// Seçilecek banka varsa {x,o,key} döner; seçimi tsBankaSec yapar.
function tsBankaPlan(){
  const pane=document.getElementById('pwGenel');
  const sel=pane?.querySelector('select[id$="ddl_mudahale_edilen_banka"]');
  const job=tsJobNo();
  if(!sel||!job||!modeOn()||!sel.getClientRects().length||sel.matches(':disabled,[readonly],[aria-disabled=true]'))return;
  // Otomatik deneme sayacı: sayfa yenilenip alan yine boş gelirse tekrar dener (iş emri başına en çok 3 kez, denemeler arası 6 sn).
  const ss=k=>{if(k.startsWith('ts-bank-user:')){try{return sessionStorage.getItem(k);}catch(_){return '1';}}
    let v=[0,0];try{v=JSON.parse(sessionStorage.getItem(k)||'[0,0]');}catch(_){}return v[0]>=3||Date.now()-v[1]<6000;};
  // Dolu alana hiç dokunulmaz; elle seçim zaten alanı doldurduğu için ayrıca engel gerekmez.
  const empty=x=>{const t=faultKey(x?.selectedOptions[0]?.text);return !x?.value||!t||/^(seciniz|seciminiz|secim)/.test(t);};
  const hdr=tsHdr();
  let k=faultKey(hdr.raw.split(/\s\/\s/)[0]);
  k=/^(?:vaktl|vkt|vak(?:if)?kat)/.test(k)?'vakifkatilim':tsBankCodes[k]||faultKey(hdr.ad)||k;if(tsBankCodes[k])k=tsBankCodes[k];
  const tok=tsBankTokens.find(t=>k.includes(t[0]));if(!tok)return;
  const re=new RegExp(tok[1]),kat=/katilim/.test(tok[0]);
  const match=x=>[...x.options].filter(o=>{let t=faultKey(o.text);t=tsBankCodes[t]||t;return o.value&&!o.disabled&&re.test(t)&&(kat||!/katilim/.test(t));});
  const pick=(x,o,key)=>({x,o,key});
  if(empty(sel)&&!ss('ts-bank-try1:'+job)){
    const hits=match(sel);
    if(hits.length===1)return pick(sel,hits[0],'ts-bank-try1:'+job);
    const other=[...sel.options].filter(o=>faultKey(o.text)==='diger'&&!o.disabled);
    if(!hits.length&&other.length===1)return pick(sel,other[0],'ts-bank-try1:'+job);
    return;
  }
  if(faultKey(sel.selectedOptions[0]?.text)==='diger'&&!ss('ts-bank-try2:'+job)){
    const o2=tsOtherBank(pane,sel);
    if(!o2||o2.disabled||!o2.options.length||!empty(o2))return;
    const hits=match(o2);if(hits.length===1)return pick(o2,hits[0],'ts-bank-try2:'+job);
  }
}
function tsBankaSec({x,o,key}){
  let v=[0,0];try{v=JSON.parse(sessionStorage.getItem(key)||'[0,0]');}catch(_){}if(!Array.isArray(v))v=[0,0];
  try{sessionStorage.setItem(key,JSON.stringify([v[0]+1,Date.now()]));}catch(_){}
  // Yalnız "Diğer" seçilince sayfa yenilenir: ikinci banka listesini site o zaman gönderir.
  const bag=faultKey(o.text)==='diger'?null:x.getAttribute('onchange');
  if(bag)x.removeAttribute('onchange');else tsOrtuTut();
  x.selectedIndex=o.index;
  try{for(const n of ['input','change'])x.dispatchEvent(new Event(n,{bubbles:true}));}finally{if(bag)x.setAttribute('onchange',bag);}
}
// Seçimi Bölüm 4 yapar; o çalışmıyorsa burada yapılır.
onLayout(()=>{if(tsGenelDolar||flowBusy())return;const b=tsBankaPlan();if(b)tsBankaSec(b);});
// Başlık şeridi geç oluşursa banka seçimi yine denensin.
// Yedek denetim: çoğu zaman bir şey değiştirmez, dokunuşu bekletmesin diye tarayıcı boşken çalışır.
for(const ms of [1200,3000,6000])setTimeout(()=>{const f=()=>{try{scheduleLayout();}catch(_){}};window.requestIdleCallback?requestIdleCallback(f,{timeout:1500}):f();},ms);
function statusPicker(){
  tsDurumSec(document.querySelector('#pwDurumDetay select#ddlDurumDetay_pwDurumDetay'));
  const reason=document.getElementById('ddl_randevunedeni');
  if(reason&&reason.getClientRects().length+(document.getElementById('tdk-reason-button')?1:0))choicePicker(reason,'tdk-reason-button','Randevu Nedeni');
}
// Durum Detay düğmeleri (kullanıcı isteği, 2026-12-27): solda Sorunlu, ortada küçük Randevu, sağda Başarılı.
// Sitenin başka seçeneği varsa (ÖKC'de Ara durum) altta tek büyük düğme olur. Düğme sitenin kendi kutusunu bir kez değiştirir.
const tsDurumTur=o=>{
  const t=authFold(o.label);
  if(!t||/^(sec|lutfen)/.test(t))return null;
  if(o.value==='SRNL'||/^sorunlu/.test(t))return['sorunlu',0,'Sorunlu'];
  if(o.value==='BEKL'||/^randevu/.test(t))return['randevu',1,'Randevu'];
  if(o.value==='BŞRL'||/^basarili/.test(t))return['basarili',2,'Başarılı'];
  const ad=o.label.trim().toLocaleLowerCase('tr');
  return['ara',3,ad.charAt(0).toLocaleUpperCase('tr')+ad.slice(1)];
};
function tsDurumSec(field){
  let kap=document.getElementById('ts-durum');
  if(!modeOn()||!field)return;
  const L=[...field.options].map(o=>[o,tsDurumTur(o)]).filter(([o,t])=>t&&!o.hidden).sort((a,b)=>a[1][1]-b[1][1]),imza=L.map(([o])=>o.value+'|'+o.label).join('¦');
  if(kap&&(kap._field!==field||kap._imza!==imza)){kap.remove();kap=null;}
  if(!L.length)return;
  if(!kap){
    kap=document.createElement('div');kap.id='ts-durum';kap._field=field;kap._imza=imza;
    kap.setAttribute('data-ts-ddw','');kap.setAttribute('role','group');kap.setAttribute('aria-label','Durum Detay');
    for(const [o,[tur,,ad]] of L){
      const b=document.createElement('button');b.type='button';b.dataset.d=tur;b.textContent=ad;b._o=o;b.title=o.label;
      b.addEventListener('click',e=>{
        e.preventDefault();e.stopPropagation();
        if(field.matches(':disabled,[readonly],[aria-disabled=true]')||o.disabled||!field.isConnected||!field.contains(o)||o.selected||kap.getAttribute('aria-busy')==='true'||flowBusy())return;
        // Site cevap verene kadar ikinci bir seçim gitmez.
        kap.setAttribute('aria-busy','true');setTimeout(()=>kap.removeAttribute('aria-busy'),8000);
        field.selectedIndex=o.index;
        if(e.isTrusted&&successStatus(field))armShortcut('status');
        field.dispatchEvent(new Event('input',{bubbles:true}));
        field.dispatchEvent(new Event('change',{bubbles:true}));
        tsDurumSec(field);scheduleLayout();
      });
      kap.append(b);
    }
    field.before(kap);
    jobPickers.set(field,{tabindex:field.getAttribute('tabindex'),'aria-hidden':field.getAttribute('aria-hidden')});
    field.tabIndex=-1;field.setAttribute('aria-hidden','true');field.classList.add('tdk-native-status');
  }
  const kapali=field.matches(':disabled,[readonly],[aria-disabled=true]');
  let secili='';
  for(const b of kap.children){
    const v=String(b._o.selected),off=kapali||b._o.disabled;if(b._o.selected)secili=b.dataset.d;
    if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v);
    if(b.disabled!==off)b.disabled=off;
  }
  if((kap.dataset.s||'')!==secili)kap.dataset.s=secili;
}
function choicePicker(field,buttonId,title){
  if(!modeOn() || !field || field.multiple || !window.HTMLDialogElement?.prototype.showModal)return;
  var trigger=document.getElementById(buttonId);
  if(trigger && trigger._field!==field){trigger.remove();trigger=null;}
  if(!trigger){
    trigger=document.createElement('button');
    trigger.type='button';
    trigger.className='tdk-status-trigger';
    trigger.id=buttonId;
    trigger._field=field;
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.addEventListener('click',function(){
      var dialog=document.createElement('dialog');
      dialog.id='tdk-status-dialog';
      dialog.setAttribute('aria-label',title);
      const fault=buttonId==='tdk-fault-button';
      const options=Array.from(field.options);
      function fill(items){items.forEach(function(option){
        if(option.hidden)return;
        var choice=document.createElement('button');
        choice.type='button';
        choice.textContent=option.label;
        choice.disabled=option.disabled || !!option.parentElement.disabled;
        choice.setAttribute('aria-pressed',String(option.selected));
        choice.addEventListener('click',function(event){
          dialog.close();
          if(field.matches(':disabled,[readonly],[aria-disabled=true]') || option.disabled || option.parentElement.disabled || !field.isConnected || !field.contains(option) || option.selected)return;
          if(fault)detailEdits.set(editKey('fault'),option.value);
          field.selectedIndex=option.index;
          field.dispatchEvent(new Event('input',{bubbles:true}));
          field.dispatchEvent(new Event('change',{bubbles:true}));
          if(field.isConnected)choicePicker(field,buttonId,title);
        });
        dialog.appendChild(choice);
      });
      }
      if(fault){
        const seen=new Set(),primary=[],extra=[];
        for(const opt of options){
          const key=faultKey(opt.label);
          if(!opt.value.trim()||!key||/^(seciniz|seciminiz|secim|lutfen.*seciniz)$/.test(key)||opt.hidden||seen.has(opt.value))continue;
          seen.add(opt.value);
          const index=faultOrder.findIndex(label=>key.includes(faultKey(label)));
          if(index<0)extra.push(opt);else if(!primary[index])primary[index]=opt;
        }
        extra.unshift(...primary.slice(2).filter(Boolean));
        fill(primary.slice(0,2));
        if(extra.length){
          const more=document.createElement('button');more.type='button';more.textContent='Diğer';
          more.onclick=()=>{dialog.replaceChildren();fill(extra);dialog.append(cancel);dialog.querySelector('button')?.focus();};
          dialog.append(more);
        }
      }else if(buttonId==='tdk-problem-button'){
        const primary=[],extra=[],seen=new Set();
        for(const opt of options){
          const key=faultKey(opt.label);
          if(!opt.value.trim()||!key||/^(seciniz|seciminiz|secim|lutfen.*seciniz)$/.test(key)||opt.hidden||seen.has(opt.value))continue;
          seen.add(opt.value);
          const index=problemOrder.findIndex(k=>key.includes(k));
          if(index<0)extra.push(opt);else if(!primary[index])primary[index]=opt;else extra.push(opt);
        }
        const first=primary.filter(Boolean);
        fill(first.length?first:extra);
        if(first.length&&extra.length){
          const more=document.createElement('button');more.type='button';more.textContent='Diğer';
          more.onclick=()=>{dialog.replaceChildren();fill(extra);dialog.append(cancel);dialog.querySelector('button')?.focus();};
          dialog.append(more);
        }
      }else if(buttonId==='tdk-reason-button'){
        const keep=['yetkilidahasonramudahaleistiyor','uyeisyeriacikdegil','sureklikapali','yetkiliolmadigindanislemyapilamadi','firmayaulasilamaditekrararanacak','adrestelefonhatalieksik','mukellefeulasmamis'];
        const short=[];
        keep.forEach(k=>{const o=options.find(opt=>!opt.hidden&&opt.value.trim()&&faultKey(opt.label).includes(k));if(o&&!short.includes(o))short.push(o);});
        // Listede olmayan randevu nedenleri "Diğer"de.
        const rest=options.filter(opt=>!opt.hidden&&opt.value.trim()&&!short.includes(opt)&&!/^(seciniz|seciminiz|secim)$/.test(faultKey(opt.label)));
        fill(short.length?short:options);
        if(short.length&&rest.length){
          const more=document.createElement('button');more.type='button';more.textContent='Diğer';
          more.onclick=()=>{dialog.replaceChildren();fill(rest);dialog.append(cancel);dialog.querySelector('button')?.focus();};
          dialog.append(more);
        }
      }else fill(options);
      var cancel=document.createElement('button');
      cancel.type='button';
      cancel.textContent='Vazgeç';
      cancel.onclick=function(){dialog.close();};
      dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
      dialog.addEventListener('close',()=>{if(trigger.isConnected)trigger.focus({preventScroll:true})},{once:true});
      dialog.appendChild(cancel);
      dialog.addEventListener('close',function(){dialog.remove();scheduleLayout();},{once:true});
      document.body.appendChild(dialog);
      dialog.showModal();
    });
    field.before(trigger);
    jobPickers.set(field,{tabindex:field.getAttribute('tabindex'),'aria-hidden':field.getAttribute('aria-hidden')});
    field.tabIndex=-1;
    field.setAttribute('aria-hidden','true');
    field.classList.add('tdk-native-status');
  }
  var selected=field.selectedOptions[0]?.label||'Seçiminiz';
  if(trigger.textContent!==selected)trigger.textContent=selected;
  const caption=title+' · '+selected,off=field.matches(':disabled,[readonly],[aria-disabled=true]');
  if(trigger.getAttribute('aria-label')!==caption)trigger.setAttribute('aria-label',caption);
  if(trigger.disabled!==off)trigger.disabled=off;
}
function appointmentLayoutStyle(){if(document.getElementById('tdk-appointment-v1'))return;const st=document.createElement('style');st.id='tdk-appointment-v1';st.textContent=`html body #pwGenel#pwGenel [data-job-pair]{flex:0 0 calc(50% - 4px)!important;width:calc(50% - 4px)!important;min-width:0!important;box-sizing:border-box!important;margin:0!important;align-self:stretch!important}html body #pwGenel#pwGenel [data-job-pair]:not(.controls-panel){padding:0!important;border:0!important;background:none!important;box-shadow:none!important}html body #pwGenel#pwGenel [data-job-pair]:not(.controls-panel) .controls-panel{width:100%!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}html body #pwGenel#pwGenel [data-ts-clock]>:first-child{min-height:30px!important;display:flex!important;align-items:flex-end!important;white-space:normal!important;line-height:1.2!important}html body #pwGenel#pwGenel [data-ts-clock]{align-self:flex-start!important}html[data-ts-theme=light] body select#ddl_randevunedeni{background:#16241f!important;color:#f2fff9!important;border:2px solid #5fb896!important;opacity:1!important;-webkit-text-fill-color:#f2fff9!important}
html[data-ts-theme=light] body :is(#tdk-fault-button,#tdk-reason-button,#tdk-problem-button):is(#tdk-fault-button,#tdk-reason-button,#tdk-problem-button):is(#tdk-fault-button,#tdk-reason-button,#tdk-problem-button):is(#tdk-fault-button,#tdk-reason-button,#tdk-problem-button){background:#e2f4eb!important;color:#173c2b!important;border:2px solid #5fb896!important;opacity:1!important;-webkit-text-fill-color:#173c2b!important}
html[data-ts-theme=light] body #sap_incident_screen :is(#tdk-fault-button,#tdk-reason-button,#tdk-problem-button){filter:invert(1) hue-rotate(180deg)!important}
/* Açık tema: iş emri ekranında hiçbir parça ters çevrilmez (üst kap artık filtresiz; geri çevirme kuralları açık renkli düğmeleri siyaha döndürüyordu). */html[data-ts-theme=light] body #sap_incident_screen#sap_incident_screen#sap_incident_screen#sap_incident_screen#sap_incident_screen,html[data-ts-theme=light] body #sap_incident_screen#sap_incident_screen#sap_incident_screen#sap_incident_screen#sap_incident_screen *{filter:none!important}
html[data-ts-theme=light] body #tdk-status-dialog#tdk-status-dialog#tdk-status-dialog#tdk-status-dialog{background:#edf8f2!important;color:#143628!important;border:1px solid #9fcdb6!important}
html[data-ts-theme=light] body #tdk-status-dialog#tdk-status-dialog#tdk-status-dialog#tdk-status-dialog :is(h2,h3,p,label,span,div){color:#143628!important}
html[data-ts-theme=light] body #tdk-status-dialog#tdk-status-dialog#tdk-status-dialog#tdk-status-dialog button{background:#f7fffb!important;color:#173c2b!important;border:1px solid #bfdbcd!important}
html[data-ts-theme=light] body #tdk-status-dialog#tdk-status-dialog#tdk-status-dialog#tdk-status-dialog button[aria-pressed=true]{background:#addfc5!important;color:#123326!important;border-color:#408463!important}
html[data-ts-theme=light] body #tdk-status-dialog#tdk-status-dialog#tdk-status-dialog#tdk-status-dialog button:last-child{background:transparent!important;color:#a3402a!important}
html[data-ts-theme=light] body #tdk-status-dialog::backdrop{background:#0e1a1466}html[data-tdk-appointment] body :is(#tdk-reason-button,select#ddl_randevunedeni){height:auto!important;min-height:44px!important;line-height:1.25!important;padding:8px 12px!important;font:700 15px/1.25 system-ui!important;box-sizing:border-box!important}html body #pwDosyalar>#sapscreenpanel_container_RMPsapscreen{display:flex!important;flex-direction:column!important;gap:14px!important;margin:8px 5px!important;padding:16px 14px!important;border-radius:16px!important;border:1px solid #33424a!important;background:#1f2a30!important;box-shadow:none!important}html body #pwDosyalar>#sapscreenpanel_container_RMPsapscreen>br{display:none!important}html body #pwDosyalar>#sapscreenpanel_container_RMPsapscreen>.controls-panel:not(:has(button,input:not([type=hidden]),select,textarea,.RadAsyncUpload,#inf:not(:empty),table,.RadGrid,a[href])){display:none!important}html body #pwDosyalar .RadAsyncUpload .ruDropZone{display:none!important}html body #pwDosyalar .RadAsyncUpload .ruSelectWrap>*{margin:0 auto!important}html body #pwDosyalar .controls-panel{margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;width:auto!important}html body #pwDosyalar .controls-panel>.controls-items-panel{display:block!important;width:100%!important;margin:0!important;padding:0!important;background:none!important;border:0!important}html body #pwDosyalar .controls-panel>.controls-items-panel:first-child:not(:has(button,input,select,.RadAsyncUpload,#inf)) :is(span,label){display:block!important;margin:0 0 6px!important;font:700 11px/1.2 system-ui!important;letter-spacing:.05em!important;text-transform:uppercase!important;color:#9fb4be!important}html body #pwDosyalar #tdk-file-button{width:100%!important;min-height:48px!important;border-radius:12px!important;box-sizing:border-box!important}html body #pwDosyalar .RadAsyncUpload,html body #pwDosyalar .RadAsyncUpload .ruInputs,html body #pwDosyalar .RadAsyncUpload li{width:100%!important;margin:0!important;padding:0!important;list-style:none!important;background:none!important;border:0!important}html body #pwDosyalar .RadAsyncUpload .ruSelectWrap{display:flex!important;align-items:center!important;justify-content:center!important;min-height:96px!important;border:2px dashed #4a6a62!important;border-radius:14px!important;background:#18302b!important;box-sizing:border-box!important}html body #pwDosyalar .tk-send,html body #pwDosyalar .tk-send #btnfileupload{width:100%!important;box-sizing:border-box!important}html body #pwDosyalar .tk-send #btnfileupload{min-height:52px!important;border-radius:12px!important;font:800 16px system-ui!important}html[data-tdk-files-view] body #tdk-quick #tdk-term{min-height:42px!important}html[data-ts-theme=light] body #pwDosyalar>#sapscreenpanel_container_RMPsapscreen{background:#1f2a30!important}html[data-ts-theme=light] body{background:#edf3f0!important}html[data-ts-theme=light] body #sap_incident_screen #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos{filter:none!important}html[data-ts-theme=light] body [data-ts-stuck][data-ts-stuck]#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos{background:#e3f1ec!important;box-shadow:0 0 0 100vw #e3f1ec!important}html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos,html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsLevel .rtsUL{background:#edf3f0!important;opacity:1!important}html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI .rtsLink{background:#fff!important;color:#1d4a39!important;border:1px solid #b9d8c8!important;opacity:1!important;filter:none!important;-webkit-text-fill-color:currentColor!important}html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI:is(.rtsSelected,:has(.rtsSelected)) .rtsLink,html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI .rtsLink.rtsSelected{background:#2f8f6a!important;border-color:#2f8f6a!important;color:#fff!important;box-shadow:none!important}html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsLink :is(.rtsOut,.rtsIn,.rtsTxt),html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsLink::after{color:inherit!important;-webkit-text-fill-color:currentColor!important;opacity:1!important}html[data-ts-theme=light] body :is(#tdk-topnav,#sap_incident_screen){filter:invert(1) hue-rotate(180deg) brightness(1.04) contrast(1.08)}/* Açık tema: özet kartı, Açıklama, Diğer bilgiler ve cihaz kutusu doğrudan açık renkte (sonradan boyanmayı beklemez, koyu iz kalmaz). */html[data-ts-theme=light]:not([data-job-native]) body #tdk-job-summary-v535#tdk-job-summary-v535#tdk-job-summary-v535{background:#f7fbf9!important;border-color:#cfe0d9!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important}html[data-ts-theme=light]:not([data-job-native]) body :is(#tdk-description,#tdk-client-more-v544):is(#tdk-description,#tdk-client-more-v544):is(#tdk-description,#tdk-client-more-v544){background:#f7fbf9!important;border-color:#cfe0d9!important;color:#26302c!important;-webkit-text-fill-color:#26302c!important}html[data-ts-theme=light]:not([data-job-native]) body :is(#tdk-description,#tdk-client-more-v544):is(#tdk-description,#tdk-client-more-v544):is(#tdk-description,#tdk-client-more-v544)>summary{background:#f7fbf9!important;color:#1d5e48!important;-webkit-text-fill-color:#1d5e48!important;border-color:#cfe0d9!important}html[data-ts-theme=light]:not([data-job-native]) body :is(#tdk-description,#tdk-client-more-v544):is(#tdk-description,#tdk-client-more-v544):is(#tdk-description,#tdk-client-more-v544)>summary::after{border-color:#2f7d61!important}html[data-ts-theme=light]:not([data-job-native]) body :is(#tdk-description,#tdk-client-more-v544):is(#tdk-description,#tdk-client-more-v544):is(#tdk-description,#tdk-client-more-v544) :is(p,div,span,strong,b,li,dd,dt,td,th,em):not(summary,summary *){color:#26302c!important;-webkit-text-fill-color:#26302c!important}html[data-ts-theme=light]:not([data-job-native]) body #tdk-cihaz#tdk-cihaz#tdk-cihaz{background:#f7fbf9!important;border-color:#cfe0d9!important}html[data-ts-theme=light]:not([data-job-native]) body #tdk-cihaz#tdk-cihaz#tdk-cihaz :is(b,strong,code,span,div):not(:has(*)):not(button,button *,small,label,[class*=lbl],[class*=label]){color:#26302c!important;-webkit-text-fill-color:#26302c!important}html[data-ts-theme=light]:not([data-job-native]) body #sap_incident_screen#sap_incident_screen :is(input:not([type=checkbox],[type=radio],[type=image],[type=button],[type=submit],[type=hidden]),textarea){background-color:#f4f8f6!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important;border-color:#cfe0d9!important}html[data-ts-theme=light]:not([data-job-native]) body #tdk-cihaz#tdk-cihaz#tdk-cihaz :is(div,label,a):not(:has(button)):not(button,button *){background:#fff!important;border-color:#cfe0d9!important}/* Açık tema: üst bar ters çevirme filtresi yerine gerçek renklerle (aynı görünüm, daha hafif). */html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav{filter:none!important;background:#81bfad!important;color:#c6e8dc!important;border-color:#c6e8dc!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav>a,html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav>a *{color:#0b3a28!important;-webkit-text-fill-color:#0b3a28!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav>a svg :is(path,polygon,rect){fill:#0b3a28!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav button{background:#bedfd6!important;color:#000901!important;border-color:#a1c2b8!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav #tk-sim-open svg{stroke:#033c72!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav #tk-stock-open svg{stroke:#003a18!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav button[title^=Gelen] svg{stroke:#572000!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav #ts-transfer-open svg{stroke:#4b2a86!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav [aria-label=Menü] svg{stroke:#0b3a28!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav :is(img,video,canvas,picture,[style*=background-image]){filter:none!important}html[data-ts-theme=light] body #sap_incident_screen:not(#_){background:#edf3f0!important;box-shadow:none!important}html[data-ts-theme=light] body :is(#tdk-topnav,#sap_incident_screen) :is(img,video,canvas,picture,table.RadCalendar,table.RadCalendarTimeView,[style*=background-image],#tdk-file-button){filter:invert(1) hue-rotate(180deg)!important}html body table.RadCalendar,html body table.RadCalendarTimeView{background:#edf8f2!important;border:1px solid #9fcfb7!important;border-radius:14px!important;box-shadow:0 12px 32px #0006!important;border-collapse:separate!important;border-spacing:0!important;overflow:hidden!important;color:#143628!important;font:600 15px system-ui!important}html body table.RadCalendar .rcTitlebar{background:#d3eee0!important;border:0!important;padding:6px 8px!important;height:auto!important}html body table.RadCalendar .rcTitle{font:800 15px system-ui!important;color:#143628!important;text-transform:capitalize}html body table.RadCalendar .rcTitlebar td:has(>:is(.rcFastPrev,.rcFastNext)),html body table.RadCalendar .rcTitlebar :is(.rcFastPrev,.rcFastNext){display:none!important}html body table.RadCalendar .rcTitlebar :is(.rcPrev,.rcNext){display:inline-flex!important;align-items:center!important;justify-content:center!important;width:36px!important;height:36px!important;border-radius:10px!important;background:#bfe3d0!important;font-size:0!important;text-decoration:none!important;color:#143628!important}html body table.RadCalendar .rcTitlebar .rcPrev::before{content:'‹';font:800 22px/1 system-ui}html body table.RadCalendar .rcTitlebar .rcNext::before{content:'›';font:800 22px/1 system-ui}html body table.RadCalendar .rcTitlebar .rcTitle{text-align:center!important;width:100%!important}html body table.RadCalendar .rcTitlebar>table,html body table.RadCalendar .rcTitlebar table{width:100%!important}html body table.RadCalendar caption,html body table.RadCalendar .rcTitlebar span:empty{display:none!important}html body table.RadCalendarTimeView th.rcHeader{font-size:0!important}html body table.RadCalendarTimeView th.rcHeader::after{content:'Saat seç';font:800 13px system-ui}html body table.RadCalendar .rcMain{padding:6px 8px 8px!important;background:none!important}html body table.RadCalendar .rcMainTable{border-collapse:separate!important;border-spacing:3px!important}html body table.RadCalendar .rcMainTable th{background:none!important;border:0!important;color:#3d6b57!important;font:700 12px system-ui!important;padding:4px 0!important}html body table.RadCalendar .rcMainTable :is(th[scope=row],.rcViewSel){display:none!important}html body table.RadCalendar .rcMainTable td{padding:0!important;border:0!important;background:none!important}html body table.RadCalendar .rcMainTable td a{display:flex!important;align-items:center!important;justify-content:center!important;width:40px!important;height:40px!important;margin:0 auto!important;padding:0!important;border-radius:10px!important;color:#143628!important;text-decoration:none!important;font:650 15px system-ui!important;background:#fff!important;border:1px solid #d3e6dc!important;box-sizing:border-box!important}html body table.RadCalendar .rcMainTable td a:hover{background:#c7ead8!important}html body table.RadCalendar .rcMainTable td.rcOtherMonth a{color:#9bb5a9!important;background:transparent!important;border-color:transparent!important}html body table.RadCalendar .rcMainTable td.rcWeekend a{color:#a2452c!important}html body table.RadCalendar .rcMainTable td:is(.rcSelected,.rcToday.rcSelected) a{background:#2f8f6a!important;border-color:#2f8f6a!important;color:#fff!important}html body table.RadCalendar .rcMainTable td.rcToday:not(.rcSelected) a{border:2px solid #2f8f6a!important}html body table.RadCalendarTimeView th.rcHeader{background:#d3eee0!important;border:0!important;padding:9px!important;font:800 0/1.2 system-ui!important;color:#143628!important;letter-spacing:.03em}html body table.RadCalendarTimeView td{padding:3px!important;border:0!important;background:none!important}html body table.RadCalendarTimeView td a{display:block!important;min-width:64px!important;padding:11px 6px!important;border-radius:10px!important;background:#fff!important;border:1px solid #d3e6dc!important;color:#143628!important;text-decoration:none!important;text-align:center!important;font:700 15px system-ui!important;font-variant-numeric:tabular-nums}html body table.RadCalendarTimeView td a:hover{background:#c7ead8!important}html body table.RadCalendarTimeView td.rcSelected a{background:#2f8f6a!important;border-color:#2f8f6a!important;color:#fff!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px 10px!important;align-items:start!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>*{grid-column:1/-1!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel:is(:has(#input_randevuveren),:has(#ddl_randevunedeni),:has([id*=date_islemtarihi]),:has([id*=date_randevutarihi]),:has([id*=time_mudahalesaati]),:has([id*=time_randevusaati])){grid-column:auto!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel{min-width:0!important;margin:0!important;padding:0!important;width:auto!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel:has(#input_randevuveren){order:1}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel:has(#ddl_randevunedeni){order:2}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel:has([id*=date_islemtarihi]){order:3}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel:has([id*=date_randevutarihi]){order:4}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel:has([id*=time_mudahalesaati]){order:5}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel:has([id*=time_randevusaati]){order:6}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel:has(textarea){order:7;grid-column:1/-1!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel>.controls-items-panel{display:block!important;width:100%!important;min-width:0!important;margin:0!important;padding:0!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap>.controls-panel>.controls-items-panel:first-child :is(span,label){display:block!important;margin:0 0 3px!important;font:700 10.5px/1.2 system-ui!important;letter-spacing:.05em!important;text-transform:uppercase!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap :is(input[type=text]:not(.rdfd_),select,textarea,.RadPicker,.RadPicker table){width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap :is(input[type=text]:not(.rdfd_),select){height:40px!important;min-height:40px!important;font-size:15px!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap input.rdfd_{display:none!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap textarea{height:52px!important;min-height:52px!important;resize:vertical}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap .RadPicker td.rcInputCell{width:100%!important;padding:0!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap .RadPicker td:not(.rcInputCell){width:42px!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap #ddl_randevunedeni.tdk-native-status{display:none!important}html[data-tdk-appointment] body #sapscreenpanel_container_RMPsapscreen.tdk-wrap #tdk-reason-button{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;width:100%!important;height:40px!important;padding:0 12px!important;border-radius:10px!important;font:650 14px system-ui!important;text-align:left!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important}html[data-tdk-appointment] body #tk-final-action{margin:8px 5px 10px!important;padding:8px!important}`;(document.head||document.documentElement).append(st);}
onStyle(appointmentLayoutStyle);
onLayout(appointmentLayoutStyle);
/* Hiza ve yazım: kenarlar aynı çizgide, etiketler Türkçe ve sitede yazıldığı gibi, simgeler tek çizgi stilinde. */
(function duzen(){
  if(window.top!==window||!/isemridetaypos/i.test(location.pathname))return;
  // Büyük harfe çeviren stiller "BITIS", "EKSIK" yazıyordu; dil Türkçe olunca "BİTİŞ", "EKSİK" olur.
  if(!document.documentElement.lang)document.documentElement.lang='tr';
  const pane=(id,rest)=>'html:not([data-job-native]) body '+('#'+id).repeat(8)+' '+rest;
  const form=rest=>pane('pwGenel','#sapscreenpanel_container_RMPsapscreen')+rest;
  const row=pane('pwMalzemeler','[data-tdk551-material-grid] .rgMasterTable tr[data-ts-ml]');
  const icon=(color,path)=>`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23${color}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='${path}'/%3E%3C/svg%3E")`;
  const label='>.controls-panel>.controls-items-panel:first-child:not(:only-child)';
  const style=jobStyle();style.id='ts-duzen';
  style.textContent=`@media screen{
    ${form(label)},${form(label+' :is(span,label)')},${form(' #divissahip .controls-items-panel:first-child')},${form(' #divissahip .controls-items-panel:first-child span')},${form(' #Label10::after')},
    ${pane('pwDosyalar','.controls-panel>.controls-items-panel:first-child:not(:only-child) :is(span,label)')},
    ${pane('pwDurumDetay','#sapscreenpanel_container_RMPsapscreen')+label}{
      text-transform:none!important;letter-spacing:0!important;font-weight:650!important}
    ${form(label+' :is(span,label)')},${form(' #Label10::after')}{font-size:12px!important;line-height:1.3!important}
    ${form('.tdk-wrap')}:not(#_,#__){row-gap:12px!important;padding:9px 10px 12px!important}
    ${form(label)}{margin-bottom:2px!important}
    ${pane('pwGenel','input[id*=date_islemtarihi]:not(.rdfd_)')}{padding-inline:12px 4px!important}
    html[data-ts-theme=light]:not([data-job-native]) body .content-main{background:#edf3f0!important}
    ${pane('pwDurumDetay','#sapscreenpanel_container_RMPsapscreen.tdk-wrap')}{margin-inline:4px!important}
    ${pane('pwDurumDetay',':is(#tdk-cihaz,#tdk-job-summary-v535)')}{width:100%!important;max-width:100%!important;flex-basis:100%!important;margin-inline:0!important;box-sizing:border-box!important}
    ${pane('pwEksikAriza','#sapscreenpanel_container_RMPsapscreen')}{max-width:none!important;margin-inline:4px!important}
    ${pane('pwEksikAriza','.chck_yrd_mlzm')},${pane('pwYrdMalzemeler','.chck_yrd_mlzm')}{display:block!important;margin:4px 4px 8px!important}
    ${pane('pwEksikAriza','table.rgMasterTable')}{width:100%!important}
    ${pane('pwYrdMalzemeler','')}>div{margin-inline:4px!important}
    ${pane('pwEksikAriza','.chck_yrd_mlzm>label')},${pane('pwYrdMalzemeler','.chck_yrd_mlzm>label')}{width:100%!important;margin:0!important}
    ${row}[data-ts-ml=k]{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) auto auto!important}
    ${row}[data-ts-ml=k][data-ts-sim]{grid-template-columns:minmax(0,1.9fr) minmax(0,1fr) auto auto!important}
    ${row}>td[data-tdk-serial-slot=field] input[type=text]{padding-inline:8px 4px!important;font-size:13.5px!important;letter-spacing:-.1px!important}
    ${row}[data-ts-sim]>td[data-tdk-serial-slot=field] input[type=text]{font-size:12.5px!important}
    ${row}>td:is([data-tdk-serial-slot=edit],[data-tdk-serial-slot=delete]) :is(input[type=image],img){
      height:44px!important;padding:44px 0 0!important;overflow:hidden!important;border-radius:10px!important;box-shadow:none!important;
      background-position:center!important;background-size:19px!important;background-repeat:no-repeat!important}
    /* Kabul edilen numara: işaret kutunun içinde sağda, silme düğmesi aynı satırda (kullanıcı isteği, 2026-12-27) */
    ${row}>td[data-tdk-serial-slot=ok]{grid-column:1!important;grid-row:1!important;justify-self:end!important;align-self:end!important;display:grid!important;place-items:center!important;width:34px!important;height:44px!important;padding:0!important;pointer-events:none!important;z-index:1}
    ${row}>td[data-tdk-serial-slot=ok]::before{content:none!important}
    ${row}>td[data-tdk-serial-slot=ok] img{box-sizing:border-box!important;width:20px!important;height:20px!important;min-width:0!important;min-height:0!important;margin:0!important;object-fit:contain!important}
    ${row}[data-ts-ok=evet]>td[data-tdk-serial-slot=ok] img{padding:20px 0 0!important;overflow:hidden!important;border-radius:50%!important;background:#98e4c5 ${icon('112b24','M7 12.5l3.5 3.5L17 9')} center/18px no-repeat!important}
    ${row}[data-ts-ok]>td[data-tdk-serial-slot=field] input[type=text]{padding-right:34px!important}
    ${row}[data-ts-sim]:not([data-ts-ok]) .RadComboBox .rcbInput{padding-inline:8px 22px!important;font-size:12.5px!important;letter-spacing:-.3px!important}
    ${row}[data-ts-ml=a]>td[data-tdk-serial-slot=ok]{grid-column:1/3!important}
    ${row}[data-ts-ok][data-ts-ml=k]{grid-template-columns:minmax(0,1fr) minmax(0,1.05fr) auto!important}
    ${row}[data-ts-ok][data-ts-ml=k][data-ts-uzun]{grid-template-columns:minmax(0,1.9fr) minmax(0,1fr) auto!important}
    ${row}[data-ts-ok][data-ts-ml=k][data-ts-kalem]{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) auto auto!important}
    ${row}[data-ts-ok]:not([data-ts-kalem])>td[data-tdk-serial-slot=edit]{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;pointer-events:none!important}
    ${row}[data-ts-uzun]>td[data-tdk-serial-slot=field] input[type=text]{font-size:12.5px!important;letter-spacing:-.25px!important}
    ${row}>td>:is(input[type=text],select),${row}>td .RadComboBox .rcbInput{height:44px!important;min-height:44px!important}
    ${row}[data-ts-ok=evet] .RadComboBox .rcbInput,${row}[data-ts-ok=evet] select:disabled{padding-inline:8px 4px!important;font-size:12.5px!important;letter-spacing:-.2px!important}
    ${row}[data-ts-ok=evet] .RadComboBox .rcbArrowCell{display:none!important}
    html[data-ts-theme=light]${row.slice(4)}>td[data-tdk-serial-slot=edit] input[type=image]{
      background-color:#e4f1f8!important;border:1px solid #b4d3e4!important;background-image:${icon('14557a','M4 20h4L19 9l-4-4L4 16v4M13.5 6.5l4 4')}!important}
    html[data-ts-theme=light]${row.slice(4)}>td[data-tdk-serial-slot=delete] :is(input[type=image],img){
      background-color:#fdecea!important;border:1px solid #efc3bb!important;background-image:${icon('a83a2a','M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13M10 11v5M14 11v5')}!important}
  }
  @layer tdkAppointmentControls{
    html[data-tdk-appointment]:not([data-job-native]) body #pwGenel .RadPicker td:not(.rcInputCell){width:50px!important;min-width:50px!important;max-width:50px!important}
    html[data-tdk-appointment]:not([data-job-native]) body #pwGenel .RadPicker td{vertical-align:top!important}
    html[data-tdk-appointment]:not([data-job-native]) body #pwGenel .RadPicker :is(.rcTimePopup,.rcCalPopup){height:44px!important;min-height:44px!important;max-height:44px!important}
  }`;
  (document.head||document.documentElement).append(style);
  // Sitenin kendi yazım yanlışları. Yalnız görünen etiket düzeltilir, alan adlarına ve değerlere dokunulmaz.
  const fixed=new WeakSet(),words=[[/Bitis(?=\s|:|$)/g,'Bitiş'],[/Musteri/g,'Müşteri'],[/Alışverisi/g,'Alışverişi']];
  function spell(){
    document.querySelectorAll('#sap_incident_screen :is(.controls-items-panel :is(span,label),.chck_yrd_mlzm label)').forEach(el=>{
      if(fixed.has(el))return;fixed.add(el);
      for(const n of el.childNodes)if(n.nodeType===3){let t=n.data;for(const [re,to] of words)t=t.replace(re,to);if(t!==n.data)n.data=t;}
    });
  }
  spell();onLayout(spell);
})();
function installDetailLayout(){
  var sheet=jobStyle();
  sheet.id='tdk-detail-mobile';
  sheet.textContent=`
@media screen {
  html body{padding-bottom:env(safe-area-inset-bottom)!important}
  html body #ctl00_ContentPlaceHolder1_RadTabPos .rtsLevel .rtsUL{
    background:#30302e!important;box-shadow:none!important;border:0!important
  }
  html body #tdk-quick>div:last-child{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px!important}
  html body #tdk-quick>div:last-child>button{width:100%!important;min-width:0!important;height:52px!important;border-radius:11px!important;box-sizing:border-box!important}
  html body #tdk-quick #tdk-term{grid-area:1/1;background:#4478a3!important;color:#fff!important}
  html body #tdk-quick #tdk-geri{grid-area:1/2;background:#343430!important;color:#f5f1e9!important}
  html body #tdk-quick #tdk-ileri{grid-area:1/3;background:#82cba7!important;color:#163026!important}
  html body #tdk-quick #tdk-kapat{grid-area:2/1/3/-1}
  html body #tdk-quick button>span:has(svg){display:none!important}
  html body #tdk-ids>button>span{font:650 11px/1.1 system-ui!important}
  html body #tdk-ids>button{border-radius:11px!important}
  html body #tdk-kart-btn{position:static!important;transform:none!important;display:flex!important;
    width:max-content!important;min-height:44px!important;margin:16px auto!important;box-shadow:none!important}
  html[data-tdk-files-active] body :is(#pwDurumDetay,#tdk-description,#tdk-client-more-v544,#tdk-job-calls-v535,#tdk-sla,#tdk-top,.tdk-desc){display:none!important}
  html body #tdk-quick#tdk-quick #tdk-ids:has(button){margin:5px 0!important;gap:6px!important}
  html body #tdk-quick#tdk-quick #tdk-ids>button{
    border:1px solid #56685f!important;border-radius:10px!important;background:#28372e!important;box-shadow:none!important
  }
  html body #tdk-quick#tdk-quick #tdk-ids>button span{color:#ade1c3!important}
  html body #tdk-hdr#tdk-hdr#tdk-hdr{
    background:#30332e!important;box-sizing:border-box!important;padding:9px 10px!important;
    border-radius:14px 14px 0 0!important;flex-wrap:wrap!important;gap:5px!important
  }
  html body #tdk-hdr#tdk-hdr#tdk-hdr span{
    max-width:100%!important;background:#40443d!important;color:#f6f5ed!important;border:1px solid #545a50!important;
    border-radius:7px!important;font:700 11px/1.3 system-ui!important;padding:3px 7px!important;overflow-wrap:anywhere;white-space:normal!important
  }
  html body #tdk-hdr#tdk-hdr#tdk-hdr span:first-child{background:var(--bk,#3c6453)!important}
  html body #sap_incident_screen>#tdk-hdr#tdk-hdr#tdk-hdr{border-radius:14px!important;margin:12px 4px 16px!important;border:1px solid #46453f!important}
  html[data-ts-theme=light] body #sap_incident_screen>#tdk-hdr#tdk-hdr#tdk-hdr{background:#fff!important;border-color:#c9d8d1!important}
  html[data-ts-theme=light] body #sap_incident_screen>#tdk-hdr#tdk-hdr#tdk-hdr span{background:#eef5f2!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important;border-color:#c6dbd2!important}
  html[data-ts-theme=light] body #sap_incident_screen>#tdk-hdr#tdk-hdr#tdk-hdr span:first-child{background:var(--bk,#3c6453)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:transparent!important}
  /* Açık tema: firma kartındaki rozetler (banka, bildirim no, iş tipi) açık zeminde koyu, okunur yazı. */
  html[data-ts-theme=light] body #tdk-job-summary-v535#tdk-job-summary-v535 .tdk35-chip{background:#eef5f2!important;background:color-mix(in srgb,var(--tone,#5b7d70) 14%,#ffffff)!important;border:1px solid var(--tone,#9fbfb2)!important;color:#17332b!important;color:color-mix(in srgb,var(--tone,#17332b) 62%,#000000)!important;-webkit-text-fill-color:currentColor!important;opacity:1!important}
  html[data-ts-theme=light] body #tdk-job-summary-v535#tdk-job-summary-v535 h2.tdk35-name{color:#1d5e48!important;-webkit-text-fill-color:#1d5e48!important}
  html[data-ts-theme=light] body #tdk-job-summary-v535#tdk-job-summary-v535 .tdk35-auth{color:#2c4a40!important;-webkit-text-fill-color:#2c4a40!important}
  html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos{
    background:#30332e!important;border:0!important;border-radius:0!important;box-sizing:border-box!important;
    padding:0 8px 6px!important;margin:0 4px!important;width:auto!important
  }
  html body #ctl00_ContentPlaceHolder1_RadTabPos .rtsLevel .rtsUL .rtsLI .rtsLink[data-tdk-caption]{
    width:100%!important;max-width:none!important;box-shadow:none!important;border-radius:10px!important
  }
  html body #ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI:is(.rtsSelected,:has(.rtsSelected)) .rtsLink[data-tdk-caption]{
    background:#98d8b4!important;border-color:#98d8b4!important;color:#153629!important
  }
  html body #tdk-quick#tdk-quick>div:last-child>button:is(#tdk-geri,#tdk-ileri,#tdk-term){
    border-radius:10px!important;box-shadow:none!important;justify-content:center!important;text-align:center!important;
    align-items:center!important;padding-inline:4px!important;border:1px solid #586159!important
  }
  html body #tdk-quick#tdk-quick #tdk-term{background:#3b5248!important;color:#d5f4e3!important}
  html body #tdk-quick#tdk-quick #tdk-ileri{background:#98d8b4!important;color:#153629!important}
  html body #tdk-job-summary-v535#tdk-job-summary-v535{
    padding:12px 12px 10px;background:#30332e;border:1px solid #495249;border-bottom:0;border-radius:14px 14px 0 0
  }
  html body #tdk-job-summary-v535 h2.tdk35-name{color:#afe5c9;font:750 17px/1.3 system-ui;margin:0 0 6px}
  html body #tdk-job-summary-v535 .tdk35-auth{font:550 13px/1.4 system-ui;color:#dae0d8;margin:6px 0 0}
  html body #tdk-job-summary-v535 .tdk35-chip{font:700 11px/1.3 system-ui;border-radius:7px;padding:3px 7px}
  html[data-tdk-detail-v535] body #pwDurumDetay{color:#f5f5ee;box-sizing:border-box;max-width:100%}
  html[data-tdk-detail-v535] body #pwDurumDetay .tdk-wrap:not(.tdk-rnd){
    border:0!important;box-shadow:none!important;padding:5px 8px!important;background:#30332e!important;row-gap:7px!important
  }
  html body #pwDurumDetay #tdk-status-label-v544{color:#c9e5d3!important}
  html body #tdk-description,html body #pwDurumDetay #tdk-client-more-v544{
    box-sizing:border-box!important;flex:0 0 100%!important;min-width:0!important;width:100%!important;
    margin:7px 0!important;padding:0!important;border:1px solid #4f5c52!important;border-radius:12px!important;
    background:#303732!important;color:#f5f5ed!important;text-align:left!important;overflow-wrap:anywhere
  }
  html body #tdk-description>summary,html body #tdk-client-more-v544>summary{
    position:relative!important;padding:12px 32px 12px 12px!important;font:700 14px/1.4 system-ui!important;color:#a7e6c4!important;cursor:pointer;
    box-sizing:border-box;min-height:46px;list-style:none
  }
  :is(#tdk-description,#tdk-client-more-v544)>summary::after{
    content:"";position:absolute;right:12px;top:14px;width:7px;height:7px;border:solid #a7e6c4;border-width:0 2px 2px 0;
    transform:rotate(45deg);margin:4px 3px 0 8px
  }
  :is(#tdk-description,#tdk-client-more-v544)[open]>summary::after{transform:rotate(225deg);margin-top:8px}
  /* Açıklama açılır/kapanır olduğu belli olsun: kapalıyken "Tamamını göster", açıkken "Kapat". */
  html body #tdk-description>summary strong::after{content:"Tamamını göster";float:right;margin-right:4px;font:700 12px/1.6 system-ui;opacity:.85;text-decoration:underline;text-underline-offset:3px}
  html body #tdk-description[open]>summary strong::after{content:"Kapat"}
  html body #tdk-description:not(:has(>p))>summary strong::after{content:none}
  html body #tdk-description>summary strong{font:750 14px system-ui;color:#a7e6c4}
  html body #tdk-description>summary span{
    display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
    color:#f0f3ec!important;font:550 14px/1.45 system-ui!important;margin-top:5px;white-space:normal!important
  }
  html body #tdk-description[open]>summary span:not(:only-child){display:none!important}
  html body #tdk-description>p{white-space:pre-wrap!important;color:#f5f6ee!important;font:500 15px/1.5 system-ui!important;margin:0 12px 12px}
  html body #tdk-description>small{display:block;margin:0 12px 10px;color:#bed1c5}
  #tdk-description #tdk-job-calls-v535{width:auto;margin:8px 10px}
  html body #pwDurumDetay #tdk-client-more-v544{clear:both;order:999}
  html[data-tdk-detail-v535] body #pwDurumDetay .tdk-wrap:not(:has(>:not([data-tdk-duplicate-name],.tdk-gone,.tdk-emp,[hidden]))){display:none!important}
  html body #tdk-client-more-v544 :is(.tdk-extra-values>div,.controls-panel){
    margin:0 10px 8px!important;width:auto!important;max-width:100%!important;padding:10px!important;
    background:#242a25!important;border:0!important;border-radius:9px!important;
    color:#f2f5ee!important;font:550 14px/1.45 system-ui!important;box-sizing:border-box!important
  }
  html body #tdk-client-more-v544 :is(.tdk-extra-values small,.controls-panel>:first-child){
    display:block!important;font:700 12px/1.4 system-ui!important;color:#a4dcbc!important;
    margin:0 0 4px!important;letter-spacing:0!important;text-transform:none!important
  }
  html body #tdk-client-more-v544 .controls-panel>:not(:first-child){
    font:550 14px/1.45 system-ui!important;color:#f4f5ee!important;white-space:normal!important;overflow-wrap:anywhere!important
  }
  html body #tdk-client-more-v544 :is(input,textarea,select){width:100%!important;box-sizing:border-box;max-width:100%!important}
  html body #tdk-top#tdk-top,html body #tdk-cihaz#tdk-cihaz{
    background:#30332e!important;border:1px solid #474f46!important;border-radius:12px!important;padding:9px!important;
    box-shadow:none!important;margin:6px 0!important;box-sizing:border-box!important
  }
  html body #tdk-top#tdk-top .tdk-ad{background:#252a26!important;border-left:3px solid #8cd5af!important;
    border-radius:9px!important;font:600 14px/1.45 system-ui!important;color:#f7f5ec!important;padding:10px!important}
  html body #tdk-top#tdk-top .tdk-mb a{border-radius:9px!important;min-height:44px!important;font:700 13px system-ui!important;box-shadow:none!important}
  html body #tdk-sla#tdk-sla .sla .slr{grid-template-columns:65px minmax(76px,1fr) auto!important;align-items:center!important}
  html body #tdk-sla#tdk-sla .sla .slr .tm.e{color:var(--sc)!important}
  html body #tdk-sla#tdk-sla .sla .slar{min-width:0!important;overflow-wrap:anywhere}
  html body #tdk-sla#tdk-sla .sla .slar b{white-space:normal!important}
  @media(max-width:420px){html body #tdk-sla#tdk-sla .sla{grid-template-columns:1fr!important}
    html body #tdk-sla#tdk-sla .sla .slar{flex-direction:row!important;gap:8px!important}}

  html body #tdk-sla .sla{
    display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;
    padding:10px!important;gap:8px!important;background:#262925!important;
    border:1px solid #494d46!important;border-left:3px solid var(--sc,#82cba7)!important;border-radius:12px!important
  }
  html body #tdk-sla .sla .slag{display:grid!important;grid-template-columns:1fr!important;gap:6px!important}
  html body #tdk-sla .sla .slag .slr{display:grid!important;grid-template-columns:64px 1fr auto!important;gap:4px!important;text-align:left!important}
  html body #tdk-sla .sla .slr b:is(.dt,.tm){font:650 13px/1.4 system-ui!important;font-variant-numeric:tabular-nums!important;color:#f5f3ec!important}
  html body #tdk-sla .sla .slar{max-width:none!important;background:#343a35!important;padding:7px!important;border-radius:9px!important}
  html body #tdk-sla .sla .slar b{font:700 15px system-ui!important;font-variant-numeric:tabular-nums!important}
  @media(max-width:390px){
    html body #tdk-sla .sla{grid-template-columns:1fr!important}
    html body #tdk-sla .sla .slar{display:flex!important;align-items:center;justify-content:space-between}
  }
  html body .tdk39-notice button{
    flex:none!important;min-width:82px!important;min-height:44px!important;max-width:44%!important;
    padding:4px 9px!important;border-radius:10px!important;border:1px solid #59846d!important;
    background:#283d32!important;color:#baf0d2!important;font:700 13px system-ui!important
  }
  html body #pwGenel #sapscreenpanel_container_RMPsapscreen .controls-panel :is(.RadPicker,.RadInput,.riSingle,.controls-items-panel,.rcTable,input[type=text],select){
    min-width:0!important;max-width:100%!important;width:100%!important;margin-inline:0!important;box-sizing:border-box!important
  }
  html body #pwGenel #sapscreenpanel_container_RMPsapscreen .RadPicker .rcTable{table-layout:fixed!important;border-spacing:0!important}
  html body #pwGenel #sapscreenpanel_container_RMPsapscreen .RadPicker .rcTable td:first-child{width:auto!important}
  html body #pwGenel .RadPicker td:has(:is(.rcTimePopup,.rcCalPopup)){width:36px!important;padding:0!important;vertical-align:middle!important}
  html body #pwGenel .RadPicker :is(.rcTimePopup,.rcCalPopup){
    display:grid!important;position:static!important;place-items:center!important;width:36px!important;height:44px!important;
    margin:0!important;padding:0!important;background:#303b34!important;color:#addec4!important;
    border-radius:8px!important;font-size:0!important;text-indent:0!important;transform:none!important
  }
  html body #pwGenel .RadPicker :is(.rcTimePopup,.rcCalPopup)>*{display:none!important}
  html body #pwGenel .RadPicker .rcTimePopup::before{content:"";width:16px;height:16px;border-radius:50%;border:2px solid currentColor;
    background:linear-gradient(currentColor 0 0) 7px 3px/2px 6px no-repeat,linear-gradient(currentColor 0 0) 8px 7px/5px 2px no-repeat}
  html body #pwGenel .RadPicker .rcCalPopup::before{content:"";width:15px;height:13px;border:2px solid currentColor;border-top-width:5px;border-radius:3px}
  html body #pwGenel #tdk-saatgir{background:#82cba7!important;color:#163026!important;border-radius:10px!important;min-height:44px!important;box-shadow:none!important}
  html body #pwDurumDetay #ddlDurumDetay_pwDurumDetay[data-tdk-st="none"]{background:#e2f4eb!important;color:#173c2b!important;border:1px solid #83bd9f!important}
  html body #tdk-fault-button + select.tdk-native-status{display:none!important}
  html body #tdk-problem-button + select.tdk-native-status{display:none!important}
  html body #pwDosyalar #tdk-ftype.tdk-native-status{display:none!important}
  html body #pwDurumDetay #ddlDurumDetay_pwDurumDetay.tdk-native-status{
    position:absolute!important;clip-path:inset(50%)!important;pointer-events:none!important;width:1px!important
  }
  html body #pwDosyalar #tdk-file-button.tdk-status-trigger{
    display:flex!important;align-items:center;justify-content:space-between;width:100%!important;min-height:48px;
    padding:8px 12px!important;box-sizing:border-box!important;border:1px solid #94cdb1;border-radius:10px;background:#e2f4eb;color:#143628;font:700 15px system-ui
  }
  .tdk-status-trigger::after{content:"";width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
  html body #tdk-status-dialog{max-height:80dvh;overflow-y:auto;overscroll-behavior:contain;width:min(360px,90vw);padding:12px;box-sizing:border-box;background:#edf8f2;color:#143628;border:1px solid #a4c9b5;border-radius:16px}
  #tdk-status-dialog::backdrop{background:#15201966}
  html body #tdk-status-dialog button{display:block;width:100%;min-height:46px;padding:8px 12px;margin:4px 0;border-radius:9px;border:1px solid #bfdbcd;background:#f7fffb;color:#173c2b;font:650 14px system-ui;text-align:left}
  html body #tdk-status-dialog button[aria-pressed=true]{background:#addfc5;border-color:#408463}
  html body #tdk-status-dialog button:disabled{opacity:.55}
  html body #ctl00_ContentPlaceHolder1_RadTabPos :is(.rtsLevel,.rtsUL){
    width:100%!important;max-width:100%!important;float:none!important;box-sizing:border-box!important;
    padding:0!important;margin:0!important;overflow:visible!important
  }
  html body #ctl00_ContentPlaceHolder1_RadTabPos .rtsLevel .rtsUL{
    display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important
  }
  html body #ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI .rtsLink[data-tdk-caption]{
    min-width:100%!important;max-width:100%!important;float:none!important;box-sizing:border-box!important
  }
  html body #ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI{
    width:100%!important;min-width:0!important;margin:0!important;padding:0!important
  }
  html body #ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI .rtsLink{
    display:flex!important;align-items:center!important;justify-content:center!important;
    height:46px!important;min-height:46px!important;width:100%!important;padding:0!important;
    box-sizing:border-box!important;border:1px solid #50514b!important;border-radius:11px!important;
    background:#353631!important;color:#f5f2ea!important;font:700 14px system-ui!important
  }
  html body #ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI:is(.rtsSelected,:has(.rtsSelected)) .rtsLink{
    background:#df8a68!important;color:#241c17!important;border-color:#df8a68!important
  }
  html body #ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI .rtsLink[data-tdk-caption] > *{display:none!important}
  html body #ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI .rtsLink[data-tdk-caption]::after{
    content:attr(data-tdk-caption)!important;display:block!important;position:static!important;
    width:auto!important;height:auto!important;background:none!important;color:inherit!important;font:inherit!important
  }
  html body :is(#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535):has(>button){
    gap:6px!important;grid-template-columns:repeat(2,minmax(0,1fr));box-sizing:border-box
  }
  html body :is(#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535):has(>button)>button{
    container-type:inline-size;display:grid!important;grid-template-columns:minmax(0,1fr)!important;
    text-align:left!important;align-content:center!important;gap:2px!important;box-sizing:border-box!important;
    min-width:0!important;height:44px!important;min-height:44px!important;padding:3px 7px!important
  }
  html body :is(#tdk-ids,#tdk-job-pins-v535) button>strong{
    display:block;white-space:nowrap;overflow-x:auto;scrollbar-width:none;max-width:100%;min-width:0;
    color:#fff;font:650 clamp(10px,11cqi,15px)/1.2 ui-monospace,monospace!important;letter-spacing:0!important
  }
  html body #pwBankalar tr[data-tdk-bank-row="new"]{
    grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:5px!important
  }
  html body #pwBankalar tr[data-tdk-bank-row="new"]>td[data-tdk-bank-cell="Banka tipi"]{
    grid-row:1!important;grid-column:3!important;justify-self:end;width:100%!important
  }
  html body #pwBankalar tr[data-tdk-bank-row="new"]>td[data-tdk-bank-cell="Banka"]{grid-column:1/3!important;margin-right:0!important}
  html body #pwBankalar tr[data-tdk-bank-row="new"]>td[data-tdk-bank-cell="Terminal no"]{grid-column:3/5!important}
  html body #pwBankalar tr[data-tdk-bank-row="new"]>td[data-tdk-bank-cell="Sil"]{grid-column:4!important}
  html body #pwBankalar tr[data-tdk-bank-row="new"]>td[data-tdk-bank-cell="Üye işyeri no"]{grid-column:1/3!important}
  html body #pwBankalar tr[data-tdk-bank-row="new"]>td[data-tdk-bank-cell]{padding-inline:2px!important}
  html body #pwBankalar tr[data-tdk-bank-row="new"]>td:is([data-tdk-bank-cell="Terminal no"],[data-tdk-bank-cell="Üye işyeri no"]) input{
    font:600 clamp(11px,3.25vw,14px) system-ui!important;padding-inline:3px!important
  }
}
`;
  sheet.textContent+=`
@media screen{
html body #pwYrdMalzemeler table[data-tk-material]{display:block!important;width:100%!important;min-width:0!important}
html body #pwYrdMalzemeler table[data-tk-material]>:is(colgroup,thead){display:none!important}
html body #pwYrdMalzemeler table[data-tk-material]>tbody{display:flex!important;flex-direction:column;width:100%!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-yrd-row]{display:grid!important;grid-template-columns:minmax(0,1fr) 110px!important;gap:6px!important;align-items:end!important;padding:8px!important;margin:3px!important;background:#303431!important;border:1px solid #474e49!important;border-radius:11px!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-adapter]{order:-1;background:#20493c!important;border:1px solid #71d8a8!important;border-left-width:5px!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-adapter]>td:first-child{color:#abf8d0!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-adapter]>td:first-child:before{content:"★  ";color:#91efbd}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell=material]{grid-area:2/1!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell=quantity]{grid-area:2/2!important;grid-template-columns:minmax(0,1fr) 60px!important;gap:5px!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell=quantity]:before{position:absolute;clip-path:inset(50%)}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell=quantity] :is(input[type=text],input[type=number]){background:#1f2623!important;color:#eaf8f0!important;border:1px solid #53695b!important;border-radius:9px!important;padding:0 2px!important;text-align:center!important;height:44px!important;font:700 15px system-ui!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-yrd-row]>td[data-tdk-yrd-cell=condition]{grid-area:3/1/4/-1!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-yrd-row] :is(.tdk-native-status,[data-tk-mirrored]){display:none!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-yrd-row] button.tdk-status-trigger{display:flex!important;align-items:center;justify-content:space-between;gap:6px;width:100%!important;min-width:0!important;box-sizing:border-box!important;margin:0!important;background:#1f2623!important;color:#e2f5eb!important;padding:5px 9px!important;font:700 12px/1.25 system-ui!important;white-space:normal!important;overflow-wrap:anywhere!important;text-align:left!important;border:1px solid #506358!important;border-radius:9px!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler button.tdk-status-trigger:after{flex:none;margin-right:2px}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tk-required]>td[data-tdk-yrd-cell=condition] button.tdk-status-trigger{border-color:#eca37a!important;color:#ffcca6!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tk-required]>td[data-tdk-yrd-cell=condition]:before{content:"Kullanıcı hatası · Seçim gerekli"!important;color:#ffc49b!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-adapter] [data-tdk-qty-one]{background:#98e2ba!important;border-color:#98e2ba!important;color:#132d22!important}
html body #pwGenel .controls-panel:has(>input[data-tk-original]):not(:has(input:not([data-tk-original]),select,textarea,button)){position:absolute!important;clip-path:inset(50%)!important;margin:0!important;padding:0!important}
html body #tk-complete{margin:0 5px;display:block;clear:both}
html body #tk-complete>button:not([hidden]){align-items:center;width:100%!important;box-sizing:border-box!important;padding:8px 12px!important;min-height:50px!important;border:1px solid #4a6556!important;border-radius:11px!important;margin:4px 0!important;box-shadow:none!important;font:700 13px system-ui!important}
html body #ts-hrk-sec[hidden]{display:none!important}
html body #tk-complete #tdk-kapat:not([hidden]){background:#96e3ba!important;color:#112f24!important;min-height:55px!important;font-size:16px!important}
html body #tk-complete button:disabled{opacity:.65}
html body #tk-complete:not(:has(#ts-hrk-sec:not([hidden]),#tdk-kapat[style*="inline-flex"],#ts-sf-print[style*="display: flex"])){display:none!important}
html body #tk-final-action{box-sizing:border-box;padding:12px;margin:10px 5px 16px;border:1px solid #46655e;border-radius:13px;background:#19302d;clear:both}
html body #tk-final-action #tdk-kapat{width:100%!important;min-height:50px!important;font:800 16px system-ui!important;color:#112f24!important;background:#98e4c4!important;box-shadow:none!important}
html body #tk-final-action #tdk-kapat:focus-visible{outline:3px solid #c8f6eb;outline-offset:3px}
html body #tk-final-action #tdk-kapat:disabled{opacity:.65}
@layer tdkAppointmentControls {
  html[data-tdk-appointment] #pwGenel .RadPicker td:has(:is(.rcTimePopup,.rcCalPopup)),
  html[data-tdk-appointment] #pwGenel .RadPicker :is(.rcTimePopup,.rcCalPopup) {
    box-sizing:border-box!important;width:44px!important;min-width:44px!important;max-width:44px!important
  }
  html[data-tdk-appointment] #pwGenel .RadPicker :is(.rcTimePopup,.rcCalPopup) {
    height:44px!important;min-height:44px!important;max-height:44px!important;transform:none!important
  }
  html[data-tdk-appointment] #tdk-quick>div:last-child>button,
  html[data-tdk-appointment] :is(#tdk-quick,#tk-complete,#tk-final-action) #tdk-kapat {
    box-sizing:border-box!important;width:100%!important;min-width:0!important;
    height:52px!important;min-height:52px!important;max-height:52px!important;
    transform:none!important;font:750 15px/1.2 system-ui!important
  }
}
html[data-tdk-files-view]:not([data-job-native]) body :is(#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535){display:none!important}
html[data-tdk-dim-genel]:not([data-job-native]) body #pwGenel:not(:has(#tk-complete)){opacity:.62}
html[data-tdk-dim-genel]:not([data-job-native]) body #pwGenel:focus-within{opacity:.88}
html body #pwDosyalar#pwDosyalar{padding:10px 9px 58px!important;background:#1b232c!important;border:1px solid #30404b!important;border-radius:16px!important}
html body #pwDosyalar#pwDosyalar .controls-panel:not(:empty){margin-block:9px!important}
html body #pwDosyalar#pwDosyalar :is(.tk-send,#tdk-ftype,.ruButton){min-height:46px!important;border-radius:11px!important;box-sizing:border-box!important}
html body #pwGenel [id="sapscreenpanel_container_RMPsapscreen"]>.controls-panel.controls-panel[data-ts-clock]{flex:0 1 calc((100% - 102px)/2)!important;width:calc((100% - 102px)/2)!important;min-width:0!important;box-sizing:border-box!important}
html body #pwGenel [data-ts-clock] :is(.RadPicker, .riTextBox){min-width:0!important;max-width:100%!important}
html body #pwGenel [data-ts-clock] input[id$="_dateInput"]{color:#ffd873!important;font:800 clamp(15px,3vw,21px)/1.15 system-ui!important;font-variant-numeric:tabular-nums!important;padding-inline:5px!important}
html body #pwGenel #tdk-saatgir{flex:0 0 86px!important;width:86px!important;min-height:44px!important;margin:4px 0!important;align-self:end;background:#98e4c4!important;color:#103228!important;padding:3px 4px!important;font:750 12px/1.15 system-ui!important}
html body #pwBankalar#pwBankalar tr[data-tdk-bank-row="old"]{grid-template-columns:1fr .8fr 1.4fr 1.2fr!important}
html body #pwBankalar#pwBankalar tr[data-tdk-bank-row="new"]{grid-template-columns:1fr .8fr 1.4fr 1.2fr auto!important}
html body #pwBankalar#pwBankalar tr[data-tdk-bank-row]>td[data-tdk-bank-cell]{grid-row:1!important;grid-column:auto!important;min-width:0!important;overflow-wrap:normal!important;padding-inline:3px!important}
html body #pwBankalar#pwBankalar tr[data-tdk-bank-row]>td[data-tdk-bank-cell="Sil"]{order:5!important}
html body #pwBankalar#pwBankalar tr[data-tdk-bank-row]>td[data-tdk-bank-cell] input:not([type=hidden]){min-width:0!important;max-width:100%!important}
html body [data-tdk-ghost],html body #pwGenel input[data-tk-original],html body #pwGenel input[data-tk-original]+label{position:absolute!important;clip-path:inset(50%)!important;pointer-events:none!important;margin:0!important}
html body #tdk-quick#tdk-quick>div:last-child>button:is(#tdk-geri,#tdk-ileri)[data-off="1"]{opacity:1!important;background:#303432!important;color:#a2aca7!important;border-color:#414843!important}
html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI:is(.rtsSelected,:has(.rtsSelected)) .rtsLink{background:#98dbb7!important;border-color:#98dbb7!important;color:#193629!important}
html body #tdk-hdr#tdk-hdr#tdk-hdr{height:auto!important;margin:5px 4px 0!important;width:auto!important;min-width:0!important;overflow:visible!important}
html body #tdk-hdr#tdk-hdr#tdk-hdr span{box-sizing:border-box!important;min-width:0!important}
html body #pwEksikAriza .rgMasterTable :is(td,th){font:650 13px system-ui!important;background:#29322e!important;color:#e6f6eb!important;border-color:#434e48!important;height:44px!important}
html body #pwEksikAriza .rgMasterTable th{background:#244337!important;color:#b6f3d1!important;font-size:11px!important}
html body #pwEksikAriza input[type=checkbox]:not([data-tdk-material-v547]){accent-color:#78d9aa;width:24px!important;height:24px!important}
html body #pwEksikAriza :is(legend,h3,h4,[id*=baslik i]){font:750 14px system-ui!important;box-sizing:border-box!important;background:#244337!important;color:#bcf8d8!important;padding:8px!important;border-radius:8px!important}
}
`;
  sheet.textContent+=`
  html body #tdk-hdr#tdk-hdr#tdk-hdr,html body #tdk-job-summary-v535 .tdk35-chips{
    box-sizing:border-box!important;min-width:0!important;width:calc(100% - 8px)!important;max-width:100%!important;
    flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;overscroll-behavior-x:contain
  }
  html body #tdk-hdr#tdk-hdr#tdk-hdr span,html body #tdk-job-summary-v535 .tdk35-chip{
    flex:0 0 auto!important;white-space:nowrap!important;max-width:none!important;overflow-wrap:normal!important
  }
  html body #tdk-hdr .ts-hk{display:flex!important;flex:1 1 0!important;min-width:0!important;gap:5px!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;overscroll-behavior-x:contain;border-radius:999px;
    -webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 14px),transparent)}
  html body #tdk-hdr .ts-hk::-webkit-scrollbar{display:none}
  html body #tdk-hdr .ts-hk::after{content:"";flex:0 0 9px}`;
  sheet.textContent+=`
  @media screen{
    html body #pwEksikAriza#pwEksikAriza :is([data-ts-fault-title],.ts-fault-title){
      display:block!important;float:none!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;height:auto!important;min-height:0!important;
      border:1px solid #3c564d!important;border-radius:13px!important;background:#203831!important;color:#bcf3d8!important;
      margin:8px 0!important;padding:12px!important;font:750 15px/1.35 system-ui!important;white-space:normal!important}
    html body #pwEksikAriza#pwEksikAriza [data-ts-fault-title] *{background:none!important;color:inherit!important;font:inherit!important}
    html body #pwEksikAriza#pwEksikAriza [data-ts-fault-list]{border-collapse:separate!important;border-spacing:0 5px!important;table-layout:fixed!important;background:transparent!important;width:100%!important;border:0!important}
    html body #pwEksikAriza#pwEksikAriza [data-ts-fault-list]>colgroup{display:none!important}
    html body #pwEksikAriza#pwEksikAriza [data-ts-fault-list] tr>:is(td,th){
      background:#28312f!important;color:#f2f9f6!important;border:0!important;height:50px!important;padding:0 3px!important;
      box-sizing:border-box!important;white-space:normal!important;font:650 14px/1.3 system-ui!important;text-align:center!important;width:24%!important}
    html body #pwEksikAriza#pwEksikAriza [data-ts-fault-list] tr>:first-child{
      width:52%!important;text-align:left!important;padding-left:10px!important;border-radius:12px 0 0 12px!important;overflow-wrap:break-word!important}
    html body #pwEksikAriza#pwEksikAriza [data-ts-fault-list] tr>:last-child{border-radius:0 12px 12px 0!important}
    html body #pwEksikAriza#pwEksikAriza [data-ts-fault-list] tr>:is(th,.rgHeader){color:#addec9!important;font-size:12px!important;height:36px!important;background:#192722!important}
    html body #pwEksikAriza#pwEksikAriza [data-ts-fault-list] td:has(input:checked){background:#564036!important}
    html body #pwEksikAriza#pwEksikAriza [data-ts-fault-list] input[type=checkbox]{width:26px!important;height:26px!important;margin:9px!important;vertical-align:middle!important;accent-color:#ffa77c;cursor:pointer}
    html body #pwEksikAriza#pwEksikAriza [data-ts-fault-list] input:disabled{cursor:default;opacity:.55}
    html body #tdk-topnav+#ts-detail-notice{position:fixed!important;left:0!important;z-index:101;box-sizing:border-box!important;display:block!important;width:100%!important;height:auto!important;max-height:30vh!important;overflow:auto!important;background:#402f29!important;color:#ffe1ce!important;border-left:4px solid #ffa57b!important;padding:10px 12px!important;white-space:normal!important;overflow-wrap:anywhere!important;font:650 14px/1.5 system-ui!important}
html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-extra-open] tr[data-tdk551-material-row]:not([data-ts-extra]){display:none!important}
html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-extra-open]{position:fixed!important;inset:8vh 0 auto!important;width:min(94vw,540px)!important;max-height:80dvh!important;overflow:auto!important;overscroll-behavior:contain;z-index:2147483001!important;background:#192730!important;margin:auto!important;border:1px solid #48665d!important;border-radius:14px!important;padding:8px!important;box-sizing:border-box!important}
html body #pwMalzemeler .ts-parts-shade{position:fixed;inset:0;background:#050e16bf;z-index:2147483000}
html body #pwMalzemeler .ts-extra-close{display:block;position:sticky;top:0;z-index:2;background:#213e37!important;color:#a6f0d1!important;width:100%;min-height:44px;border-radius:9px;font:750 15px system-ui}
html body #pwDurumDetay#pwDurumDetay .tdk-wrap.tdk-wrap:not(.tdk-rnd),
html body #pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen,
html body #pwMalzemeler#pwMalzemeler#pwMalzemeler tr[data-tdk551-material-row]{background:#202b33!important;border:1px solid #384b58!important;border-radius:13px!important;color:#e8f2fa!important}
html body #pwGenel#pwGenel .controls-panel :is(input[type=text],select,textarea):not(.rcbInput),html body #pwMalzemeler#pwMalzemeler [data-tdk551-material-row] :is(input[type=text],select):not(.rcbInput){background:#141f26!important;color:#eaf5fb!important;border-color:#466070!important;font:600 15px system-ui!important}
html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen>.controls-panel>:is(label,div):first-child:not(.controls-items-panel){font:700 12px/1.15 system-ui!important;color:#b6d8de!important}
html[data-tdk-files-view] body #tdk-quick#tdk-quick#tdk-quick#tdk-quick :is(#tdk-geri,#tdk-ileri){display:none!important}
html body :is(#tdk-ids#tdk-ids#tdk-ids#tdk-ids#tdk-ids,#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535,#x)>button[data-tdk-copied]>span{font-size:0!important}
html body button[data-tdk-copied]>span::after{content:"Kopyalandı ✓";font:800 11px/1.12 system-ui;color:#86efac}
html body button[data-tdk-copied]{border-color:#4ade80!important}
html body :is(#tdk-ids,#tdk-job-pins-v535)>button{cursor:pointer;-webkit-user-select:none;user-select:none}
html body #tdk-quick#tdk-quick#tdk-quick{position:sticky!important;top:54px!important;z-index:95!important}
html body #tdk-job-summary-v535#tdk-job-summary-v535,html body #tdk-hdr#tdk-hdr#tdk-hdr{background:#172c30!important;border-color:#365354!important;color:#c6eae2!important;margin-top:5px!important}
html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsLevel .rtsUL{display:flex!important;gap:6px!important;background:#15252d!important;padding:5px!important}
html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI:not([style*="display: none"]){flex:1 1 0!important;width:auto!important;min-width:0!important;margin:0!important}
html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsLI .rtsLink{background:#20313b!important;color:#c4dbe7!important;border:1px solid #3e5360!important;font:700 15px system-ui!important;min-height:44px!important}
html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL .rtsLI :is(.rtsLink.rtsSelected,[aria-selected=true]),html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsLI.rtsSelected .rtsLink{background:#244940!important;color:#aff6dd!important;box-shadow:inset 0 -3px #96e6c4!important}
html body #tdk-quick#tdk-quick#tdk-quick{background:#111c24!important;border:1px solid #395064!important;border-radius:12px!important;padding:7px!important;margin:6px 4px 10px!important}
html body #tdk-quick#tdk-quick>div:last-child>button{font:750 15px system-ui!important;height:46px!important;min-height:44px!important;box-shadow:none!important}
html body #tdk-quick#tdk-quick #tdk-term{background:#233b47!important;color:#c5e6ff!important;font-size:13px!important}
html body #tdk-quick#tdk-quick #tdk-geri{background:#293944!important;color:#f2f8ff!important;border:1px solid #547086!important}
html body #tdk-quick#tdk-quick #tdk-ileri{background:#98e4c4!important;color:#102c26!important}
html body #tdk-quick#tdk-quick #tdk-geri:before{content:"←  "}
html body :is(#tdk-fault-button#tdk-fault-button,#tdk-problem-button#tdk-problem-button).tdk-status-trigger{display:flex!important;align-items:center!important;justify-content:space-between!important;width:100%!important;max-width:none!important;box-sizing:border-box!important;min-height:50px!important;padding:8px 14px!important;border-radius:12px!important;background:#19382f!important;border:2px solid #77cfae!important;color:#c7ffe8!important;-webkit-text-fill-color:#c7ffe8!important;font:750 16px system-ui!important;text-align:left!important}
html:has(#tdk-job-pins-v535>button) body #tdk-ids#tdk-ids#tdk-ids#tdk-ids#tdk-ids{display:none!important}
html body #tdk-job-pins-v535#tdk-job-pins-v535{position:static!important;top:auto!important}
html body #tdk-quick#tdk-quick#tdk-quick :is(#tdk-term,#tdk-geri,#tdk-ileri)#tdk-x,html body #tdk-quick#tdk-quick#tdk-quick :is(#tdk-term,#tdk-geri,#tdk-ileri){flex:1 1 0!important;min-width:0!important;height:48px!important;min-height:48px!important;padding:0 10px!important;gap:6px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:12px!important;border:1px solid #3c5a52!important;box-shadow:none!important;font:750 15px/1 system-ui!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
html body #tdk-quick#tdk-quick#tdk-quick #tdk-term{flex:1.3 1 0!important;background:#24353e!important;color:#d6e8f0!important;-webkit-text-fill-color:#d6e8f0!important}
html body #tdk-quick#tdk-quick#tdk-quick #tdk-geri{background:#2b3438!important;color:#e5eef1!important;-webkit-text-fill-color:#e5eef1!important}
html body #tdk-quick#tdk-quick#tdk-quick #tdk-ileri{background:#2f8f6a!important;border-color:#2f8f6a!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
html body #tdk-quick#tdk-quick#tdk-quick :is(#tdk-term,#tdk-geri,#tdk-ileri) span{color:inherit!important;font:inherit!important;white-space:nowrap!important}
html[data-ts-theme=light] body #tdk-quick#tdk-quick#tdk-quick:not(#sap_incident_screen *) #tdk-term{background:#fff!important;color:#1e3a5f!important;-webkit-text-fill-color:#1e3a5f!important;border-color:#b9d3c7!important}
html[data-ts-theme=light] body #tdk-quick#tdk-quick#tdk-quick:not(#sap_incident_screen *) #tdk-geri{background:#fff!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important;border-color:#b9d3c7!important}
html body #tdk-quick#tdk-quick #tdk-ileri:after{content:"  →"}
html body #tdk-quick#tdk-quick :is(#tdk-ileri,#tdk-geri)>span:has(svg){display:none!important}
html body #tdk-status-dialog#tdk-status-dialog{background:#16232c!important;border:1px solid #48645f!important;padding:12px!important}
html body #tdk-status-dialog#tdk-status-dialog#tdk-status-dialog button{background:#24343f!important;color:#eef8fa!important;border:1px solid #435965!important;min-height:48px!important;margin:6px 0!important;font:700 15px system-ui!important}
html body #tdk-status-dialog#tdk-status-dialog#tdk-status-dialog button[aria-pressed=true]{background:#264c42!important;color:#9ff1cd!important;border-color:#86d4ba!important}
html body #tdk-status-dialog#tdk-status-dialog#tdk-status-dialog button:last-child{background:transparent!important;color:#ffcaba!important;text-align:center!important}
html body #tdk-status-dialog::backdrop{background:#070e16a8}
html body #pwGenel#pwGenel#pwGenel [data-job-company]{display:none!important}
html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen .controls-panel[data-job-pair]{flex:0 0 calc(50% - 4px)!important;width:calc(50% - 4px)!important;min-width:0!important;box-sizing:border-box!important}
html body #pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen>[data-ts-clock] :is(.rcTimePopup,.rcTimePopup:hover){max-width:25px!important}
html body #pwGenel#pwGenel [data-ts-clock] input[id$="_dateInput"]{font:800 clamp(16px,3.5vw,21px)/1.2 system-ui!important;color:#ffda7b!important;padding-inline:3px!important}
html body #pwGenel#pwGenel [data-ts-clock] input[id$="_dateInput"]{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
html body #pwGenel#pwGenel .ts-bank-picks{display:grid;grid-template-columns:repeat(auto-fit,minmax(82px,1fr));gap:6px;margin:7px 0}
html body #pwGenel#pwGenel .ts-bank-picks button{background:#253641!important;color:#e3f1fa!important;border:1px solid #435867!important;border-radius:10px!important;min-height:42px!important;white-space:normal!important;font:700 13px system-ui!important;padding:5px!important}
html body #pwGenel#pwGenel .ts-bank-picks button[aria-pressed=true]{background:#9ae4c5!important;color:#132c26!important}
html body #pwGenel#pwGenel .ts-bank-picks button[style*="--bk"]{background:color-mix(in srgb,var(--bk) 22%,#1d2a30)!important;border-color:color-mix(in srgb,var(--bk) 70%,#ffffff)!important;border-left:5px solid var(--bk)!important}
html body #pwGenel#pwGenel .ts-bank-picks button[aria-pressed=true]{background:var(--bk,#9ae4c5)!important;color:#fff!important;border-color:#fff!important;box-shadow:0 0 0 3px #9ae4c5!important}
html body #pwGenel#pwGenel .ts-bank-picks button:not([style*="--bk"])[aria-pressed=true]{color:#132c26!important}
html body #pwGenel#pwGenel .ts-bank-cur{display:flex;align-items:center;min-height:44px;margin:6px 0 2px;padding:0 12px;border-radius:10px;background:var(--bk,#1f5240);color:#fff;font:800 15px system-ui;border:2px solid #9ae4c5;box-sizing:border-box}
html body #pwGenel#pwGenel .ts-bank-cur[data-empty]{background:transparent;color:#cfe0d9;border:1px dashed #6f8c84;font-weight:650}
html[data-ts-theme=light] body #pwGenel#pwGenel .ts-bank-picks button[style*="--bk"]{background:color-mix(in srgb,var(--bk) 12%,#ffffff)!important;color:color-mix(in srgb,var(--bk) 75%,#000000)!important}
html[data-ts-theme=light] body #pwGenel#pwGenel .ts-bank-picks button[style*="--bk"][aria-pressed=true]{background:var(--bk)!important;color:#fff!important}
html[data-ts-theme=light] body #pwGenel#pwGenel .ts-bank-cur[data-empty]{color:#4a6a62;border-color:#9fcdb6}
html body #pwGenel#pwGenel select:has(+.ts-bank-cur+.ts-bank-picks):not(:focus),html body #pwGenel#pwGenel select:has(+.ts-bank-picks):not(:focus){position:absolute!important;clip-path:inset(50%)!important;width:1px!important;min-width:1px!important}
html body #pwBankalar#pwBankalar [data-tdk-bank-row] :is(input[type=text],select){width:100%!important;min-width:0!important;box-sizing:border-box!important;padding-inline:3px!important}
html body #pwBankalar#pwBankalar tr[data-tdk-bank-row]{gap:5px!important;padding:7px 4px!important;background:#212e36!important;border:1px solid #38515c!important}
html body #pwBankalar#pwBankalar tr[data-tdk-bank-row]>td[data-tdk-bank-cell]{overflow-wrap:anywhere!important}
@media(max-width:520px){html body #pwBankalar#pwBankalar tr[data-tdk-bank-row][data-tdk-bank-row]{grid-template-columns:minmax(0,.85fr) minmax(0,.74fr) minmax(0,1.44fr) minmax(0,1.19fr)!important}html body #pwBankalar#pwBankalar tr[data-tdk-bank-row][data-tdk-bank-row]>td[data-tdk-bank-cell]{grid-row:1!important}}
@media(max-width:520px){html body #pwBankalar#pwBankalar tr[data-tdk-bank-row="new"]>td[data-tdk-bank-cell="Sil"]{grid-column:1/-1!important;grid-row:2!important;justify-self:end!important}html body #pwBankalar#pwBankalar tr[data-tdk-bank-row] td[data-tdk-bank-cell]{align-self:end!important;padding-inline:0!important;font:700 clamp(11px,3.2vw,14px)/1.3 system-ui!important}html body #pwBankalar#pwBankalar [data-tdk-bank-cell] :is(input[type=text],select){font:600 clamp(11px,3.25vw,14px) system-ui!important;padding-inline:1px!important}}
html body #pwGenel#pwGenel #tdk-saatgir{min-height:44px!important;max-width:86px!important;white-space:normal!important;line-height:1.2!important}
html body #pwDosyalar#pwDosyalar :is(.ruInputs,.ruFileWrap,.controls-panel){margin-block:8px!important;max-width:100%!important}
html body #pwDosyalar#pwDosyalar :is(.ruButton,button,input[type=button]){margin:4px 5px 4px 0!important;border-radius:11px!important}
html body #pwDosyalar#pwDosyalar .controls-panel{background:#212e37!important;border:1px solid #394e59!important;border-radius:12px!important;padding:10px!important}
html body #pwDosyalar#pwDosyalar .ruInputs{display:grid!important;gap:10px!important}html body #pwDosyalar#pwDosyalar [data-ts-answer]{min-height:44px!important}html body #pwDosyalar#pwDosyalar .ruFileWrap{border-radius:11px!important;background:#15232b!important}
html[data-ts-job-shell]:not([data-job-native]) body :is(.breadcrumb,.page-bar,.page-breadcrumb):not(:has(input,button,select,[role=alert])){display:none!important}
html body #pwGenel#pwGenel [data-job-pair] :is(input,select){width:100%!important;min-width:0!important;box-sizing:border-box!important}
html body #pwGenel#pwGenel .controls-panel[data-job-pair]>:first-child{height:28px!important;display:flex!important;align-items:end!important;font:650 11px/1.2 system-ui!important;white-space:normal!important}
html body #pwMalzemeler#pwMalzemeler#pwMalzemeler [data-tdk551-material-grid]:not([data-extra-open]) tr[data-ts-extra]:not([data-ts-dolu]){display:none!important}
html body #pwMalzemeler .ts-extra-btn,html body #pwYrdMalzemeler#pwYrdMalzemeler button.ts-rare{width:100%!important;min-height:44px!important;background:#21333c!important;color:#c2e7ed!important;border:1px solid #435e66!important;border-radius:10px!important;font:700 14px system-ui!important;margin:4px 0!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler [data-tdk-yrd-heading=alinan]{margin-top:16px!important;border-top:2px solid #936e57!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler#pwYrdMalzemeler tr[data-tdk-yrd-row]{padding:5px!important;gap:3px!important;margin:2px!important}
html body #pwYrdMalzemeler#pwYrdMalzemeler [data-tdk-yrd-heading]{padding-block:7px!important;min-height:0!important}
html body :is(#tdk-job-calls-v535,#tdk-top,#tdk-description) a[href^="tel:"]{background:#99e3c3!important;color:#0e3026!important;border-radius:12px!important;min-height:44px!important;font:750 15px system-ui!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla.sla{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:9px!important;padding:10px!important;border-radius:13px!important;background:#16232d!important;border:1px solid #364d59!important;margin:9px 0!important;font-family:system-ui!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla .slag{display:grid!important;gap:5px!important;min-width:0}
html body #tdk-sla#tdk-sla#tdk-sla .sla .slag .slr{display:grid!important;grid-template-columns:70px auto auto!important;align-items:center!important;gap:6px!important;text-align:left!important;justify-content:start!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla .slr .lb{font:650 12px system-ui!important;color:#aeccdb!important;background:none!important;padding:0!important;text-align:left!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla .slr b.dt,html body #tdk-sla#tdk-sla#tdk-sla .sla .slr b.tm{font:650 14px/1.35 system-ui!important;color:#eef7ff!important;font-variant-numeric:tabular-nums!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla .slr b.tm{font-weight:800!important;color:#ace9d2!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla .slar{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;max-width:none!important;background:#213e39!important;color:#a4ebcc!important;padding:8px 12px!important;border-radius:10px!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla.soon .slar{background:#473724!important;color:#ffd99b!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla.over .slar{background:#482d34!important;color:#ffbac1!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla.fut .slar{background:#233b55!important;color:#abd4ff!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla .slar b{font:800 18px system-ui!important;white-space:nowrap!important;font-variant-numeric:tabular-nums!important;color:inherit!important}
html body #tdk-sla#tdk-sla#tdk-sla .sla .slar small{font:700 11px system-ui!important;color:inherit!important}
@media(max-width:430px){html body #tdk-sla#tdk-sla#tdk-sla .sla.sla{grid-template-columns:1fr!important}html body #tdk-sla#tdk-sla#tdk-sla .sla .slag .slr{grid-template-columns:1fr auto auto!important}html body #tdk-sla#tdk-sla#tdk-sla .sla .slar{flex-direction:row!important;justify-content:space-between!important;padding:5px 10px!important}}  }`;
  let lastFaultPane=null;
  function faultLayout(){
    const pane=document.getElementById('pwEksikAriza');
    if(!pane||pane===lastFaultPane)return;
    lastFaultPane=pane;
    for(const item of pane.querySelectorAll('div,span,label,b,strong,legend,h2,h3,h4,td')){
      if(item.children.length>3||item.querySelector('input,button,select,table'))continue;
      if(/^eksik(?:ve)?arizalimalzemeler$/.test(authFold(item.textContent).replace(/[^a-z]/g,''))&&!item.parentElement.closest('[data-ts-fault-title]')){
        item.toggleAttribute('data-ts-fault-title',true);
      }
    }
    pane.querySelectorAll('table').forEach(table=>{
      for(const row of table.rows){
        if(row.cells.length!==3)continue;
        const options=Array.from(row.querySelectorAll('input[type=checkbox]')).filter(n=>n.closest('table')===table);
        if(options.length!==2)continue;
        table.toggleAttribute('data-ts-fault-list',true);
        table.closest('.RadGrid')?.querySelector('.rgHeaderDiv table')?.toggleAttribute('data-ts-fault-list',true);
        options.forEach((input,i)=>{
          if(!input.labels?.length&&!input.hasAttribute('aria-label'))input.setAttribute('aria-label',row.cells[0].textContent.trim()+(i?' arızalı':' eksik'));
        });
      }
    });
  }
  function topNotice(){
    const nav=document.getElementById('tdk-topnav');let banner=document.getElementById('ts-detail-notice');
    if(!nav){banner?.remove();return;}
    const bottom=nav.getBoundingClientRect().bottom;
    const messages=new Set();
    for(const el of document.querySelectorAll('[role=alert],.alert-danger,.validation-summary-errors,.field-validation-error,[id*=lblHata i],[id*=lblError i],[id*=lblMesaj i],[id*=lblUyari i],font[color=red i],span[style*="color" i],div[style*="color" i]')){
      if(el.closest('#ts-detail-notice,#ts-job-update,#tdk-topnav,.tdk-info-panel,dialog,.sweet-alert,.swal2-popup,[id^=tdk-],table.rgMasterTable')||el.children.length>4||el.querySelector('button,input,table,select'))continue;
      const rect=el.getBoundingClientRect();
      if(rect.top>=bottom||rect.bottom<=0||!rect.width)continue;
      const cs=getComputedStyle(el);if(cs.visibility!=='visible'||cs.opacity==='0')continue;
      const [r,g,b]=(cs.color.match(/[0-9]+/g)||[]).map(Number);
      if(!(r>120&&r>g*1.35&&r>b*1.25)&&!el.matches('[role=alert],.alert-danger,.validation-summary-errors,.field-validation-error'))continue;
      const text=el.textContent.trim();if(text&&!nativeJobBusy(text))messages.add(text);
    }
    if(!messages.size){banner?.remove();return;}
    if(!banner){banner=document.createElement('div');banner.id='ts-detail-notice';banner.setAttribute('role','status');nav.after(banner);}
    banner.style.top=Math.ceil(bottom)+'px';
    const value=Array.from(messages).join(' · ');if(banner.textContent!==value)banner.textContent=value;
  }
  faultLayout();onLayout(faultLayout);onLayout(topNotice);
  let statusFrame=0;
  function refreshStatus(){
    if(statusFrame)return;
    statusFrame=requestAnimationFrame(()=>{statusFrame=0;topNotice();faultLayout()});
  }
  const statusObserver=new MutationObserver(changes=>{
    if(lastFaultPane&&changes.some(c=>lastFaultPane.contains(c.target)))lastFaultPane=null;
    if(changes.some(c=>!c.target.closest?.('#ts-detail-notice')&&
      ((c.target.nodeType===3?c.target.parentElement:c.target)?.closest?.('#pwEksikAriza,[role=alert],.alert-danger,[id*=lbl i]')||Array.from(c.addedNodes).some(n=>n.nodeType===1&&
      (n.matches('#pwEksikAriza,[role=alert],.alert-danger,[id*=lbl i],span[style*=color i],font[color]')||n.querySelector('#pwEksikAriza,[role=alert],.alert-danger'))))))refreshStatus();
  });
  statusObserver.observe(document.body,{childList:true,subtree:true,characterData:true});
  let noticeFrame=0;
  window.addEventListener('scroll',()=>{if(!noticeFrame&&document.getElementById('ts-detail-notice'))noticeFrame=requestAnimationFrame(()=>{noticeFrame=0;topNotice()});},{passive:true});
  document.head.appendChild(sheet);
  function currentStage(){
    if(document.querySelector('select[data-job-answer]')?.getClientRects().length)return 'Banka kontrolü';
    const stages={pwGenel:'İşlem bilgileri',pwMalzemeler:'POS ve SIM',pwYrdMalzemeler:'Yardımcı malzeme',pwEksikAriza:'Eksik ve arızalı',pwBankalar:'Bankalar'};
    for(const [id,name] of Object.entries(stages))if(document.getElementById(id)?.getClientRects().length)return name;
    return 'Durum Detay';
  }
  function labelTabs(){if(!modeOn())return;
    var tab=document.getElementById('ctl00_ContentPlaceHolder1_RadTabPos');
    if(!tab)return;
    document.documentElement.toggleAttribute('data-tdk-files-active',cockpitTabKind(tab)==='dosyalar');
    tab.querySelectorAll('.rtsLI').forEach(function(item){
      var kind=cockpitTabKind(tab,item.textContent), link=item.querySelector('.rtsLink');
      if(!link || !kind)return;
      if(/^harita/.test(kind)){if(item.style.display!=='none')jobHide(item);return;}
      var title=/^dosyalar/.test(kind)?'Dosyalar':cockpitTabKind(tab)==='dosyalar'?(link.dataset.tdkCaption||item.textContent.trim()):currentStage();
      if(link.dataset.tdkCaption!==title){
        link.dataset.tdkCaption=title;
        link.setAttribute('aria-label',title);
      }
    });
  }
  labelTabs();
  onLayout(labelTabs);
  new MutationObserver(function(records){
    if(records.some(function(record){return record.target.closest?.('[id$="RadTabPos"]');}))labelTabs();
  }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','aria-selected']});

  onLayout(statusPicker);
  function inspectDialogs(){
    document.querySelectorAll('.sweet-alert,.swal-modal,.ui-dialog,.jconfirm-box,dialog[open],[role="dialog"],.swal2-popup,.modal-content,.rwDialog,[role="alertdialog"]').forEach(function(box){if(!box.querySelector('.swal2-popup,.modal-content,.sweet-alert,.swal-modal'))decorateInformation(box)});
  }
  function successButton(){
    if(!modeOn())return;
    document.querySelectorAll('.sweet-alert,.swal2-popup,.swal-modal,.modal-content,[role="alertdialog"],[role="dialog"]').forEach(function(box){
      box.querySelectorAll('button,input[type=button],input[type=submit]').forEach(function(el){
        var t=authFold(el.textContent||el.value);if((t==='evet'||t==='hayir')&&el.dataset.tsAnswer!==t)el.dataset.tsAnswer=t;
      });
      // Randevu girildi ("Randevu başarıyla eklendi"): iş kapanmadı; kapattığım işlerde gösterilmez, servis formuna yönlendirilmez.
      if(/randevu/.test(authFold(box.textContent))&&/basari|eklendi|kaydedildi|guncellendi/.test(authFold(box.textContent))){tsMarkNotClosed('randevu');return;}
      if(!/isleminiz basari/.test(authFold(box.textContent)))return;
      // Durum seçiliyse ona bakılır: ilk ekranda duran eski randevu tarihi, kapanan işi "randevu" saydırıp listeden sildiriyordu.
      if(tsRandevu()||!tsDurum()&&appointmentVisible()){tsMarkNotClosed('randevu');return;}
      var buttons=Array.from(box.querySelectorAll('button,input[type=button],input[type=submit],a[role=button]')).filter(function(el){return !el.matches('.swal2-close,.close,.btn-close,.tdk-info-toggle,.tdk-ux')&&getComputedStyle(el).display!=='none';});
      var main=box.querySelector('.swal2-confirm,.confirm,.swal-button--confirm')||(buttons.length===1?buttons[0]:null);
      if(!main||main.dataset.tsServiceGo)return;
      main.dataset.tsServiceGo='1';
      var job=String((document.querySelector('[id$="inputBildirimNo"]')||{}).value||new URLSearchParams(location.search).get('bildirimno')||'').trim();
      // Servis formu istemeyen kapanış: düğme sitenin Tamam'ı olarak kalır, forma gidilmez.
      if(tsFormless(job)){tsRememberClosed(job);return;}
      if(main.tagName==='INPUT')main.value='Servis formuna git';else main.textContent='Servis formuna git';
      main.setAttribute('aria-label','Servis formuna git');
      // Servis formu dokunuşun içinde, beklemeden YENİ SEKMEDE açılır; sitenin kendi Tamam işi de çalışır.
      main.addEventListener('click',function(){
        var no=(document.querySelector('[id$="inputBildirimNo"]')||{}).value||new URLSearchParams(location.search).get('bildirimno')||'';
        no=String(no).trim();if(!/^\d+$/.test(no))return;tsRememberClosed(no);
        var url=location.origin+'/TEKNODESK/SAPCONTENT/popup/pages/popupPrintServiceForm.aspx?bildirimno='+encodeURIComponent(no);
        var o=window.__tsSfOpened;if(o&&Date.now()-o.t<15000&&o.href===url)return;
        if(window.__tsOpenServiceForm)window.__tsOpenServiceForm(url);else location.assign(url);
      },true);
    });
  }
  // Açık temada sitenin kendi yükleme kutuları (güncelleniyor/yükleniyor/bekleyin) ve koyu perdeleri: açık zemin, koyu net yazı.
  // parts: yalnız değişen parçalar taranır; boşsa bütün sayfa.
  function lightLoaders(parts){
    if(!modeOn()||document.documentElement.dataset.tsTheme!=='light')return;
    var dark=function(el){var m=getComputedStyle(el).backgroundColor.match(/[\d.]+/g);if(!m||(m[3]!==undefined&&+m[3]<0.3))return false;return (0.299*m[0]+0.587*m[1]+0.114*m[2])<110;};
    (parts||[document.body]).forEach(function(part){
      var walker=document.createTreeWalker(part,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:function(n){if(n.nodeType===1)return n.matches('#sap_incident_screen,#tdk-topnav,#ts-job-update,script,style,select')?2:3;return /g[üu]ncelleniyor|y[üu]kleniyor|l[üu]tfen bekleyin|i[şs]lem(iniz)? (yap[ıi]l[ıi]yor|devam ediyor)/i.test(n.data)?1:3;}});
      var n;while((n=walker.nextNode())){
        var el=n.parentElement;if(!el||el.closest('#sap_incident_screen,#tdk-topnav,#ts-job-update,[data-ts-light-loader]'))continue;
        if(!el.getClientRects().length)continue;
        var box=el,hops=0;while(box&&box!==document.body&&hops<6&&!dark(box)){box=box.parentElement;hops++;}
        if(!box||box===document.body||!dark(box))continue;
        box.setAttribute('data-ts-light-loader','');
      }
    });
    var veils=[].slice.call(document.body.children).concat([].slice.call(document.querySelectorAll('.modalBackground,.raDiv,.RadAjax,.blockOverlay,.blockUI,[id*=progress i],[class*=overlay i],[class*=loading i]')));
    if(parts)veils=veils.filter(function(el){return parts.some(function(p){return p.contains(el);});});
    veils.forEach(function(el){
      if(el.hasAttribute('data-ts-light-veil')||el.closest('#sap_incident_screen,#tdk-topnav'))return;
      var cs=getComputedStyle(el);if(cs.position!=='fixed'&&cs.position!=='absolute')return;
      var r=el.getBoundingClientRect();if(r.width<innerWidth*0.9||r.height<innerHeight*0.9||el.textContent.trim().length>200)return;
      var m=cs.backgroundColor.match(/[\d.]+/g);if(!m||(0.299*m[0]+0.587*m[1]+0.114*m[2])>90||(m[3]!==undefined&&+m[3]<0.2))return;
      el.setAttribute('data-ts-light-veil','');
    });
  }
  var loaderQueued=false,loaderParts=new Set(),loaderFull=0;
  // Ekranın kendi içindeki ve değeri değişmeyen yazmalar kutu açmaz; onlarda sayfa yeniden taranmaz.
  // Açılan kutu ya yeni eklenmiştir ya da kendisi/atası değişmiştir: yalnız o parçalara bakılır, 2 saniyede bir tam tarama yapılır.
  new MutationObserver(function(records){
    if(document.documentElement.dataset.tsTheme!=='light'){loaderFull=0;loaderParts.clear();return;}
    records.forEach(function(m){
      var el=m.target.nodeType===1?m.target:m.target.parentElement;
      if(!el||!tsChanged(m)||el.closest('#sap_incident_screen,#tdk-topnav,#ts-job-update,head,script,style,select'))return;
      if(m.type==='attributes')loaderParts.add(el);
      else m.addedNodes.forEach(function(n){loaderParts.add(n.nodeType===1?n:el);});
    });
    if(loaderQueued||!loaderParts.size)return;
    loaderQueued=true;requestAnimationFrame(function(){
      loaderQueued=false;
      var now=Date.now(),all=[...loaderParts].filter(function(p){return p.isConnected;});loaderParts.clear();
      var full=now-loaderFull>2000||all.length>40||all.some(function(p){return p.contains(document.body);});
      if(full)loaderFull=now;
      else all=all.filter(function(p){return !p.matches('script,style,select')&&!all.some(function(q){return q!==p&&q.contains(p);});});
      try{if(full)lightLoaders();else if(all.length)lightLoaders(all);}catch(e){}
    });
  }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['style','class','hidden']});
  onLayout(inspectDialogs);onLayout(successButton);
  var queued=false;
  new MutationObserver(function(records){
    if(queued || !records.some(function(change){
      return change.target.closest?.('.sweet-alert,.swal-modal,.ui-dialog,.jconfirm-box,dialog[open],[role="dialog"],.swal2-popup,.modal-content,.rwDialog,[role="alertdialog"]') ||
        Array.from(change.addedNodes).some(function(node){
          return node.nodeType===1 && (node.querySelector('.sweet-alert,.swal-modal,.modal-content,.swal2-popup,[role="alertdialog"]') || node.matches('.sweet-alert,.swal-modal,.ui-dialog,.jconfirm-box,dialog[open],[role="dialog"],.swal2-container,.swal2-popup,.modal,.rwDialog,[role="alertdialog"]'));
        });
    }))return;
    queued=true;
    requestAnimationFrame(function(){queued=false;inspectDialogs();successButton();});
  }).observe(document.body,{childList:true,subtree:true});
}
function tsBankToks(doc,no){
  var parts=[],own=String(no||'').replace(/^0+/,'');
  doc.querySelectorAll('td,span,label,div').forEach(function(e){if(!e.children.length)parts.push(e.textContent)});
  doc.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=image]),textarea').forEach(function(e){parts.push(e.value||e.getAttribute('value')||'')});
  doc.querySelectorAll('select').forEach(function(e){var o=e.options[e.selectedIndex]||e.querySelector('option[selected]');if(o)parts.push(o.text)});
  var seen={},out=[];
  (parts.join(' ').match(/[A-Za-z0-9]{5,}/g)||[]).forEach(function(t){if(!/\d/.test(t)||t.length>20||seen[t]||t.replace(/^0+/,'')===own)return;seen[t]=1;out.push(t)});
  return out.slice(0,40).join(' ');
}
// Aynı sayfadaki banka satırları: [banka, tip, üye işyeri no, terminal no]. iPhone'daki "Tüm bankalar" buradan gelir (kullanıcı isteği, 2026-12-28). 01 ve 02'de aynıdır.
function tsBankRows(doc){
  var F=function(t){return String(t||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/\s+/g,' ').trim()},out=[];
  var hucre=function(r){return Array.from(r.cells).filter(function(c){return c.getAttribute('data-bank-role')!=='ip'})};
  var oku=function(c){if(!c)return'';var s=c.querySelector('select'),i=c.querySelector('input[type=text],input:not([type])'),o=s&&(s.options[s.selectedIndex]||s.querySelector('option[selected]'));return String(o?o.text:i?i.value||i.getAttribute('value')||'':c.textContent||'').replace(/\s+/g,' ').trim().slice(0,20)};
  doc.querySelectorAll('.rgMasterTable').forEach(function(t){
    var yer=null;Array.from(t.tHead?t.tHead.rows:[]).forEach(function(r){
      var y={},n=0;hucre(r).forEach(function(c,i){var k=F(c.textContent),a=/tip/.test(k)?'tip':/terminal/.test(k)?'ter':/is ?yeri|uye/.test(k)&&!/adi|unvan/.test(k)?'uye':/musteri|banka/.test(k)?'ban':'';if(a&&!(a in y))y[a]=i;n=i+1});
      if(!yer&&'ban' in y&&('ter' in y||'uye' in y)){y.n=n;yer=y}
    });
    if(yer)t.querySelectorAll('tr.rgRow,tr.rgAltRow,tr.rgEditRow').forEach(function(r){
      var c=hucre(r),s=['ban','tip','uye','ter'].map(function(a){return oku(c[yer[a]])});
      if(c.length===yer.n&&s[0]&&(/\d/.test(s[2])||/\d/.test(s[3])))out.push(s);
    });
  });
  return out.slice(0,15);
}
// Bankalar sayfası açıldığında terminal/üye no'larını listenin aramasına kaydet (01 ile ortak anahtar).
function tsBankRecord(){
  try{
    var bn='';new URLSearchParams(location.search).forEach(function(v,k){if(k.toLowerCase()==='bildirimno')bn=v});
    var no=String(bn).replace(/^0+/,'');if(!no)return;
    var v=tsBankToks(document,no);if(!v)return;
    var idx=JSON.parse(localStorage.getItem('ts-bank-idx')||'{}')||{};idx[no]={t:Date.now(),v:v,b:tsBankRows(document)};localStorage.setItem('ts-bank-idx',JSON.stringify(idx));
  }catch(_){}
}
if(/posbankalar\.aspx$/i.test(location.pathname)){var tsBkRec=function(){setTimeout(tsBankRecord,900)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tsBkRec,{once:true});else tsBkRec();}
/* Bölüm 33 · Cam görünüm
   iPhone panelindeki zemin ve cam kartlar (renkler 01 TS_RENK_CSS). Yerleşimi sadeleştiren kurallar iki temada da,
   renkler yalnız koyuda geçerlidir. Bulanıklaştırma (backdrop-filter) yok, zemin sabittir: kaydırırken yeniden çizilmez. */
if(detailPopup)(function tsCam(){
  const st=jobStyle();st.id='ts-cam';
  const guc=':not(#_)'.repeat(9);
  const H='html:not([data-job-native])'+guc,B=H+' body ',KH='html:not([data-job-native]):not([data-ts-theme=light])'+guc,K=KH+' body ';
  const panes=':is(#pwGenel,#pwDurumDetay,#pwDosyalar,#pwBankalar,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza)';
  const tabs='#ctl00_ContentPlaceHolder1_RadTabPos',kutu='#sapscreenpanel_container_RMPsapscreen';
  const kagit="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6'/%3E%3C/svg%3E\") center/22px no-repeat";
  st.textContent=`@media screen{
    ${KH}{
      background:var(--c-bg,#0f1619)!important;color-scheme:dark;
      --ts-dock-bg:#17252a;--ts-dock-line:#ffffff1f;
      --job-surface:var(--c-k);--job-line:var(--c-c);--job-text:var(--c-t);--job-muted:var(--c-s);
      --job-action:#98e4c51f;--job-accent:var(--c-m);--job-edge:#98e4c552;
      --step-bg:var(--c-in);--step-panel:var(--c-k);--step-line:var(--c-c);--step-ink:var(--c-t);
      --step-label:var(--c-s);--step-accent:var(--c-m);--step-tint:#98e4c51f;--step-edge:#98e4c566}
    ${KH}::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:var(--ts-cam)}
    ${KH} body,${K}:is(#wrapper,#form1,#page-wrapper,.content-main,#sap_incident_screen,#ctl00_ContentPlaceHolder1_RMPsapscreen),${K}${panes}{
      background:transparent!important;border-color:transparent!important;box-shadow:none!important}
    ${K}[data-tdk-c=beyaz]{background-color:var(--c-ac)!important}
    ${K}#sap_incident_screen [data-tdk-c=beyaz]{background-color:transparent!important}
    ${K}select option{background:var(--c-ac)!important;color:var(--c-t)!important}

    /* Üst: çubuk, düğmeler ve sekmeler tek parça */
    ${K}#tdk-topnav{background:var(--ts-dock-bg)!important}
    ${K}#tdk-topnav>button{background:var(--c-k)!important;border-color:transparent!important;box-shadow:none!important}
    ${B}#tdk-topnav>button#ts-ip-ust{gap:3px!important;font:750 13px system-ui!important}
    ${B}#tdk-topnav>button#ts-ip-ust svg{color:#c9342d!important}
    ${K}#tdk-topnav>button#ts-ip-ust svg{color:#ff7369!important}
    ${K}#tdk-quick :is(#tdk-term,#tdk-geri){background:var(--c-k)!important;color:var(--c-t)!important;border:1px solid var(--c-c)!important;box-shadow:none!important}
    ${K}#tdk-quick #tdk-ileri{background:var(--c-m)!important;color:var(--c-md)!important;border:0!important;box-shadow:none!important}
    ${K}#tdk-quick #tdk-ileri *{color:inherit!important;-webkit-text-fill-color:currentColor!important}
    ${B}#tdk-quick :is(#tdk-term,#tdk-geri,#tdk-ileri){border-radius:24px!important}
    ${B}${tabs} .rtsLevel .rtsUL{border-radius:23px!important;padding:3px!important;gap:3px!important;box-sizing:border-box!important}
    ${K}${tabs} .rtsLevel .rtsUL{background:var(--c-k)!important}
    ${K}${tabs} .rtsLI{background:none!important}
    ${B}${tabs} .rtsLink{border-radius:20px!important;text-decoration:none!important;height:40px!important;min-height:40px!important;border:0!important;box-shadow:none!important}
    ${K}${tabs} .rtsLink{background:none!important;color:var(--c-s)!important;-webkit-text-fill-color:currentColor!important}
    ${K}${tabs} .rtsLink.rtsSelected{background:var(--c-m)!important;color:var(--c-md)!important}
    ${B}${tabs} .rtsLink *{text-decoration:none!important}

    /* Durum Detay sayfası: dokuz ayrı kutu yerine üç kart. Sıra: durum ve cihaz, iş, açılır satırlar. */
    ${B}#pwDurumDetay ${kutu}{padding:0!important;margin:0 4px!important;width:auto!important;border:0!important;background:transparent!important;gap:0!important;box-shadow:none!important}
    ${B}#pwDurumDetay ${kutu}>.controls-panel:has(>#tdk-status-label-v544){width:100%!important;margin:0!important;padding:13px 14px 10px!important;box-sizing:border-box!important;
      background:var(--job-surface)!important;border:1px solid var(--job-line)!important;border-bottom:0!important;border-radius:20px 20px 0 0!important}
    ${B}#pwDurumDetay #tdk-cihaz{width:100%!important;flex-basis:100%!important;margin:0 0 10px!important;padding:2px 14px 13px!important;border:1px solid var(--job-line)!important;border-top:0!important;border-radius:0 0 20px 20px!important;background:var(--job-surface)!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;gap:9px 8px!important;margin:4px 0 0!important;padding:11px 12px 12px!important;border-radius:15px!important;background:#8fa8a11f!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz-a{grid-column:1/-1!important;display:flex!important;align-items:baseline!important;gap:8px!important;min-width:0!important;margin:0!important;padding:0!important;background:none!important;color:var(--job-text)!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz-a>*{background:none!important;color:inherit!important;-webkit-text-fill-color:currentColor!important;letter-spacing:0!important;text-transform:none!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz-a>b{flex:none!important;max-width:60%!important;overflow-wrap:anywhere!important;font:750 16px/1.3 system-ui!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz-a>:is(small,i){font:500 12.5px/1.3 system-ui!important;color:var(--job-muted)!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz-a>small{flex:0 1 auto!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz-a>i{flex:none!important;margin-left:auto!important;font-weight:650!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz>button{display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;width:auto!important;min-width:0!important;height:auto!important;min-height:48px!important;margin:0!important;padding:0 12px!important;
      border:0!important;border-radius:12px!important;box-shadow:none!important;text-shadow:none!important;cursor:pointer!important;font:700 15px/1.2 system-ui!important;font-variant-numeric:tabular-nums!important;letter-spacing:.2px!important;touch-action:manipulation}
    ${B}#pwDurumDetay #tdk-cihaz .tcz>button *{color:inherit;-webkit-text-fill-color:currentColor!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz>button svg{flex:none!important;width:20px!important;height:20px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.8!important;stroke-linecap:round!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz>.tcz-s{background:var(--c-in)!important;color:var(--c-t)!important;-webkit-text-fill-color:currentColor!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz-s>svg{color:var(--c-m)!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz-s>span{min-width:0!important;overflow-wrap:anywhere!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz-s b{font-weight:800!important;color:#c2410c!important}
    ${K}#pwDurumDetay #tdk-cihaz .tcz-s b{color:#ffac5c!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz>.tcz-ip{padding:0 17px!important;background:var(--c-ma)!important;color:var(--c-mat)!important;-webkit-text-fill-color:currentColor!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz>button:active{opacity:.75!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz>button:focus-visible{outline:3px solid var(--c-m)!important;outline-offset:2px!important}
    /* Seri no yoksa ad ile IP aynı satırda durur. */
    ${B}#pwDurumDetay #tdk-cihaz .tcz.tek{align-items:center!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz.tek .tcz-a{grid-column:1!important;flex-wrap:wrap!important;gap:1px 8px!important}
    ${B}#pwDurumDetay #tdk-cihaz .tcz.tek .tcz-a>i{margin-left:0!important}
    ${B}#pwDurumDetay #tdk-job-summary-v535{width:100%!important;margin:0!important;padding:14px 14px 6px!important;box-sizing:border-box!important;
      background:var(--job-surface)!important;border:1px solid var(--job-line)!important;border-bottom:0!important;border-radius:20px 20px 0 0!important;box-shadow:none!important}
    ${B}#pwDurumDetay #tdk-description{width:100%!important;margin:0 0 10px!important;box-sizing:border-box!important;
      background:var(--job-surface)!important;border:1px solid var(--job-line)!important;border-top:0!important;border-radius:0 0 20px 20px!important;box-shadow:none!important}
    ${B}#pwDurumDetay :is(#tdk-phones-out,#tdk-info-more-v560,#tdk-client-more-v544){width:100%!important;margin:0!important;padding:0!important;box-sizing:border-box!important;
      background:var(--job-surface)!important;border:1px solid var(--job-line)!important;border-radius:0!important;box-shadow:none!important}
    ${B}#pwDurumDetay #tdk-phones-out{border-bottom:0!important;border-radius:20px 20px 0 0!important;padding:8px 8px 7px!important}
    /* Randevu ekranındaki SLA kartı: iş listesindeki kutuyla aynı ölçü ve renk (01 .k-sk) */
    ${B}#ts-rnd-sla{--z:var(--c-ye,#d5efe3);--y:var(--c-yet,#14503a);display:block!important;clear:both!important;box-sizing:border-box!important;margin:0 5px 12px!important;padding:10px 13px 12px!important;border:0!important;border-radius:15px!important;
      background:var(--z)!important;color:var(--y)!important;box-shadow:none!important;font:400 13px/1.35 system-ui!important}
    ${B}#ts-rnd-sla.ts-sar{--z:var(--c-sa,#fff0b3);--y:var(--c-sat,#5c4a00)}
    ${B}#ts-rnd-sla.ts-tur{--z:var(--c-tu,#fbe6c4);--y:var(--c-tut,#6b4300)}
    ${B}#ts-rnd-sla.ts-kir{--z:var(--c-ki,#fadcd8);--y:var(--c-kit,#8f1d15)}
    ${B}#ts-rnd-sla.ts-yok{--z:var(--c-k2,#fff);--y:var(--c-s,#4a6a62)}
    ${B}#ts-rnd-sla :is(div,span,small,b){float:none!important;width:auto!important;margin:0!important;padding:0!important;border:0!important;background:none!important;color:inherit!important;-webkit-text-fill-color:currentColor!important;letter-spacing:normal!important;text-transform:none!important}
    ${B}#ts-rnd-sla>div{display:flex!important;align-items:flex-end!important;justify-content:space-between!important;gap:10px!important}
    ${B}#ts-rnd-sla small{display:block!important;font:400 13px/1.35 system-ui!important;opacity:.85}
    ${B}#ts-rnd-sla :is(.ts-bos,div>span:first-child>b){font:760 23px/1.25 system-ui!important;letter-spacing:-.3px!important;font-variant-numeric:tabular-nums!important}
    ${B}#ts-rnd-sla[data-say] div>span:first-child>b{font-size:27px!important}
    ${B}#ts-rnd-sla .ts-tz{text-align:right!important;font:400 13.5px/1.5 system-ui!important;font-variant-numeric:tabular-nums!important}
    ${B}#ts-rnd-sla .ts-tz b{font:750 13.5px/1.5 system-ui!important}
    ${B}#ts-rnd-sla>i{display:block!important;height:5px!important;margin:9px 0 0!important;border-radius:3px!important;background:#0003!important;overflow:hidden!important}
    ${B}#ts-rnd-sla>i>i{display:block!important;height:100%!important;border-radius:3px!important;background:currentColor!important}
    /* Telefon kutusu: iş listesindeki kartla aynı ölçü ve renk (01 .k-tl) */
    ${B}.ts-tl{--z:#eaf2ee;--l:#c3d8ce;--t:#15332c;--s:#4a6a62;--w:#d3f3e0;--wt:#0c6b39;background:var(--z)!important;border:0!important;border-radius:15px!important;padding:5px 6px 5px 10px!important;box-sizing:border-box!important}
    ${K}.ts-tl{--z:#ffffff17;--l:#ffffff21;--t:#eaf5f1;--s:#b3c8c3;--w:#17402b;--wt:#7ff0ae}
    ${B}.ts-tr{display:flex!important;align-items:center!important;gap:4px!important;margin:0!important;padding:0!important;background:none!important;border:0!important}
    ${B}.ts-tr+.ts-tr{border-top:1px solid var(--l)!important;margin-top:5px!important;padding-top:5px!important}
    ${B}.ts-tl:not([data-ac]) .ts-tr+.ts-tr{display:none!important}
    ${B}.ts-tr :is(button,a){flex:none!important;display:grid!important;place-items:center!important;min-width:0!important;min-height:0!important;width:46px!important;height:48px!important;margin:0!important;padding:0!important;border:0!important;border-radius:14px!important;background:none!important;box-shadow:none!important;
      color:var(--t)!important;-webkit-text-fill-color:currentColor!important;text-decoration:none!important;letter-spacing:normal!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
    ${B}.ts-tr .ts-no{flex:1!important;width:auto!important;height:auto!important;min-height:44px!important;display:flex!important;flex-wrap:wrap!important;align-items:center!important;align-content:center!important;justify-content:flex-start!important;gap:1px 5px!important;text-align:left!important}
    ${B}.ts-no small{color:var(--s)!important;-webkit-text-fill-color:currentColor!important;font:600 11px/1.3 system-ui!important}
    ${B}.ts-tr .ts-ik{width:13px;height:13px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;color:var(--s)}
    ${B}.ts-no b{flex:0 0 100%!important;color:var(--t)!important;-webkit-text-fill-color:currentColor!important;font:760 17px/1.25 system-ui!important;letter-spacing:.1px!important;white-space:nowrap!important}
    ${B}.ts-tr .ts-tt{display:flex!important;align-items:center!important;justify-content:center!important;width:34px!important;color:var(--s)!important;font:720 12.5px/1 system-ui!important}
    ${B}.ts-tt .ts-ik{width:17px;height:17px;transition:transform .16s}
    ${B}.ts-tl[data-ac] .ts-tt .ts-ik{transform:rotate(180deg)}
    ${B}.ts-tr .ts-wa{background:var(--w)!important;color:var(--wt)!important}
    ${B}.ts-wa svg{width:23px;height:23px}
    ${B}.ts-tr .ts-ara{display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;width:82px!important;background:var(--c-m)!important;color:var(--c-md)!important;font:760 15px/1 system-ui!important}
    ${B}.ts-ara svg{width:21px;height:21px;flex:none}${B}.ts-ara span{color:inherit!important;font:inherit!important}
    ${B}.ts-tl .tdk-raw{padding:10px 4px!important;border:0!important;color:var(--t)!important;-webkit-text-fill-color:currentColor!important;font:650 15px/1.4 system-ui!important;overflow-wrap:anywhere}
    ${B}.ts-tr :is(button,a):focus-visible{outline:2px solid currentColor!important;outline-offset:-2px}
    @media(max-width:350px){${B}.ts-tr{gap:3px!important}${B}.ts-no b{font-size:14.5px!important}${B}.ts-tr .ts-wa{width:42px!important}${B}.ts-tr .ts-ara{width:50px!important}${B}.ts-ara span{display:none!important}${B}.ts-tr .ts-tt{width:30px!important}}
    @media(min-width:390px){${B}.ts-tr{gap:6px!important}${B}.ts-no b{font-size:18px!important}${B}.ts-tr .ts-wa{width:50px!important}${B}.ts-tr .ts-ara{width:96px!important}${B}.ts-tr .ts-tt{width:36px!important}}
    /* Banka ekleme formunun düğmeleri: yazı kesilmez, sitenin mor rengi kalmaz */
    ${B}#pwBankalar [data-ts-bf]{width:100%!important;max-width:none!important;min-width:0!important;height:auto!important;min-height:50px!important;margin:0!important;padding:0 6px!important;border:1px solid #b9d3c7!important;border-radius:15px!important;background:#fff!important;color:#15332c!important;-webkit-text-fill-color:currentColor!important;font:750 15px system-ui!important;box-shadow:none!important;box-sizing:border-box!important}
    ${K}#pwBankalar [data-ts-bf]{border-color:var(--c-c)!important;background:var(--c-k2)!important;color:var(--c-t)!important}
    ${B}#pwBankalar [data-ts-bf=ekle]{border-color:transparent!important;background:#1f6b50!important;color:#fff!important}
    ${K}#pwBankalar [data-ts-bf=ekle]{background:var(--c-m)!important;color:var(--c-md)!important}
    /* Banka ekleme formu: kısa kart (kullanıcı seçimi B, 2026-12-27) */
    ${B}#pwBankalar [data-ts-bfk]{--z:#fff;--l:#c3d8ce;--t:#15332c;--s:#4a6a62;--i:#f5f9f7;--g:#e3eee8;--m:#1f6b50;--md:#fff;--u:#8f1d15;
      display:grid!important;grid-template-columns:repeat(12,minmax(0,1fr))!important;gap:0!important;align-items:center!important;float:none!important;position:static!important;
      width:auto!important;max-width:none!important;min-width:0!important;height:auto!important;margin:0 0 12px!important;padding:14px!important;box-sizing:border-box!important;
      background:var(--z)!important;border:1px solid var(--l)!important;border-radius:20px!important;box-shadow:none!important;overflow:visible!important}
    ${K}#pwBankalar [data-ts-bfk]{--z:var(--c-k);--l:var(--c-c);--t:var(--c-t);--s:var(--c-s);--i:var(--c-in);--g:#ffffff14;--m:var(--c-m);--md:var(--c-md);--u:var(--c-kit)}
    ${B}#pwBankalar [data-ts-bfk][style*="display: none"]{display:none!important}
    ${B}#pwBankalar[data-ts-bfac] :is(#btn_banka_ekle,#btn_banka_ekle+br){display:none!important}
    ${B}[data-ts-bfk] [data-ts-bfa=ic]{display:contents!important}
    ${B}[data-ts-bfk] :is([data-ts-bfa=gizli],[data-ts-bfa=ekle],[data-ts-bfa=cik],select.tdk-native-status){display:none!important}
    ${B}[data-ts-bfk] .ts-bfo[data-y=tip]~select{display:none!important}
    ${B}[data-ts-bfk] [data-ts-bfa=not]{grid-column:1/-1!important;margin:10px 2px 0!important;color:var(--u)!important;-webkit-text-fill-color:currentColor!important;font:650 14px/1.4 system-ui!important}
    ${B}[data-ts-bfk] .ts-bfo{box-sizing:border-box!important;letter-spacing:normal!important;text-transform:none!important}
    ${B}[data-ts-bfk] strong.ts-bfo{grid-area:1/1/2/-1!important;color:var(--t)!important;font:780 17px/1.3 system-ui!important}
    ${B}[data-ts-bfk] label.ts-bfo{display:block!important;width:auto!important;margin:11px 0 5px 3px!important;padding:0!important;color:var(--s)!important;-webkit-text-fill-color:currentColor!important;font:650 12.5px/1.25 system-ui!important;white-space:nowrap}
    ${B}[data-ts-bfk] [data-y=l-banka]{grid-area:2/1/3/9!important}
    ${B}[data-ts-bfk] [data-y=l-tip]{grid-area:2/9/3/13!important;margin-left:7px!important}
    ${B}[data-ts-bfk] [data-y=l-isyeri]{grid-area:4/1/5/7!important}
    ${B}[data-ts-bfk] [data-y=l-terminal]{grid-area:4/7/5/13!important;margin-left:7px!important}
    ${B}[data-ts-bfk] :is(#ts-bf-banka,#ts-bf-tip,input[data-ts-bfa],.RadComboBox[data-ts-bfa]){width:calc(100% - 4px)!important;max-width:none!important;min-width:0!important;height:50px!important;min-height:50px!important;margin:0!important;box-sizing:border-box!important;
      background:var(--i)!important;color:var(--t)!important;-webkit-text-fill-color:currentColor!important;border:1px solid var(--l)!important;border-radius:14px!important;box-shadow:none!important;font:700 16px/1.2 system-ui!important}
    ${B}[data-ts-bfk] :is(#ts-bf-banka,#ts-bf-tip){display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;padding:0 15px 0 13px!important;text-align:left!important;overflow:hidden!important}
    ${B}[data-ts-bfk] input[data-ts-bfa]{padding:0 13px!important}
    ${B}[data-ts-bfk] .RadComboBox[data-ts-bfa] :is(table,tbody,tr,td,input){height:48px!important;min-height:0!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important;color:inherit!important;-webkit-text-fill-color:currentColor!important}
    ${B}[data-ts-bfk] .RadComboBox[data-ts-bfa] input{padding:0 34px 0 13px!important;font:inherit!important;width:100%!important}
    ${B}[data-ts-bfk] :is(#ts-bf-banka,[data-ts-bfa=banka]){grid-area:3/1/4/9!important;justify-self:start!important}
    ${B}[data-ts-bfk] #ts-bf-banka[style*="--bk"]{border-left:5px solid color-mix(in srgb,var(--bk) 78%,#8fb4ff)!important;padding-left:9px!important}
    ${B}[data-ts-bfk] #ts-bf-banka[data-ad]::before{content:attr(data-ad);order:1;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--s);font-weight:620;font-size:13px}
    ${B}[data-ts-bfk] :is(#ts-bf-banka,#ts-bf-tip)::after{order:2;flex:none!important;margin:-4px 0 0!important}
    ${B}[data-ts-bfk] :is(#ts-bf-tip,[data-ts-bfa=tip],[data-y=tip]){grid-area:3/9/4/13!important;justify-self:end!important}
    ${B}[data-ts-bfk] [data-ts-bfa=isyeri]{grid-area:5/1/6/7!important;justify-self:start!important}
    ${B}[data-ts-bfk] [data-ts-bfa=terminal]{grid-area:5/7/6/13!important;justify-self:end!important}
    ${B}[data-ts-bfk] [data-y=tip]{width:calc(100% - 4px)!important;height:50px!important;display:flex!important;gap:3px!important;padding:3px!important;background:var(--g)!important;border:1px solid var(--l)!important;border-radius:15px!important}
    ${B}[data-ts-bfk] [data-y=tip] button{flex:1 1 0!important;min-width:0!important;width:auto!important;height:100%!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:12px!important;background:none!important;color:var(--s)!important;-webkit-text-fill-color:currentColor!important;font:750 15px system-ui!important;box-shadow:none!important}
    ${B}[data-ts-bfk] [data-y=tip] button[aria-pressed=true]{background:var(--m)!important;color:var(--md)!important}
    ${B}[data-ts-bfk] [data-y=tip] button[aria-pressed=true]::before{content:"✓ ";font-weight:900}
    ${B}[data-ts-bfk] button.ts-bfo{width:calc(100% - 4px)!important;height:52px!important;min-height:0!important;margin:14px 0 0!important;padding:0 6px!important;border:1px solid var(--l)!important;border-radius:16px!important;background:var(--g)!important;color:var(--t)!important;-webkit-text-fill-color:currentColor!important;font:750 15.5px system-ui!important;box-shadow:none!important}
    ${B}[data-ts-bfk] button[data-y=d-cik]{grid-area:6/1/7/6!important;justify-self:start!important}
    ${B}[data-ts-bfk] button[data-y=d-ekle]{grid-area:6/6/7/13!important;justify-self:end!important;border-color:transparent!important;background:var(--m)!important;color:var(--md)!important}
    ${B}[data-ts-bfk] button.ts-bfo:disabled{opacity:.6!important}
    ${B}#tdk-status-dialog[data-ts-bfl][open]{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:7px}
    ${B}#tdk-status-dialog[data-ts-bfl] button{margin:0!important;padding:6px 9px!important;min-width:0!important;border-left:5px solid var(--bk,#6b7d86)!important;overflow-wrap:anywhere}
    ${B}#tdk-status-dialog[data-ts-bfl] button[hidden]{display:none!important}
    ${B}#tdk-status-dialog[data-ts-bfl] button[data-ad]::after{content:attr(data-ad);display:block;font-weight:550;font-size:12px;opacity:.8}
    ${B}#tdk-status-dialog[data-ts-bfl] button:last-child{grid-column:1/-1;border-left-width:1px!important}
    ${B}#pwDurumDetay #tdk-info-more-v560:last-child{border-bottom:0!important}
    ${B}#pwDurumDetay #tdk-client-more-v544{width:calc(100% - 8px)!important;margin:0 4px 10px!important;border-radius:0 0 20px 20px!important}
    ${B}#pwDurumDetay :is(#tdk-info-more-v560,#tdk-client-more-v544) summary{display:flex!important;align-items:center!important;justify-content:space-between!important;box-sizing:border-box!important;min-height:50px!important;padding:0 14px!important;font:650 15px/1.3 system-ui!important}
    ${B}#pwDurumDetay #tdk-client-more-v544>summary::after{position:static!important;margin:0 3px 3px 8px!important}
    ${B}#pwDurumDetay #tdk-client-more-v544[open]{padding-bottom:8px!important}
    ${K}#pwDurumDetay :is(#tdk-info-more-v560,#tdk-client-more-v544) summary{color:var(--c-t)!important;-webkit-text-fill-color:currentColor!important}
    ${B}#sap_incident_screen>#tdk-job-summary-v535{margin:0 4px 10px!important;width:auto!important;border-radius:20px!important;border-style:solid!important;border-width:1px!important;padding:12px 14px!important}
    ${K}#sap_incident_screen>#tdk-job-summary-v535{background:var(--c-k)!important;border-color:var(--c-c)!important}
    ${K}#tdk-job-summary-v535 h2.tdk35-name{color:var(--c-t)!important;-webkit-text-fill-color:currentColor!important}
    ${B}#tdk-job-summary-v535 h2.tdk35-name{font-size:18px!important}
    ${K}#tdk-job-summary-v535 .tdk35-auth{color:var(--c-s)!important}
    ${K}#tdk-job-summary-v535 .tdk35-chip{border:0!important;background:color-mix(in srgb,var(--tone,#7f938d) 62%,#17252a)!important}
    ${K}#tdk-description>summary>:is(strong,b){color:var(--c-s)!important;-webkit-text-fill-color:currentColor!important}
    ${K}#tdk-job-pins-v535{background:none!important}
    ${K}#tdk-job-pins-v535 button{background:var(--c-k)!important;border:1px solid var(--c-c)!important;box-shadow:none!important}
    ${B}#tdk-job-pins-v535 button{border-radius:14px!important}

    /* İşlem adımları */
    ${K}:is(#pwGenel,#pwDosyalar,#pwEksikAriza) ${kutu},${K}#tdk-hdr{background:var(--c-k)!important;border:1px solid var(--c-c)!important}
    ${B}:is(#pwGenel,#pwDosyalar,#pwEksikAriza) ${kutu},${B}#tdk-hdr{border-radius:20px!important}
    ${K}#tdk-hdr span:not(:first-child){background:var(--c-k2)!important;color:var(--c-t)!important;border-color:transparent!important}
    ${K}#pwBankalar .header-pos{border:0!important;box-shadow:none!important;color:var(--c-yet)!important;background:var(--c-ye)!important}
    ${B}#pwBankalar .header-pos{border-radius:16px!important}
    ${K}#pwBankalar .header-pos:not(.header-pos ~ .header-pos){color:var(--c-kit)!important;background:var(--c-ki)!important}
    ${K}#pwMalzemeler #div_verilen_malzeme{background:var(--c-ye)!important;color:var(--c-yet)!important}
    ${K}#pwMalzemeler #div_alinan_malzeme{background:var(--c-tu)!important;color:var(--c-tut)!important}

    ${B}#pwYrdMalzemeler :is([data-tdk-yrd-group],.rgMasterTable,.RadGrid){border-color:transparent!important;box-shadow:none!important;background:none!important}
    ${K}#pwYrdMalzemeler :is([data-tdk-yrd-group],.rgMasterTable,.RadGrid){background:none!important;border-color:transparent!important;box-shadow:none!important}
    ${K}#pwYrdMalzemeler #div_verilen_yardimci_malzeme{background:var(--c-ye)!important;color:var(--c-yet)!important}
    ${K}#pwYrdMalzemeler #div_alinan_yardimci_malzeme{background:var(--c-tu)!important;color:var(--c-tut)!important}
    ${K}#pwYrdMalzemeler button.ts-rare{background:var(--c-k2)!important;color:var(--c-m)!important;border-color:var(--c-c)!important}
    ${K}#pwYrdMalzemeler [id^=tk-material-]{background:var(--c-in)!important;color:var(--c-t)!important;border-color:var(--c-c)!important}
    ${K}#pwYrdMalzemeler [data-tdk-qty-one]{background:var(--c-m)!important;color:var(--c-md)!important;border:0!important}
    ${K}#pwYrdMalzemeler :is(#chck_yrd_mlzm,[id*=chck_yrd i]) label,${K}#pwYrdMalzemeler label:has(input[type=checkbox]){background:var(--c-k)!important;border-color:var(--c-c)!important;color:var(--c-t)!important}
    ${K}:is(.rcCalPopup,.rcTimePopup,[id$=popupButton],[id$=timePopupLink]){background-color:var(--c-k2)!important;border-color:var(--c-c)!important}

    /* Dosyalar (kullanıcı seçimi A, 2026-12-27): yüklenmeyenler kesik çizgili, slipler bankasının yumuşak tonunda (S2), yüklenenler tek kartta, en altta sabit çubuk */
    ${B}#pwDosyalar #tk-slips{display:block!important;width:100%!important;flex:0 0 100%!important;box-sizing:border-box!important;margin:0!important;color:var(--c-t)}
    ${B}#pwDosyalar#pwDosyalar#pwDosyalar :is(#tk-slips,#ts-dosya-alt) [hidden]{display:none!important}
    ${B}#pwDosyalar :is(#tk-slips,#ts-dosya-alt) svg{display:block;flex:none;width:23px;height:23px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
    ${B}#pwDosyalar :is(#tk-slips,#ts-dosya-alt) button:not(#ts-files-next){all:unset;box-sizing:border-box!important;display:flex!important;align-items:center;justify-content:center;gap:8px;min-width:0!important;min-height:0!important;margin:0!important;border:0!important;-webkit-text-fill-color:currentColor!important;text-transform:none!important;letter-spacing:0!important;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}
    ${B}#pwDosyalar :is(#tk-slips,#ts-dosya-alt) button:active{opacity:.65}
    ${B}#pwDosyalar :is(#tk-slips,#ts-dosya-alt) button:focus-visible{outline:2px solid var(--c-m)!important;outline-offset:2px}
    ${B}#pwDosyalar .bs{display:flex;align-items:center;gap:10px;min-height:42px}
    ${B}#pwDosyalar .bs h2{flex:1;min-width:0;margin:0!important;padding:0!important;color:var(--c-t)!important;font:760 20px/1.2 system-ui!important;letter-spacing:-.3px!important;text-transform:none!important}
    ${B}#pwDosyalar#pwDosyalar .bs button{height:42px!important;padding:0 15px 0 12px!important;border:1px solid var(--c-c)!important;border-radius:21px!important;background:var(--c-k)!important;color:var(--c-t)!important;font:680 14.5px/1 system-ui!important}${B}#pwDosyalar#pwDosyalar #tk-slips .bs svg{width:19px;height:19px}
    ${B}#pwDosyalar #tk-slips .g{margin:16px 2px 8px!important;color:var(--c-s)!important;font:650 14.5px/1.3 system-ui!important}${B}#pwDosyalar #tk-slips .ek{color:#8a4b00!important}${K}#pwDosyalar #tk-slips .ek{color:#ffce8b!important}
    ${B}#pwDosyalar .l1{display:grid;gap:7px}
    ${B}#pwDosyalar .ts-sr{--sl:#c98022;--sb:#ffdca8;--sy:#5a3500;display:flex;align-items:center;gap:12px;box-sizing:border-box;min-width:0;min-height:53px;padding:3px 4px 3px 17px;border:1.5px dashed color-mix(in srgb,var(--sl) 62%,transparent);border-radius:29px;color:var(--c-t)}
    ${B}#pwDosyalar .ts-sr[data-slip=test]{--sl:#1f6b50;--sb:#d3eee1;--sy:#17543e}${B}#pwDosyalar .ts-sr[data-slip=ykb]{--sl:#2a5bb0;--sb:#d9e4fa;--sy:#1d437f}${B}#pwDosyalar .ts-sr[data-slip=qnb]{--sl:#a23c6c;--sb:#f6dbe7;--sy:#7b2b51}
    ${K}#pwDosyalar .ts-sr{--sl:#ffce8b;--sb:#ffce8b;--sy:#3a2400}${K}#pwDosyalar .ts-sr[data-slip=test]{--sl:#98e4c5;--sb:#98e4c52e;--sy:#b5edd6}${K}#pwDosyalar .ts-sr[data-slip=ykb]{--sl:#8fb2f5;--sb:#8fb2f52e;--sy:#b3cbfa}${K}#pwDosyalar .ts-sr[data-slip=qnb]{--sl:#e3a0bd;--sb:#e3a0bd2e;--sy:#efc0d4}
    ${B}#pwDosyalar .ts-sr:is([data-d=cekildi],[data-d=is]){padding:9px 9px 9px 11px;border:1.5px solid var(--sl);border-radius:22px;background:var(--c-k)}
    ${B}#pwDosyalar .ts-sr:is([data-d=hata],[data-d=red]){border-color:var(--c-kit)}
    ${B}#pwDosyalar :is(.ts-sr,.ts-ye)>.o{position:relative;flex:none;display:grid;place-items:center;box-sizing:border-box;width:42px;height:48px;border-radius:9px;overflow:hidden;background:var(--c-k2);color:var(--c-s)}
    ${B}#pwDosyalar .ts-sr>.o:empty{display:none}${B}#pwDosyalar .ts-sr>.o{width:46px;height:56px}
    ${B}#pwDosyalar :is(.ts-sr,.ts-ye)>.o img{display:block;width:100%;height:100%;object-fit:cover}
    ${B}#pwDosyalar#pwDosyalar .ts-sr>.o button{display:grid!important;place-items:center;width:46px!important;height:56px!important;padding:0!important;background:none!important}
    ${B}#pwDosyalar .ts-sr>.o i{position:absolute;right:2px;bottom:2px;display:grid;place-items:center;width:23px;height:23px;border-radius:50%;background:var(--c-bg)!important;color:var(--c-t)!important}${B}#pwDosyalar#pwDosyalar #tk-slips .o i svg{width:14px;height:14px}
    ${B}#pwDosyalar :is(.ts-sr,.ts-ye)>.y{flex:1;min-width:0;display:grid;gap:2px}
    ${B}#pwDosyalar :is(.ts-sr,.ts-ye)>.y b{color:var(--c-t)!important;font:690 16.5px/1.2 system-ui!important;overflow-wrap:anywhere}${B}#pwDosyalar .ts-ye>.y b{font-size:16px!important}
    ${B}#pwDosyalar :is(.ts-sr,.ts-ye)>.y small{color:var(--c-s)!important;font:520 13.5px/1.25 system-ui!important;overflow-wrap:anywhere}${B}#pwDosyalar .y small:empty{display:none}
    ${B}#pwDosyalar .y small em{color:var(--c-m)!important;font:680 13.5px/1.25 system-ui!important}
    ${B}#pwDosyalar :is(.ts-sr:is([data-d=hata],[data-d=red]),.ts-ye:is([data-siliniyor],[data-red]))>.y small{color:var(--c-kit)!important}
    ${B}#pwDosyalar :is(.ts-sr,.ts-ye)>.d{flex:none;display:grid;place-items:center}
    ${B}#pwDosyalar#pwDosyalar :is(.ts-sr,.sc)>.d :is(.ck,.yk){min-width:92px!important;height:44px!important;padding:0 16px!important;border-radius:26px!important;background:var(--sb)!important;color:var(--sy)!important;font:750 16px/1 system-ui!important}
    ${B}#pwDosyalar#pwDosyalar :is(.ts-sr,.sc)>.d .yk{background:var(--c-m)!important;color:var(--c-md)!important}
    ${B}#pwDosyalar .g[hidden]+.l2{margin-top:12px}${B}#pwDosyalar .l2{overflow:hidden;border:1px solid var(--c-c);border-radius:22px;background:var(--c-k)}
    ${B}#pwDosyalar .ts-ye{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:0 12px;box-sizing:border-box;min-height:62px;padding:6px 6px 6px 10px}
    ${B}#pwDosyalar .ts-ye+.ts-ye::before{content:"";position:absolute;left:64px;right:0;top:0;height:1px;background:var(--c-c)}
    ${B}#pwDosyalar#pwDosyalar .ts-ye .uc{width:46px!important;height:48px!important;border-radius:14px!important;background:none!important;color:var(--c-s)!important}
    ${B}#pwDosyalar .ts-ye>.mn{flex:0 0 100%;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;box-sizing:border-box;padding:6px 4px 6px 0}
    ${B}#pwDosyalar#pwDosyalar .ts-ye>.mn button{height:46px!important;border-radius:23px!important;background:var(--c-k2)!important;border:1px solid var(--c-c)!important;color:var(--c-t)!important;font:700 15.5px/1 system-ui!important}${B}#pwDosyalar#pwDosyalar .ts-ye>.mn .s{background:var(--c-ki)!important;border-color:transparent!important;color:var(--c-kit)!important}
    ${B}#pwDosyalar :is(.ts-sr,.ts-ye,.sc) .dn{width:24px;height:24px;margin:0 12px;box-sizing:border-box;border:3px solid color-mix(in srgb,var(--c-m) 28%,transparent);border-top-color:var(--c-m);border-radius:50%}${B}#pwDosyalar .ts-ye .dn{border-color:color-mix(in srgb,var(--c-kit) 28%,transparent);border-top-color:var(--c-kit)}
    @media(prefers-reduced-motion:no-preference){${B}#pwDosyalar .dn{animation:ts-dn .9s linear infinite}}
    ${B}#pwDosyalar #ts-dosya-alt{position:fixed!important;left:0;right:0;bottom:0;z-index:90;display:grid;gap:8px;box-sizing:border-box;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:var(--ts-dock-bg,var(--c-bg));border-top:1px solid var(--c-c)}
    ${B}#pwDosyalar .sc{--sb:#1f6b50;--sy:#fff;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px}${K}#pwDosyalar .sc{--sb:#98e4c5;--sy:#112b24}
    ${B}#pwDosyalar .sc:is([data-v=""],[data-yuklu]){--sb:var(--c-k2);--sy:var(--c-s)}
    ${B}#pwDosyalar#pwDosyalar #ts-dosya-alt .sc .tr{justify-content:space-between;height:48px!important;padding:0 14px 0 17px!important;border:1px solid var(--c-c)!important;border-radius:24px!important;background:var(--c-k2)!important;color:var(--c-t)!important;font:650 16px/1.2 system-ui!important}${B}#pwDosyalar .sc .tr span{min-width:0;overflow:hidden;text-overflow:ellipsis}
    ${B}#pwDosyalar#pwDosyalar .sc>.d :is(.ck,.yk){height:48px!important;min-width:104px!important}
    ${B}#pwDosyalar :is(.ts-sr,.sc)>.d:has(.ck+.ck){display:flex;gap:6px}
    ${B}#pwDosyalar#pwDosyalar :is(.ts-sr,.sc)>.d:has(.ck+.ck) .ck{min-width:68px!important;padding:0 8px!important;gap:4px!important;font-size:15px!important}
    ${B}#pwDosyalar :is(#tk-slips,#ts-dosya-alt) .d .ck svg{width:18px;height:18px}
    @media(max-width:360px){
      ${B}#pwDosyalar#pwDosyalar #ts-dosya-alt .sc .tr{padding:0 8px 0 11px!important;gap:3px!important}
      ${B}#pwDosyalar #ts-dosya-alt .sc .tr svg{width:18px;height:18px}
    }
    ${B}#pwDosyalar #ts-dosya-alt>:is(.n,#tdk-upload-status:not(:empty)){margin:0!important;padding:10px 14px!important;border:0!important;border-radius:16px!important;background:var(--c-tu)!important;color:var(--c-tut)!important;-webkit-text-fill-color:currentColor!important;font:650 14.5px/1.35 system-ui!important}${B}#pwDosyalar #ts-dosya-alt>#tdk-upload-status:empty{display:none!important}
    ${B}#pwDosyalar#pwDosyalar #ts-dosya-alt>#ts-files-next{margin:0!important;min-height:46px!important;height:46px!important;padding:0 14px!important}
    @media(max-height:560px){${B}#pwDosyalar #ts-dosya-alt{position:static!important;margin:14px 0 0!important;padding:0!important;border:0;background:none}}
    @media(min-height:561px){html[data-ts-dalt]:not([data-job-native]) body{padding-bottom:140px!important}}
    ${B}#pwDosyalar[data-ts-b] [data-ts-dl]{display:none!important}
    /* Yeni sayfa kurulana kadar sitenin eski alanları parlamaz; kurulamazsa 1,2 saniye sonra kendiliğinden görünür. */
    ${B}#pwDosyalar:not([data-ts-baska]) :is(.controls-panel:has(.RadAsyncUpload,[id$=ddlfiletype]):not(:has(#tk-slips)),.tk-send,.RadGrid):not([data-ts-ham],[data-ts-dl]){visibility:hidden;animation:ts-gor 0s 1.2s forwards!important}
    ${B}#pwDosyalar[data-ts-b]{position:relative!important;background:none!important;border-color:transparent!important;box-shadow:none!important}
    ${B}#pwDosyalar[data-ts-b] :is(.controls-panel,.controls-items-panel){background:none!important;border-color:transparent!important;box-shadow:none!important}
    ${B}#pwDosyalar[data-ts-b] ${kutu}{padding:0!important;border:0!important;background:none!important;box-shadow:none!important}
    ${B}#pwDosyalar[data-ts-b]:not([data-ts-bitti]) #ts-files-next{background:var(--c-k2)!important;color:var(--c-m)!important;-webkit-text-fill-color:currentColor!important;border:1px solid var(--c-c)!important}
    ${B}#pwDosyalar[data-ts-b]:not([data-ts-baska]) [data-ts-ham]{position:absolute!important;left:0!important;top:0!important;width:1px!important;height:1px!important;min-width:0!important;min-height:0!important;max-width:1px!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important;clip-path:inset(50%)!important;pointer-events:none!important}
    ${B}#pwDosyalar[data-ts-b=slip] #tdk-upload-status[data-satirda]{display:none!important}
    ${B}#pwDosyalar[data-ts-bitti] #ts-files-next{background:var(--c-m)!important;color:var(--c-md)!important;-webkit-text-fill-color:currentColor!important}
    ${K}#pwDosyalar :is(.RadAsyncUpload,.ruInputs,.ruInputs li,.ruFileWrap){background:none!important}
    ${K}#pwDosyalar :is(#tdk-ftype,#tdk-file-button){background:var(--c-k2)!important;color:var(--c-t)!important;border:1px solid var(--c-c)!important}
    ${K}#pwDosyalar .ruFileWrap :is(.ruButton,input[type=button]){background:var(--c-k2)!important;color:var(--c-t)!important;-webkit-text-fill-color:currentColor!important}
    ${B}#pwDosyalar :is(#tdk-ftype,#tdk-file-button,.ruFileWrap .ruButton){border-radius:15px!important}
    ${K}#pwDosyalar .tk-send{background:var(--c-m)!important;color:var(--c-md)!important}
    ${B}#pwDosyalar .tk-send{border-radius:25px!important;min-height:50px!important}
    ${K}#ts-files-next{background:var(--c-k2)!important;color:var(--c-m)!important;border:1px solid var(--c-c)!important}
    ${B}#ts-files-next{border-radius:25px!important}
    ${K}:is(#tdk-kart-btn,#tk-mode-fallback){background:var(--c-k)!important;border:1px solid var(--c-c)!important}

    /* Durum Detay: solda Sorunlu, ortada küçük Randevu, sağda Başarılı; varsa Ara durum altta tek büyük */
    ${B}#pwDurumDetay #ts-durum{display:flex!important;flex-wrap:wrap!important;gap:8px!important;width:100%!important;max-width:100%!important;margin:4px 0 0!important;padding:0!important;box-sizing:border-box!important}
    ${B}#ts-durum button{--z:var(--c-ma,#d6e9fa);--y:var(--c-mat,#0f4a73);flex:1 1 0!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;width:auto!important;min-width:0!important;height:54px!important;min-height:54px!important;margin:0!important;padding:0 6px!important;box-sizing:border-box!important;
      border:1px solid color-mix(in srgb,var(--y) 32%,transparent)!important;border-radius:16px!important;background:var(--z)!important;color:var(--y)!important;-webkit-text-fill-color:currentColor!important;font:700 16px/1.15 system-ui!important;letter-spacing:0!important;text-transform:none!important;white-space:nowrap!important;box-shadow:none!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
    ${B}#ts-durum button[data-d=sorunlu]{--z:var(--c-ki,#fadcd8);--y:var(--c-kit,#8f1d15)}
    ${B}#ts-durum button[data-d=randevu]{--z:var(--c-tu,#fbe6c4);--y:var(--c-tut,#6b4300);flex:0 0 82px!important;font-size:13.5px!important}
    ${B}#ts-durum button[data-d=basarili]{--z:var(--c-ye,#d5efe3);--y:var(--c-yet,#14503a)}
    ${B}#ts-durum button[data-d=ara]{flex:1 0 100%!important;white-space:normal!important}
    ${B}#ts-durum:not([data-s=""],:not([data-s])) button[aria-pressed=false]{background:none!important;color:var(--c-s,#4a6a62)!important;border-color:var(--c-c,#c3d8ce)!important}
    ${B}#ts-durum button[aria-pressed=true]{background:var(--y)!important;color:var(--c-bg,#fff)!important;border-color:transparent!important}
    ${B}#ts-durum button[aria-pressed=true]::before{content:"✓";font-weight:900}
    ${B}#ts-durum button[data-d=randevu][aria-pressed=true]{gap:4px!important;flex-basis:98px!important}
    ${B}#ts-durum button:active{transform:scale(.98)}
    ${B}#ts-durum button[aria-pressed=false]:disabled{opacity:.5!important}
    ${B}#ts-durum button[aria-pressed=true]:disabled{opacity:1!important}
    ${B}#ts-durum[aria-busy=true]{opacity:.6}
    ${B}#ts-durum button:focus-visible{outline:2px solid var(--y)!important;outline-offset:2px}

    /* Yardımcı malzeme var / yok: sitenin küçük işaret kutusu yerine iki büyük düğme. Hareket var / yok da aynıdır. */
    ${B}#pwYrdMalzemeler .chck_yrd_mlzm[data-ts-sec]>:is(input,label){position:absolute!important;width:1px!important;height:1px!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important;clip-path:inset(50%)!important;pointer-events:none!important}
    ${B}#pwYrdMalzemeler .chck_yrd_mlzm[data-ts-sec]{position:relative!important}
    ${B}:is(#ts-yrd-sec,#ts-hrk-sec){display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:20px;box-sizing:border-box;width:100%;background:#dcebe4;border:1px solid #b9d3c7}
    ${B}:is(#ts-yrd-sec,#ts-hrk-sec) button{display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;min-width:0!important;min-height:52px!important;padding:0 8px!important;border:0!important;border-radius:16px!important;
      background:none!important;color:#2c4a40!important;-webkit-text-fill-color:currentColor!important;font:700 16px/1.2 system-ui!important;box-shadow:none!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
    ${B}:is(#ts-yrd-sec,#ts-hrk-sec) button[aria-pressed=true]{background:#1f6b50!important;color:#fff!important}
    ${B}:is(#ts-yrd-sec,#ts-hrk-sec) button[aria-pressed=true]::before{content:"✓";font-weight:900}
    ${B}:is(#ts-yrd-sec,#ts-hrk-sec) [data-yok][aria-pressed=true]{background:#8a5200!important}
    ${B}#ts-hrk-sec button{flex-direction:column!important;gap:2px!important;min-height:60px!important;padding:0 4px!important}
    ${B}#ts-hrk-sec button::before{content:none!important}
    ${B}#ts-hrk-sec b{font:750 clamp(13px,4vw,15px)/1.2 system-ui!important;white-space:nowrap}
    ${B}#ts-hrk-sec small{font:600 11.5px/1.2 system-ui!important;opacity:.82;white-space:nowrap}
    ${B}#ts-hrk-sec :is(b,small){color:inherit!important;-webkit-text-fill-color:currentColor!important;background:none!important}
    ${B}#ts-hrk-sec button[aria-pressed=true] b::before{content:"✓ ";font-weight:900}
    ${B}:is(#ts-yrd-sec,#ts-hrk-sec)[aria-busy=true]{opacity:.6}
    ${B}:is(#ts-yrd-sec,#ts-hrk-sec) button:focus-visible{outline:2px solid #1f6b50!important;outline-offset:2px}
    ${K}:is(#ts-yrd-sec,#ts-hrk-sec){background:var(--c-k);border-color:var(--c-c)}
    ${K}:is(#ts-yrd-sec,#ts-hrk-sec) button{color:var(--c-s)!important}
    ${K}:is(#ts-yrd-sec,#ts-hrk-sec) button[aria-pressed=true]{background:var(--c-m)!important;color:var(--c-md)!important}
    ${K}:is(#ts-yrd-sec,#ts-hrk-sec) [data-yok][aria-pressed=true]{background:var(--c-tut)!important;color:#3a2400!important}
    ${B}:is(#ts-yrd-sec,#ts-hrk-sec) button:focus-visible{outline-color:currentColor!important}

    /* Dosyalar: site içi kamera düğmesi */
    ${B}#pwDosyalar #ts-foto{display:flex!important;align-items:center!important;justify-content:center!important;gap:10px!important;box-sizing:border-box!important;width:100%!important;min-height:60px!important;margin:0 0 10px!important;border:0!important;border-radius:22px!important;background:#1f6b50!important;color:#fff!important;-webkit-text-fill-color:currentColor!important;font:750 17px/1.2 system-ui!important;box-shadow:none!important;cursor:pointer}
    ${B}#pwDosyalar #ts-foto[hidden]{display:none!important}
    ${B}#pwDosyalar #ts-foto svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
    ${K}#pwDosyalar #ts-foto{background:var(--c-m)!important;color:var(--c-md)!important}
    /* Sıradaki adım mint: önce fotoğraf, fotoğraf konunca Dosyayı yükle */
    ${K}#pwDosyalar[data-ts-dosya=yok] .tk-send{background:var(--c-ma)!important;color:var(--c-mat)!important}
    ${K}#pwDosyalar[data-ts-dosya=yok] .tk-send *{color:inherit!important;-webkit-text-fill-color:currentColor!important}
    ${B}#pwDosyalar[data-ts-dosya=var] #ts-foto{min-height:52px!important;background:#e3f4ec!important;color:#17332b!important}
    ${K}#pwDosyalar[data-ts-dosya=var] #ts-foto{background:var(--c-k2)!important;color:var(--c-t)!important}
    ${B}#pwDosyalar #ts-foto-not{margin:0 0 10px!important;padding:10px 14px!important;border-radius:14px!important;background:#fadcd8!important;color:#8f1d15!important;-webkit-text-fill-color:currentColor!important;font:600 14px/1.35 system-ui!important}
    ${K}#pwDosyalar #ts-foto-not{background:var(--c-ki)!important;color:var(--c-kit)!important}
  }
  @keyframes ts-gor{to{visibility:visible}}@keyframes ts-dn{to{transform:rotate(1turn)}}`;
  (document.head||document.documentElement).append(st);
})();

/* Koyu temada zemin bekçisi (kullanıcı ekranı, 2026-12-27: yazılar koyu temada, sayfanın gövdesi açık kalmıştı).
   Yukarıdaki kural bilinen katmanları saydam yapar. Site araya yeni bir katman koyarsa ya da rengi satır içinde yazarsa
   kural yetmez; bu yüzden sayfanın arkasındaki katmanların gerçek rengi ölçülür, açık kalan saydam yapılır.
   Önce hepsi okunur, sonra yazılır; açık katman yoksa hiçbir şey yazılmaz. Açık temada ve OFF'ta eski hâline döner. */
if(detailPopup)(function tsZemin(){
  const kok=document.documentElement,eski=new Map(),OZ=['background-color','background-image'];
  const koyu=()=>modeOn()&&kok.dataset.tsTheme==='dark'&&!kok.hasAttribute('data-job-native');
  const acik=el=>{
    const m=getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
    return !!m&&(m[3]===undefined||+m[3]>.3)&&.299*m[0]+.587*m[1]+.114*m[2]>150;
  };
  function geri(){
    for(const [el,o] of eski)OZ.forEach((p,i)=>{if(o[i][0])el.style.setProperty(p,o[i][0],o[i][1]);else el.style.removeProperty(p);});
    eski.clear();
  }
  // Arkadaki katmanlar: içeriğin bütün üst kapları, ilk bakışta ayrıca ekranın iki noktasında üst üste duran geniş kaplar.
  function katman(tam){
    const s=new Set(),ic=document.getElementById('sap_incident_screen')||document.getElementById('form1');
    for(let e=ic;e&&e!==kok;e=e.parentElement)s.add(e);
    if(tam)for(const [x,y] of [[3,.55],[innerWidth/2,.75]])for(const e of document.elementsFromPoint(x,innerHeight*y)){
      if(e===kok||s.has(e)||e.closest('dialog,[role=dialog],[role=alertdialog],.sweet-alert,.swal2-container,.rwDialog,.RadWindow,.modal,#ts-job-opening,#ts-job-update'))continue;
      const r=e.getBoundingClientRect();if(r.width>=innerWidth*.9&&r.height>=innerHeight*.4&&getComputedStyle(e).position!=='fixed')s.add(e);
    }
    return [...s];
  }
  function bak(tam){
    if(!document.body)return;
    if(!koyu()){if(eski.size)geri();return;}
    const l=katman(tam).filter(el=>el.style.backgroundColor!=='transparent'&&acik(el));if(!l.length)return;
    // Hangi katmanın açık kaldığı bu tarayıcıda saklanır (yalnız katmanın adı ve rengi; iş bilgisi yazılmaz).
    try{localStorage.setItem('ts-zemin-iz',JSON.stringify({t:Date.now(),l:l.slice(0,6).map(e=>[e.tagName,e.id,String(e.className).slice(0,60),getComputedStyle(e).backgroundColor,e.style.backgroundColor])}));}catch(_){}
    for(const el of l){
      // 01'in açık tema boyası (data-ts-lp) kendi geri alınır, özgün değer sayılmaz.
      if(!eski.has(el))eski.set(el,OZ.map(p=>el.dataset.tsLp?['','']:[el.style.getPropertyValue(p),el.style.getPropertyPriority(p)]));
      el.style.setProperty('background-color','transparent','important');el.style.setProperty('background-image','none','important');
    }
  }
  const birkac=()=>{bak(true);setTimeout(bak,250,true);setTimeout(bak,1200,true);};
  new MutationObserver(birkac).observe(kok,{attributes:true,attributeFilter:['data-ts-theme','data-job-native']});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',birkac,{once:true});else birkac();
  window.addEventListener('load',birkac,{once:true});
  onLayout(()=>bak(false));
})();

/* Bölüm 34 · Yardımcı malzeme var / yok (kullanıcı isteği, 2026-12-26: "daha kullanışlı")
   Düğme sitenin kendi kutusuna bir kez basar; işlemi site yapar, sayfa yenilenince durum kutudan okunur. */
function tsSecBoya(sec,cb){
  const kapali=cb.matches(':disabled');
  sec.querySelectorAll('button').forEach(b=>{const v=String(('yok' in b.dataset)===cb.checked);if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v);if(b.disabled!==kapali)b.disabled=kapali;});
}
if(detailPopup)(function tsYardimciSec(){
  function kur(){
    const cb=document.getElementById('cb_yrdmalzeme_yok'),kap=cb&&cb.closest('.chck_yrd_mlzm');if(!kap)return;
    let sec=document.getElementById('ts-yrd-sec');
    if(!modeOn()){sec?.remove();kap.removeAttribute('data-ts-sec');return;}
    if(!sec||!kap.contains(sec)){
      sec?.remove();sec=document.createElement('div');sec.id='ts-yrd-sec';sec.setAttribute('role','group');sec.setAttribute('aria-label','Yardımcı malzeme alışverişi');
      for(const [yok,ad] of [[false,'Malzeme var'],[true,'Malzeme yok']]){
        const b=document.createElement('button');b.type='button';b.textContent=ad;if(yok)b.dataset.yok='';
        b.onclick=e=>{
          e.preventDefault();e.stopPropagation();
          const k=document.getElementById('cb_yrdmalzeme_yok');
          if(!k||k.disabled||k.checked===yok||sec.getAttribute('aria-busy')==='true'||window.Sys?.WebForms?.PageRequestManager?.getInstance?.()?.get_isInAsyncPostBack?.())return;
          sec.setAttribute('aria-busy','true');setTimeout(()=>sec.removeAttribute('aria-busy'),8000);
          k.click();boya();
        };
        sec.append(b);
      }
      kap.setAttribute('data-ts-sec','');kap.append(sec);
      cb.addEventListener('change',boya);
    }
    boya();
  }
  function boya(){
    const cb=document.getElementById('cb_yrdmalzeme_yok');if(!cb)return;
    const sec=document.getElementById('ts-yrd-sec');if(sec)tsSecBoya(sec,cb);
  }
  onLayout(kur);
})();

onLayout(()=>window.tsOkut?.dugme?.());
/* Bölüm 35 · Slip fotoğrafı site içinde çekilir (kullanıcı isteği, 2026-12-26). Kamera 01 `tsKamera`dadır.
   "Kullan" fotoğrafı yalnız dosya kutusuna koyar; "Dosyayı yükle"ye kullanıcı basar. */
if(detailPopup)(function tsSlipFoto(){
  const uygun=()=>{const p=document.getElementById('pwDosyalar'),kap=p&&p.querySelector('.RadAsyncUpload');return kap&&modeOn()&&window.tsKamera&&[...kap.querySelectorAll('input[type=file]')].some(i=>!i.disabled)?kap:null;};
  const not=t=>{let n=document.getElementById('ts-foto-not');if(!t){n?.remove();return;}if(!n){n=document.createElement('div');n.id='ts-foto-not';n.setAttribute('role','alert');document.getElementById('ts-foto')?.after(n);}n.textContent=t;};
  function kur(){
    let b=document.getElementById('ts-foto');const kap=uygun();
    const p=document.getElementById('pwDosyalar'),h=!kap?'':kap.querySelector('.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure,.ruFileName,.tk-remove')?'var':'yok';
    if(p&&(p.dataset.tsDosya||'')!==h){if(h)p.dataset.tsDosya=h;else delete p.dataset.tsDosya;}
    if(!kap){if(b&&!b.hidden)b.hidden=true;return;}
    if(!b){
      b=document.createElement('button');b.type='button';b.id='ts-foto';
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/></svg><span>Fotoğraf çek</span>';
      b.addEventListener('click',async e=>{
        e.preventDefault();e.stopPropagation();const kap=uygun();if(!kap)return;not('');
        const sec=document.querySelector('#tk-slips [data-simdi]');
        const r=await window.tsKamera.yukle({ad:sec?.dataset.t||'Dosya fotoğrafı',dosya:tsFotoAdi(),kap});
        if(r==='olmadi')not('Fotoğraf sayfaya eklenemedi. "Seç" düğmesiyle yükle.');
      });
    }
    if(b.hidden)b.hidden=false;
    if(b.nextElementSibling!==kap&&b.nextElementSibling?.id!=='ts-foto-not')kap.before(b);
  }
  onLayout(kur);
})();
function bankEditor(){
  var style=jobStyle();
  style.textContent=`@media screen{
  html body{background:var(--c-bg,#0f1619)!important;padding-bottom:72px!important}
  html body #tdk-bank-title{margin:10px 6px 6px;padding:14px 16px;background:var(--c-k);color:var(--c-m);border:1px solid var(--c-c);border-radius:14px;font:800 18px system-ui}
  html body #tdk-bank-title small{display:block;font:600 11px system-ui;color:var(--c-s);margin-top:5px}
  html body #tdk-bank-title.tdk-dev{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:10px;padding:10px 14px}
  html body #tdk-bank-title.tdk-dev[hidden]{display:none!important}
  html body #tdk-bank-title.tdk-dev small{margin:0 0 3px}
  html body #tdk-bank-title.tdk-dev b.tdk-ser{font:800 19px/1.2 ui-monospace,Consolas,monospace!important;letter-spacing:.3px}
  html body #tdk-bank-title.tdk-dev .tdk-ser-end{color:#ff7a45;background:#ff7a4524;border-radius:5px;padding:0 2px}
  html body #tdk-bank-title.tdk-dev b{display:block;font:700 15px/1.25 ui-monospace,Consolas,monospace;overflow-wrap:anywhere}
  html body form :is(.controls-panel,.controls-items-panel,fieldset,[data-tdk-btbl],.rgMasterTable){max-width:100%!important;min-width:0!important;box-sizing:border-box!important;float:none!important;width:100%!important;height:auto!important;background:var(--c-k)!important;border:1px solid var(--c-c)!important;border-radius:12px!important;box-shadow:none!important}
  html body form :is(.controls-panel,fieldset){padding:9px!important;margin:5px 0!important}
  html body form :is(label,legend,.riLabel){color:var(--c-s)!important;font:700 12px system-ui!important}
  html body form :is(.RadComboBox,.RadInput,.rcbTable){width:100%!important;max-width:100%!important;min-width:0!important}
  html body form :is(select,textarea,input[type=text],input[type=number],input[type=tel],.rcbInput){display:block;box-sizing:border-box!important;background:var(--c-in)!important;color:var(--c-t)!important;border:1px solid var(--c-c)!important;border-radius:9px!important;width:100%!important;max-width:100%!important;min-width:0!important;min-height:44px!important;padding:8px!important;font:650 14px system-ui!important}
  html body form :is(button,input[type=button],input[type=submit],a.rgAdd){white-space:normal!important;max-width:100%!important;min-height:44px!important;background:var(--c-m)!important;color:var(--c-md)!important;border-radius:10px!important;border:0!important;box-shadow:none!important;font:750 14px system-ui!important}
  html body form :is([id*=iptal i],[id*=cancel i],[id*=sil_ i]):is(input,button){background:var(--c-ki)!important;color:var(--c-kit)!important}
  html body form table[data-tdk-btbl] :is(button,input[type=submit],input[type=button]){width:100%!important;box-sizing:border-box!important}
  html body form table[data-tdk-btbl] [data-tk-secondary]{background:var(--c-k2)!important;color:var(--c-t)!important;border:1px solid var(--c-c)!important}
  html body form table[data-tdk-btbl] :is(th,td){white-space:normal!important;overflow-wrap:anywhere!important;padding:7px!important}
  html body form table[data-tdk-btbl] th{background:var(--c-k2)!important;color:var(--c-t)!important}
  html body form table[data-tdk-btbl] td{background:var(--c-k)!important;color:var(--c-t)!important}
  @media(max-width:600px){
  html body form table[data-tdk-btbl]:not(.rgMasterTable)>tbody>tr:has(>td:nth-child(2)):not(:has(>td:nth-child(3))){display:grid!important;grid-template-columns:minmax(0,1fr);height:auto!important}
  html body form table[data-tdk-btbl]:not(.rgMasterTable)>tbody>tr>td{width:auto!important;max-width:100%!important}
  html body form .rgMasterTable:has([data-bank-cell]) :is(thead,colgroup){display:none!important}
  html body form .rgMasterTable:has([data-bank-cell]),html body form .rgMasterTable:has([data-bank-cell])>tbody{display:block!important}
  html body form .rgMasterTable tr:has(>[data-bank-cell]){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));border-bottom:1px solid var(--c-c)}
  html body form .rgMasterTable tr>td[data-bank-cell]{width:auto!important;min-width:0!important}
  html body form .rgMasterTable tr>td[data-bank-cell]:before{content:attr(data-bank-cell);display:block;color:var(--c-s);font:700 11px system-ui;margin-bottom:4px}
  }
  /* Banka kartları: her banka ayrı blok, kendi renginde; banka+tip | işyeri no | terminal tek satırda */
  html body form .rgMasterTable:has(tr[data-bank-card]) :is(thead,colgroup){display:none!important}
  html body form .rgMasterTable:has(tr[data-bank-card]),html body form .rgMasterTable:has(tr[data-bank-card])>tbody{display:block!important;background:transparent!important;border:0!important}
  html body form .rgMasterTable tr[data-bank-card]>td[data-bank-role=ip]{grid-column:auto!important;justify-self:end!important;align-self:center!important}
  html body form .rgMasterTable tr[data-bank-card]>td[data-bank-role=ip]:before{display:none!important}
  html body form .rgMasterTable tr[data-bank-card]{display:grid!important;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) minmax(0,1fr) auto!important;align-items:center;gap:4px 8px;margin:0 0 8px!important;padding:8px 10px!important;border:1px solid #3c4b45!important;border-left:6px solid var(--bk)!important;border-radius:12px!important;background:#24302b!important;background:color-mix(in srgb,var(--bk) 16%,#222c28)!important;height:auto!important}
  html body form .rgMasterTable tr[data-bank-card]>td{display:block!important;width:auto!important;min-width:0!important;padding:0!important;border:0!important;background:transparent!important;color:#eef7f2!important;font:700 14px/1.25 ui-monospace,monospace!important;overflow-wrap:anywhere!important;white-space:normal!important}
  html body form .rgMasterTable tr[data-bank-card]>td[data-bank-cell]:before{content:attr(data-bank-cell);display:block;color:#a9c9bc;font:700 10.5px/1.2 system-ui;margin-bottom:3px;letter-spacing:.02em}
  html body form .rgMasterTable tr[data-bank-card]>td[data-bank-role=bank]{font:900 16px/1.2 system-ui!important;color:#fff!important}
  html body form .rgMasterTable tr[data-bank-card]>td[data-bank-role=bank]:before{color:color-mix(in srgb,var(--bk) 55%,#ffffff)}
  html body form .rgMasterTable tr[data-bank-card]>td[data-bank-role=bank][data-bank-type]:after{content:attr(data-bank-type);display:inline-block;margin-left:6px;padding:1px 7px;border-radius:7px;background:var(--bk);color:#fff!important;-webkit-text-fill-color:#fff!important;font:800 11px/1.5 system-ui;vertical-align:2px}
  html body form .rgMasterTable tr[data-bank-card]>td[data-bank-role=type]{display:none!important}
  html body form .rgMasterTable tr[data-bank-card]>td:not([data-bank-role]){grid-column:1/-1!important}
  html body form .rgMasterTable tr[data-bank-card]>td:not([data-bank-role]):has(a,button,input,select):before{display:none!important}
  html body form .rgMasterTable tr[data-bank-card]>td:not([data-bank-role]):not(:has(a,button,input,select))[data-bank-cell]{font:600 13px system-ui!important}
  }
  /* Koyu temada form kutuları da ortak cam renginde. */
  html:not([data-ts-theme=light]):not([data-job-native]) body:not(#_):not(#_):not(#_) form .controls-panel{background:var(--c-k)!important;border:1px solid var(--c-c)!important;border-radius:16px!important;box-shadow:none!important}
  html:not([data-ts-theme=light]):not([data-job-native]) body:not(#_):not(#_):not(#_) form :is(input[type=text],select,textarea){background:var(--c-in)!important;color:var(--c-t)!important;border-color:var(--c-c)!important}
  /* Banka kartı hücreleri üzerine gelince veya genel tablo kurallarıyla renk değiştirmesin. */
  html body form .rgMasterTable:not(#tdk-a):not(#tdk-b):not(#tdk-c) tr[data-bank-card]>td,html body form .rgMasterTable:not(#tdk-a):not(#tdk-b):not(#tdk-c) tr[data-bank-card]:hover>td{background:transparent!important}
  /* Açık tema: kart açık zeminde, bankanın renginde ince vurguyla. */
  html[data-ts-theme=light] body form .rgMasterTable:not(#tdk-a):not(#tdk-b):not(#tdk-c) tr[data-bank-card]{background:#fff!important;background:color-mix(in srgb,var(--bk) 9%,#ffffff)!important;border-color:#d5e3dc!important;border-left-color:var(--bk)!important}
  html[data-ts-theme=light] body form .rgMasterTable:not(#tdk-a):not(#tdk-b):not(#tdk-c) tr[data-bank-card]>td,html[data-ts-theme=light] body form .rgMasterTable:not(#tdk-a):not(#tdk-b):not(#tdk-c) tr[data-bank-card]:hover>td{background:transparent!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important}
  html[data-ts-theme=light] body form .rgMasterTable:not(#tdk-a):not(#tdk-b):not(#tdk-c) tr[data-bank-card]>td[data-bank-cell]:before{color:#5e6f68!important;-webkit-text-fill-color:#5e6f68!important}
  html[data-ts-theme=light] body form .rgMasterTable:not(#tdk-a):not(#tdk-b):not(#tdk-c) tr[data-bank-card]>td[data-bank-role=bank]{color:#17332b!important;-webkit-text-fill-color:#17332b!important}
  html[data-ts-theme=light] body form .rgMasterTable:not(#tdk-a):not(#tdk-b):not(#tdk-c) tr[data-bank-card]>td[data-bank-role=bank]:before{color:color-mix(in srgb,var(--bk) 70%,#000000)!important;-webkit-text-fill-color:currentColor!important}
  `;
  document.head.append(style);
  function draw(){
    var top=document.getElementById('tdk-topnav');
    if(!document.getElementById('tdk-bank-title')){
      // "Banka ekle" başlığı yerine: iş emri penceresindeki cihazın seri no ve modeli (okunamazsa kutu gizli kalır).
      var title=document.createElement('div');title.id='tdk-bank-title';title.className='tdk-dev';
      var dev={ser:'',model:''};
      try{var w=window.opener&&!window.opener.closed?window.opener:null;var c=w&&w.document.getElementById('tdk-cihaz');
        var p=String(c&&c.getAttribute('data-raw')||'').split('/').map(function(x){return x.trim();});dev={model:p[0]||'',ser:p[1]||''};}catch(e){}
      [['Seri no',dev.ser],['Model',dev.model]].forEach(function(x){if(!x[1])return;var b=document.createElement('div');var l=document.createElement('small');l.textContent=x[0];var v=document.createElement('b');if(x[0]==='Seri no'&&x[1].length>3){v.className='tdk-ser';v.append(x[1].slice(0,-3));var e=document.createElement('span');e.className='tdk-ser-end';e.textContent=x[1].slice(-3);v.append(e);}else v.textContent=x[1];b.append(l,v);title.append(b);});
      if(!title.children.length)title.hidden=true;
      if(top)top.after(title);else document.body.prepend(title);
    }
    document.querySelectorAll('form button,form input[type=submit],form input[type=button]').forEach(function(b){
      b.toggleAttribute('data-tk-secondary',/^(iptal|vazgec|geri|kapat)$/.test(authFold(b.value||b.textContent)));
    });
    document.querySelectorAll('.rgMasterTable').forEach(function(table){
      var head=table.tHead?.rows[0];if(!head||head.cells.length<3)return;
      table.querySelectorAll('tr.rgRow,tr.rgAltRow,tr.rgEditRow').forEach(function(row){
        if(row.cells.length!==head.cells.length)return;
        Array.from(row.cells).forEach(function(td,i){td.dataset.bankCell=head.cells[i].textContent.trim();});
        // Her banka ayrı kart, kendi rengiyle: banka+tip | işyeri no | terminal tek satırda.
        var bankTd=null,typeTd=null;
        Array.from(row.cells).forEach(function(td,i){
          var k=authFold(head.cells[i].textContent).replace(/\s+/g,' ').trim(),role='';
          if(/tip/.test(k))role='type';
          else if(/terminal/.test(k))role='terminal';
          else if(/isyeri|uye/.test(k))role='isyeri';
          else if(/musteri|banka/.test(k))role='bank';
          if(role==='bank'&&bankTd)role='';
          if(role==='type'&&typeTd)role='';
          if(role)td.dataset.bankRole=role;else td.removeAttribute('data-bank-role');
          if(role==='bank')bankTd=td;if(role==='type')typeTd=td;
        });
        if(!bankTd)return;
        var code=(bankTd.textContent||'').replace(/\s+/g,' ').trim(),key=code.toLocaleUpperCase('tr').replace(/\s/g,'');
        var BK={'İŞB':['İş Bankası','#0b5cad'],'ISB':['İş Bankası','#0b5cad'],'GAR':['Garanti BBVA','#00a65a'],'DEN':['DenizBank','#00a3e0'],'ZKB':['Ziraat Katılım','#c8102e'],'FNS':['QNB Finansbank','#7b2d8b'],'QNB':['QNB','#7b2d8b'],'ZRT':['Ziraat Bankası','#e30613'],'YKB':['Yapı Kredi','#2b3990'],'YK':['Yurtiçi Kargo','#0072aa'],'AKB':['Akbank','#e31e24'],'VAK':['VakıfBank','#9c6b00'],'VKF':['VakıfBank','#9c6b00'],'HALK':['Halkbank','#d71920'],'HLK':['Halkbank','#d71920'],'TEB':['TEB','#006b63'],'ING':['ING','#ff6200'],'KVT':['Kuveyt Türk','#00843d'],'KUV':['Kuveyt Türk','#00843d'],'HSBC':['HSBC','#db0011'],'ALB':['Albaraka','#c8102e'],'ODE':['Odeabank','#7a1b3e'],'SEK':['Şekerbank','#00599c'],'FIB':['Fibabanka','#e00034'],'VAKTL':['Vakıf Katılım','#25477b'],'EMK':['Emlak Katılım','#5c2d91'],'TFK':['Türkiye Finans','#1f6f43']};
        var bk=/^(VAKTL|VKT|VAK(?:[Iİ]F)?KAT)/.test(key)?BK.VAKTL:BK[key]||BK[key.slice(0,3)]||null;
        row.dataset.bankCard='1';
        row.style.setProperty('--bk',bk?bk[1]:'#6b7d86');
        bankTd.dataset.bankCell=bk?bk[0]:'Banka';
        var type=typeTd?(typeTd.textContent||'').replace(/\s+/g,' ').trim():'';
        if(type)bankTd.dataset.bankType=type;else bankTd.removeAttribute('data-bank-type');
        // IP düğmesi: bu bankanın IP bilgileri, üye işyeri ve terminal ile.
        if(window.__tdkIp&&!row.querySelector('.tdk-ip-bank')){
          var cellOf=function(r){var c=Array.from(row.cells).find(function(td){return td.dataset.bankRole===r;});return c?(c.textContent||'').replace(/\s+/g,' ').trim():'';};
          var ib=document.createElement('button');ib.type='button';ib.className='tdk-ip-bank';ib.textContent='IP';ib.setAttribute('aria-label',(bk?bk[0]:code)+' IP bilgileri');
          ib.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();window.__tdkIp.card(code,bk?bk[0]:'',cellOf('isyeri'),cellOf('terminal'));});
          // IP terminalin altına değil, kendi sütununa (sağda) konur.
          var ipTd=document.createElement('td');ipTd.dataset.bankRole='ip';ipTd.append(ib);
          var termTd=Array.from(row.cells).find(function(td){return td.dataset.bankRole==='terminal';});
          if(termTd)termTd.after(ipTd);else row.append(ipTd);
        }
      });
    });
    if(window.__tdkIp&&document.querySelector('tr[data-bank-card]')&&!document.getElementById('tdk-ip-all')){
      window.__tdkIp.css();
      var allBtn=document.createElement('button');allBtn.type='button';allBtn.id='tdk-ip-all';allBtn.textContent='Tüm bankaların IP bilgileri';
      allBtn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();window.__tdkIp.all();});
      var t=document.getElementById('tdk-bank-title');if(t)t.after(allBtn);else document.body.prepend(allBtn);
    }
  }
  onLayout(draw);draw();
}
function ready(forceNative) {
  if (!listPage) {
    if(detailPopup){
      var ps=makeModeSwitch(), current=forceNative!==true && modeOn(), info=document.createElement('div');
      info.setAttribute('role','status');
      info.style.cssText='position:fixed;left:50%;bottom:60px;transform:translateX(-50%);z-index:2147483647;width:max-content;max-width:calc(100vw - 24px);padding:8px 12px;border-radius:9px;background:#262624;color:white;font:13px/1.3 system-ui;pointer-events:none';
      info.hidden=true;
      ps.__paint(current);
      ps.setAttribute('aria-checked',String(current));
      ps.title=current?'Bu iş emrini eski görünümde aç':'Bu iş emrini TEKNOSER ile aç';
      ps.addEventListener('click',function(){
        if(document.querySelector('.ruUploadInProgress,.ruUploadProgress:not(.ruUploadSuccess):not(.ruUploadFailure)') ||
           window.Sys?.WebForms?.PageRequestManager?.getInstance()?.get_isInAsyncPostBack?.()){
          info.textContent='Devam eden işlem tamamlanınca tekrar deneyin.';
          info.hidden=false;
          setTimeout(function(){info.hidden=true;},3000);
          return;
        }
        current=!current;
        try{sessionStorage.setItem(orderModeKey,current?'on':'off')}catch(_){}
        if(forceNative===true){
          detailModeAtOpen=true;ps.remove();info.remove();startDetailSession();return;
        }
        switchJob(current);
        ps.__paint(current);ps.title=current?'Orijinal görünüme geç':'TEKNOSER görünümüne geç';




      });
      document.body.append(ps,info);
      if(!current)return;
      installNativeView();
      installDetailLayout();
      if(/posbankalar\.aspx$/i.test(location.pathname))bankEditor();
    }
    if (!modeOn()) return;
    startFeatures(null);
    startLayout();
  }
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
}
startDetailSession();
// Takvim ve saat seçicileri ekranın ortasında, sabit (kaydırılan sayfaya dahil değil), arkası soluk perde.
// Telerik açılır penceresi filtreli kapsayıcıdan çıkarılıp formun sonuna taşınır (position:fixed doğru çalışsın, postback alanları formda kalsın).
(function tsCenteredPickers(){
  if(!detailPopup||!modeOn())return;
  function install(){
    if(document.getElementById('ts-picker-css'))return;
    const st=document.createElement('style');st.id='ts-picker-css';
    st.textContent='html body .RadCalendarPopup[data-ts-centered]{position:fixed!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;margin:0!important;z-index:2147483001!important;max-width:94vw!important;max-height:86vh!important;overflow:auto!important;filter:none!important;border-radius:14px!important;box-shadow:0 14px 40px rgba(0,0,0,.45)!important}'+
      'html body .RadCalendarPopup[data-ts-centered] :is(table.RadCalendar,table.RadCalendarTimeView){filter:none!important;margin:0!important}'+
      '#ts-picker-veil{position:fixed;inset:0;z-index:2147483000;background:rgba(6,13,16,.55);touch-action:none}'+
      'html[data-ts-theme=light] #ts-picker-veil{background:rgba(20,40,30,.35)}'+
      'html.ts-picker-open,html.ts-picker-open body{overflow:hidden!important;overscroll-behavior:none!important}'+
      // Telerik açılır liste (RadComboBox): ok hücresi 5px'e sıkışıp dışarı taşıyordu; ok kutunun içinde, tek ok.
      'html body .RadComboBox{position:relative!important;max-width:100%!important}'+
      'html body .RadComboBox>table{width:100%!important;table-layout:fixed!important}'+
      'html body .RadComboBox td.rcbArrowCell{width:0!important;padding:0!important;border:0!important;background:none!important}'+
      'html body .RadComboBox td.rcbArrowCell>a{position:absolute!important;top:0!important;right:0!important;bottom:0!important;width:40px!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;font-size:0!important;color:transparent!important;text-indent:-999px!important;overflow:hidden!important;background:transparent url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23c9d6d0\' stroke-width=\'2.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E") no-repeat center/16px!important}'+
      'html body .RadComboBox td.rcbArrowCell>a::after,html body .RadComboBox td.rcbArrowCell>a::before{display:none!important}'+
      'html body .RadComboBox td.rcbInputCell .rcbInput{width:100%!important;box-sizing:border-box!important;padding-right:40px!important;background-image:none!important}'+
      // Üst düğme bloğu (sekmeler + Terminal/Geri/İleri) ana sayfa üst barı gibi sabit; adımlar arasında yeri oynamaz.
      'html body #tdk-job-pins-v535{background:inherit}'+
      // Terminal bilgileri düğmesi: yazı kesilmesin, iki satıra insin.
      'html body #sap_incident_screen#sap_incident_screen #tdk-quick#tdk-quick #tdk-term#tdk-term,html body #sap_incident_screen#sap_incident_screen #tdk-quick#tdk-quick #tdk-term#tdk-term>span{white-space:normal!important;max-width:none!important;line-height:1.15!important;text-align:center!important;overflow:visible!important}';
    (document.head||document.documentElement).append(st);
  }
  let queued=0;
  function shown(p){return p.isConnected&&p.style.display!=='none'&&getComputedStyle(p).display!=='none'&&p.getClientRects().length>0;}
  function sync(){
    queued=0;install();
    let open=null;
    for(const p of document.querySelectorAll('.RadCalendarPopup')){
      if(!shown(p))continue;
      const home=p.closest('form')||document.forms[0]||document.body;
      if(p.parentElement!==home){home.append(p);}
      if(!p.hasAttribute('data-ts-centered'))p.setAttribute('data-ts-centered','');
      open=p;
    }
    let veil=document.getElementById('ts-picker-veil');
    if(open&&!veil){
      veil=document.createElement('div');veil.id='ts-picker-veil';veil.setAttribute('aria-hidden','true');
      // Dışarı dokunma: Telerik kendi kapatır; kapatmazsa pencere gizlenir.
      veil.addEventListener('click',()=>setTimeout(()=>{for(const p of document.querySelectorAll('.RadCalendarPopup[data-ts-centered]'))if(shown(p))p.style.display='none';sync();},150));
      (open.parentElement||document.body).insertBefore(veil,open);
    }else if(!open&&veil)veil.remove();
    document.documentElement.classList.toggle('ts-picker-open',!!open);
  }
  const later=()=>{if(!queued)queued=requestAnimationFrame(sync);};
  function boot(){
    install();
    new MutationObserver(recs=>{
      for(const r of recs){
        const t=r.target;
        if(r.type==='attributes'?t.classList?.contains('RadCalendarPopup'):[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.classList.contains('RadCalendarPopup')||n.querySelector?.('.RadCalendarPopup')))){later();return;}
      }
    }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class']});
    later();
    // Üst blok (sekmeler, Terminal/Geri/İleri, üye işyeri/terminal kutusu) üst barın altında sabit.
    // Üye işyeri / terminal kutusu yalnız ilk ekranda (Durum Detay); Bankalar, İşlem bilgileri, malzeme ekranlarında gizli (kullanıcı isteği).
    // Ekran adı labelTabs'ın sekmeye yazdığı data-tdk-caption (currentStage); html[data-ts-page] olarak tutulur.
    (()=>{
      if(!document.getElementById('ts-page-style')){const st=document.createElement('style');st.id='ts-page-style';st.textContent='html[data-ts-page]:not([data-ts-page="durum detay"]) body :is(#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535#tdk-job-pins-v535,#tdk-ids#tdk-ids#tdk-ids#tdk-ids#tdk-ids#tdk-ids){display:none!important}';(document.head||document.documentElement).append(st);}
      let q=0;
      const read=()=>{q=0;const c=[...document.querySelectorAll('#ctl00_ContentPlaceHolder1_RadTabPos .rtsLink[data-tdk-caption]')].map(x=>x.dataset.tdkCaption).find(x=>x&&x!=='Dosyalar');const v=c?c.toLocaleLowerCase('tr'):'';if(v&&document.documentElement.dataset.tsPage!==v)document.documentElement.dataset.tsPage=v;};
      read();new MutationObserver(()=>{if(!q)q=requestAnimationFrame(read);}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-tdk-caption']});
    })();
    // İşlem bilgileri ekranı: iki sütunlu düzen, eşit 44px alanlar, alt çizgi yok, simgeler kutu hizasında;
    // Banka + Faaliyet, Yetkili + Ulaşıldı mı; açık temada alanlar beyaz (kullanıcı isteği). Sekmeler satırı eşit doldurur, yan çizgi yok.
    if(!document.getElementById('ts-genel-v2')){const st=document.createElement('style');st.id='ts-genel-v2';st.textContent='html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos{border-left:0!important;border-right:0!important}html body .content-main:has(#sap_incident_screen){padding-top:0!important}html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsLink{transition:none!important;border-width:1px!important;border-style:solid!important;border-radius:10px!important}html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsLink{background:#3b5248!important;border-color:#586159!important;color:#d5f4e3!important}html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos :is(.rtsSelected .rtsLink,.rtsLink.rtsSelected,.rtsLI:has(.rtsSelected) .rtsLink){background:#98d8b4!important;border-color:#98d8b4!important;color:#153629!important}html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos{background:#f8fbf9!important}html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL{background:transparent!important}html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsLink{background:#fff!important;border-color:#c9d8d1!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important}html[data-ts-theme=light] body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos :is(.rtsSelected .rtsLink,.rtsLink.rtsSelected,.rtsLI:has(.rtsSelected) .rtsLink){background:#2f8f6a!important;border-color:#2f8f6a!important;color:#fff!important;-webkit-text-fill-color:#fff!important}html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL{display:flex!important;gap:8px!important;width:100%!important}html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL>.rtsLI{flex:1 1 0!important;min-width:0!important;max-width:none!important;width:auto!important;margin:0!important}html body #ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos#ctl00_ContentPlaceHolder1_RadTabPos .rtsUL>.rtsLI .rtsLink{width:100%!important;box-sizing:border-box!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen{gap:10px 8px!important;row-gap:10px!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen>.controls-panel,html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen>#divissahip{border-bottom:0!important;margin:0!important;padding:0!important;box-shadow:none!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen .controls-items-panel{margin:0 0 5px!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen .controls-items-panel:last-child{margin-bottom:0!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen table.rcTable{width:100%!important;table-layout:fixed!important;border-collapse:collapse!important;border-spacing:0!important;margin:0!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen table.rcTable td{vertical-align:middle!important;padding:0!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen table.rcTable [id$="_dateInput_wrapper"]{padding:0!important;margin:0!important;width:100%!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen table.rcTable td.rcInputCell{width:auto!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen table.rcTable td:not(.rcInputCell){width:46px!important;padding-left:6px!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen table.rcTable td:not(.rcInputCell)>a{display:block!important;position:relative!important;box-sizing:border-box!important;width:40px!important;max-width:40px!important;height:44px!important;margin:0!important;border-radius:10px!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen table.rcTable td:not(.rcInputCell)>a:before{position:absolute!important;left:50%!important;top:50%!important;margin:0!important;transform:translate(-50%,-50%)!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen :is(.riTextBox,select,input[type=text]){box-sizing:border-box!important;width:100%!important;max-width:100%!important;height:44px!important;min-height:44px!important;padding:0 12px!important;border-radius:10px!important;font:600 16px/1.2 system-ui!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen [data-ts-clock] input[id$="_dateInput"]{font:600 16px/1.2 system-ui!important;padding-inline:12px!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen textarea{box-sizing:border-box!important;width:100%!important;height:64px!important;min-height:64px!important;border-radius:10px!important;font:500 15px/1.35 system-ui!important;padding:8px 12px!important;resize:none!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen>.controls-panel:has(#ddlPosSector)[data-tdk-genel-half]{order:1!important;flex:0 0 calc(50% - 4px)!important;width:calc(50% - 4px)!important;min-width:0!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen>#divissahip{align-self:flex-end!important;box-sizing:border-box!important;order:2!important;flex:0 0 calc(50% - 4px)!important;width:calc(50% - 4px)!important;min-width:0!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen>.controls-panel:has(#ddlPosSector)~*:not(#divissahip):not([data-job-pair]){order:3!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen>.controls-panel[data-job-pair]:not(#divissahip):not(:has(#ddlPosSector)){order:2!important;flex:0 0 calc(50% - 4px)!important;width:calc(50% - 4px)!important;min-width:0!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen #Div2{display:block!important;width:100%!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen>.controls-panel[data-job-pair]:not(#divissahip):not(:has(#ddlPosSector)){display:block!important;align-self:flex-end!important;margin:0!important;padding:0!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen>.controls-panel[data-job-pair]:not(#divissahip):not(:has(#ddlPosSector))>.controls-items-panel{display:block!important;height:auto!important;min-height:0!important;margin:0 0 5px!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen>.controls-panel[data-job-pair]:not(#divissahip):not(:has(#ddlPosSector))>.controls-items-panel:last-child{margin:0!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen #Div2>.controls-items-panel{display:block!important;width:100%!important;min-height:0!important;margin:0 0 5px!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen #Div2>.controls-items-panel:last-child{margin:0!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen #Label10{font-size:0!important;line-height:0!important;display:block!important}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen #Label10:after{content:"Ulaşıldı mı?";display:block;font:800 11px/13px system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:inherit}html[data-ts-theme=light] body #pwGenel#pwGenel#pwGenel #Label10:after{color:#6d776e}html body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen#sapscreenpanel_container_RMPsapscreen #lbl_PosSector{display:block!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;line-height:13px!important}html[data-ts-theme=light] body #pwGenel#pwGenel#pwGenel :is(.riTextBox,select,textarea,input[type=text]){background:#fff!important;background-image:none!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important;border:1px solid #b9d3c7!important}html[data-ts-theme=light] body #pwGenel#pwGenel#pwGenel :is(.riTextBox,select,textarea,input[type=text]):focus{border-color:#2f8f6a!important;outline:2px solid #2f8f6a33!important}html[data-ts-theme=light] body #pwGenel#pwGenel#pwGenel table.rcTable td:not(.rcInputCell)>a{background-color:#eef6f2!important;border:1px solid #c9dcd3!important}';(document.head||document.documentElement).append(st);}
    // Tek yer tutucu. Kaydırma ve düğme durumları başlığın geometrisini değiştirmez.
    const style=document.createElement('style');
    style.id='ts-pin-style';
    const scope='html:not([data-job-native])[data-ts-dock] body ';
    const tabs='#ctl00_ContentPlaceHolder1_RadTabPos'.repeat(6);
    const step='html:not([data-job-native]):is([data-ts-dock],[data-ts-theme=light]) body '+':is(#sap_incident_screen,form)'.repeat(5);
    const info='html[data-tdk-detail-v535]:not([data-job-native]) body '+'#pwDurumDetay'.repeat(6);
    const quick='#tdk-quick'.repeat(6);
    // Kısmi güncellemede başlık geçici olarak ayrılırsa da tema geçerli kalır.
    const light='html[data-ts-theme=light]:not([data-job-native]) body ';
    const bankRow='html:not([data-job-native]) body '+'#pwBankalar'.repeat(7)+' tr:is([data-tdk-bank-row],[data-bank-card])';
    const files='html:not([data-job-native]) body '+'#pwDosyalar'.repeat(7);
    const lightMaterials=light+'#pwMalzemeler'.repeat(7);
    const materials='html:not([data-job-native]) body '+'#pwMalzemeler'.repeat(7);
    const compact='html[data-tdk-genel-v543]:not([data-job-native]) body '+'#pwGenel'.repeat(8)+' #sapscreenpanel_container_RMPsapscreen';
    const general=light+'#pwGenel'.repeat(6);
    style.textContent=`
      html[data-tdk-detail-v535]:not([data-job-native]){
        --job-surface:#182831;--job-line:#354b56;--job-text:#edf6f8;--job-muted:#acc5d1;
        --job-action:#20433c;--job-accent:#aaf0d4;--job-edge:#3f7264;
      }
      html[data-tdk-detail-v535][data-ts-theme=light]{
        --job-surface:#fff;--job-line:#ccdeda;--job-text:#152f33;--job-muted:#49676a;
        --job-action:#e3f5ee;--job-accent:#096044;--job-edge:#9acdb9;
      }
      ${info} .tdk39-bnrow.tdk39-bnrow>:not(.tdk39-notice){display:none!important}
      ${info} .tdk39-bnrow.tdk39-bnrow,${info} #tdk-top,${info} #tdk-cihaz{
        background:var(--job-surface)!important;border:1px solid var(--job-line)!important;
        border-radius:13px!important;padding:11px 12px!important;box-sizing:border-box!important;
        width:100%!important;flex:0 0 100%!important;min-width:0!important;margin:4px 0!important;
        box-shadow:none!important;color:var(--job-text)!important}
      @media(max-width:768px){
        ${info} #tdk-cihaz{width:calc(100% - 8px)!important;flex-basis:calc(100% - 8px)!important}
        /* Seri no yokken IP düğmesi alta değil, modelin yanındaki boşluğa. */
        ${info} #tdk-job-summary-v535{
          border-bottom-width:1px!important;border-bottom-style:solid!important;border-radius:14px!important;
          min-width:0;max-width:100%;overflow-wrap:anywhere}
      }
      ${info} .tdk39-notice,${info} #tdk-top .ts-address-head{
        display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important}
      ${info} .tdk39-notice small,${info} #tdk-top .tdk-l{
        font:700 12px/1.3 system-ui!important;color:var(--job-muted)!important;letter-spacing:.02em!important;
        text-transform:none!important;margin:0!important;padding:0!important}
      ${info} .tdk39-notice p{
        font:700 16px/1.4 system-ui!important;font-variant-numeric:tabular-nums!important;margin:2px 0 0!important;
        color:var(--job-text)!important;-webkit-text-fill-color:currentColor!important}
      ${info} .tdk39-notice button,${info} #tdk-top .ts-copy-address,
      ${info} #tdk-top .tdk-mb a{
        display:inline-flex!important;justify-content:center!important;align-items:center!important;
        box-sizing:border-box!important;min-height:44px!important;min-width:0!important;padding:0 10px!important;
        background:var(--job-action)!important;color:var(--job-accent)!important;-webkit-text-fill-color:currentColor!important;
        border:1px solid var(--job-edge)!important;border-radius:10px!important;box-shadow:none!important;
        font:700 13px/1.2 system-ui!important;text-decoration:none!important;cursor:pointer!important}
      ${info} .tdk39-notice button,${info} #tdk-top .ts-copy-address{flex:0 0 104px!important}
      ${info} #tdk-top .tdk-ad{
        padding:6px 0 12px!important;background:none!important;border:0!important;
        font:550 15px/1.5 system-ui!important;color:var(--job-text)!important;overflow-wrap:anywhere!important}
      ${info} #tdk-top .tdk-mb{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;margin:0!important}
      ${info} #tdk-top .tdk-mb a{width:100%!important;gap:5px!important;padding:0 4px!important}
      ${info} #tdk-top .ts-tl{margin:12px 0 0!important}
      @media(max-width:768px){
        ${info} #tdk-info-more-v560{display:block!important;box-sizing:border-box!important;width:100%!important;margin:4px 0!important;padding:0!important;
          border:1px solid var(--job-line)!important;border-radius:13px!important;background:var(--job-surface)!important}
        ${info} #tdk-info-more-v560>summary{display:flex!important;align-items:center!important;justify-content:space-between!important;list-style:none!important;
          min-height:46px!important;padding:0 14px!important;cursor:pointer;color:var(--job-accent)!important;-webkit-text-fill-color:currentColor!important;font:700 15px/1.3 system-ui!important}
        ${info} #tdk-info-more-v560>summary::-webkit-details-marker{display:none}
        ${info} #tdk-info-more-v560>summary::after{content:"";width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 3px 3px 8px}
        ${info} #tdk-info-more-v560[open]>summary::after{transform:rotate(225deg);margin-block:4px 0}
        ${info} #tdk-top:empty{display:none!important}
        ${info} #tdk-phones-out{display:block!important;box-sizing:border-box!important;width:100%!important;margin:4px 0!important;padding:0!important;
          border:1px solid var(--job-line)!important;border-radius:13px!important;background:var(--job-surface)!important}
        html[data-tdk-detail-v535]:not([data-job-native]):not([data-ts-info-open]) body:has(#tdk-info-more-v560) ${'#pwDurumDetay'.repeat(6)} :is(#tdk-sla,.tdk39-bnrow,#tdk-top,#tdk-job-calls-v535){display:none!important}
      }
      html[data-ts-dock]{
        --step-bg:#142129;--step-panel:#1d2e38;--step-line:#395361;--step-ink:#eff6f8;
        --step-label:#b5ced9;--step-accent:#a4ebcf;--step-tint:#20443d;--step-edge:#568b7c;
      }
      html:not([data-job-native])[data-ts-theme=light]{
        --step-bg:#f1f6f5;--step-panel:#fff;--step-line:#c4d7d3;--step-ink:#17332e;
        --step-label:#42625f;--step-accent:#0b6249;--step-tint:#e1f4ec;--step-edge:#84bbae;
      }
      ${step} :is(#pwGenel,#pwBankalar,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza,#pwDosyalar){
        color:var(--step-ink)!important;background-color:var(--step-bg)!important;box-sizing:border-box!important}
      ${step} :is([data-job-question],#sapscreenpanel_container_RMPsapscreen,[data-tdk-bank-row],
        [data-tdk551-material-row],[data-tdk-yrd-row]){
        background:var(--step-panel)!important;border:1px solid var(--step-line)!important;border-radius:14px!important;
        color:var(--step-ink)!important;box-shadow:none!important;box-sizing:border-box!important}
      ${step} [data-job-question]{padding:13px!important;margin:8px 0!important;min-width:0!important;width:100%!important}
      ${step} [data-job-question-label]{
        color:var(--step-ink)!important;-webkit-text-fill-color:currentColor!important;
        font:650 15px/1.4 system-ui!important;letter-spacing:normal!important;text-transform:none!important;
        white-space:normal!important;height:auto!important;margin:0 0 8px!important}
      ${step} [data-job-question-label]::before{content:attr(data-job-question-label);color:var(--step-accent);margin-right:9px}
      ${step} select[data-job-answer]{
        display:block!important;background:var(--step-tint)!important;border:1px solid var(--step-edge)!important;
        color:var(--step-ink)!important;-webkit-text-fill-color:currentColor!important;box-sizing:border-box!important;
        width:100%!important;min-width:0!important;height:48px!important;margin:0!important;padding:0 12px!important;
        font:650 16px/1.3 system-ui!important;border-radius:10px!important;appearance:auto!important}
      ${step} #tdk-hdr{flex-wrap:nowrap!important;gap:6px!important;padding:10px!important;
        color:var(--step-ink)!important;background:var(--step-panel)!important;border:1px solid var(--step-line)!important;
        border-radius:12px!important;box-sizing:border-box!important}
      ${step} #tdk-hdr span:not(:first-child){background:var(--step-bg)!important;color:var(--step-label)!important;border:1px solid var(--step-line)!important}
      ${step} :is(#pwGenel,#pwBankalar,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza,#pwDosyalar)
        :is(select:not([multiple]),input[type=text],input[type=number],input[type=time],textarea):not(.rcbInput,.tdk-native-status,[data-tk-original],[data-job-answer],[aria-invalid=true],.riError){
        background-color:var(--step-bg)!important;color:var(--step-ink)!important;-webkit-text-fill-color:currentColor!important;
        border:1px solid var(--step-line)!important;box-sizing:border-box!important;border-radius:10px!important;
        min-height:44px!important;max-width:100%!important;font:600 16px/1.3 system-ui!important}
      ${step} :is(#pwGenel,#pwBankalar,#pwMalzemeler,#pwYrdMalzemeler,#pwEksikAriza,#pwDosyalar,[data-job-question])
        :is(input,textarea,select,button,a):focus-visible{outline:2px solid var(--step-edge)!important;outline-offset:2px!important}
      ${step} :is([data-tdk-bank-cell],[data-tdk551-material-label],[data-tdk-yrd-cell])::before,
      ${step} #pwGenel .controls-panel>label:not(#Label10){
        font:650 12px/1.35 system-ui!important;letter-spacing:.01em!important;color:var(--step-label)!important}
      ${step} :is([data-tdk-bank-cell],[data-tdk551-material-cell],[data-tdk-yrd-cell]){
        color:var(--step-ink)!important;overflow-wrap:anywhere!important;min-width:0!important}
      ${step} #pwGenel #tdk-saatgir,${step} #pwBankalar #btn_banka_ekle,${step} #pwDosyalar #tdk-file-button{
        border:1px solid var(--step-edge)!important;background:var(--step-tint)!important;color:var(--step-accent)!important;
        min-height:44px!important;border-radius:10px!important;font:700 14px/1.25 system-ui!important}
      ${step} :is(#pwGenel,#pwMalzemeler,#pwYrdMalzemeler,#pwBankalar) :is(input,select,textarea,button){
        scroll-margin-top:calc(var(--ts-dock-h,184px) + 12px);scroll-margin-bottom:72px}
      ${bankRow}{
        display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,.9fr) minmax(0,1.35fr) minmax(0,1.15fr) auto!important;
        align-items:end!important;gap:4px!important;padding:6px 3px!important;box-sizing:border-box!important}
      ${bankRow}>td:is([data-tdk-bank-cell],[data-bank-role]){
        display:flex!important;flex-direction:column!important;grid-row:1!important;grid-column:auto!important;
        min-width:0!important;padding:0!important;overflow-wrap:anywhere!important;font-size:13px!important}
      ${bankRow}>td:is([data-tdk-bank-cell="Banka"],[data-bank-role=bank]){grid-column:1!important}
      ${bankRow}>td:is([data-tdk-bank-cell="Banka tipi"],[data-bank-role=type]){grid-column:2!important}
      ${bankRow}>td:is([data-tdk-bank-cell="Üye işyeri no"],[data-bank-role=isyeri]){grid-column:3!important}
      ${bankRow}>td:is([data-tdk-bank-cell="Terminal no"],[data-bank-role=terminal]){grid-column:4!important}
      ${bankRow}>td[data-bank-role=bank]::after{content:none!important}
      ${bankRow}>td[data-tdk-bank-cell=Sil]{grid-column:5!important;grid-row:1!important}
      ${bankRow}>td[data-tdk-bank-cell=Sil] :is(button,a,input:not([type=hidden])){min-width:36px!important;padding-inline:3px!important}
      ${bankRow}>td::before{font:650 11px/1.2 system-ui!important;white-space:normal!important}
      ${bankRow} :is(select,input[type=text],.RadComboBox,.RadInput){width:100%!important;min-width:0!important;box-sizing:border-box!important;padding-inline:2px!important}
      ${files} :is(#tdk-file-button,#tdk-ftype,.tk-send){margin:0!important}
      ${files} :is(#tk-slips + .controls-panel,.controls-panel:has(.RadAsyncUpload,.tk-send)){
        padding:0!important;margin:6px 0!important;border:0!important;background:transparent!important}
      ${files} :is(.RadAsyncUpload,.ruInputs,.ruInputs li,.ruFileWrap,.controls-items-panel:has(#tdk-ftype,.RadAsyncUpload,.tk-send)){
        margin:0!important;padding:0!important;border:0!important;min-height:0!important;gap:4px!important}
      ${files} .RadAsyncUpload .ruFileWrap:has(input[type=file]){height:44px!important;min-height:44px!important}
      ${files} .ruFileWrap :is(.ruButton,input[type=button],input[type=file]){
        margin:0!important;box-sizing:border-box!important;height:44px!important;min-height:44px!important;
        border:0!important;padding:0!important;font:700 15px system-ui!important}
      ${files} .ruFileWrap .ruButton::before{content:none!important}
      ${materials} :is(#div_verilen_malzeme,#div_alinan_malzeme){min-height:34px!important;margin:8px 0 4px!important;padding:6px 9px!important}
      ${materials} [data-ts-order-device]{
        background:#1f2c2a!important;color:#eef6f2!important;border-color:#3c5a52!important;border-left-color:#97dfc1!important;
        box-sizing:border-box;overflow-wrap:anywhere;-webkit-text-fill-color:currentColor!important}
      ${lightMaterials} [data-ts-order-device]{
        background:#f1f8ff!important;color:#102e43!important;border-color:#a7c7df!important;border-left-color:#3075a4!important}
      ${materials} [data-ts-order-device] :is(small,b,span){
        color:inherit!important;-webkit-text-fill-color:currentColor!important;opacity:1!important}
      ${lightMaterials} :is(#div_alinan_malzeme,#div_verilen_malzeme){
        font:800 15px/1.3 system-ui!important;-webkit-text-fill-color:currentColor!important;min-height:42px!important;margin:16px 0 8px!important;
        padding:9px 12px!important;border-radius:10px!important;box-sizing:border-box!important;
        background:#d8f4e8!important;color:#104c39!important;border-left:5px solid #187453!important}
      ${lightMaterials} #div_alinan_malzeme{
        background:#ffebd9!important;color:#733307!important;border-left-color:#b95614!important}
      ${lightMaterials} :is(#div_verilen_malzeme,#div_alinan_malzeme) *{
        color:inherit!important;-webkit-text-fill-color:currentColor!important}
      ${materials} tr[data-tdk551-material-row]{padding:6px!important;margin-bottom:5px!important;gap:5px!important}
      ${materials} tr[data-tdk551-material-row] :is(input[type=text],select){height:40px!important;min-height:40px!important}
      html:not([data-job-native]) body [data-ts-current-alert]:is(.sweet-alert,.swal2-popup,.tdk-uyari,.modal-content,.ui-dialog,.jconfirm-box,.swal-modal):not([aria-hidden=true]):not([hidden]){
        visibility:visible!important;opacity:1!important;pointer-events:auto!important;
        max-height:85dvh!important;overflow:auto!important;animation:none!important;transition:none!important;
      }
      ${scope}${quick} #tdk-ileri[aria-busy=true]{cursor:progress!important;box-shadow:inset 0 -3px #acebd3!important}
      ${light}${tabs},${light}${tabs} :is(.rtsLevel,.rtsLevel1,.rtsUL,.rtsLI){
        filter:none!important;background:var(--ts-dock-bg,#c8e1d7)!important;border-color:transparent!important;box-shadow:none!important}
      ${light}${quick}{
        background:var(--ts-dock-bg,#e3f1ec)!important}
      ${light}:is(#sap_incident_screen,#pwGenel,#pwMalzemeler,#pwDosyalar,#pwBankalar,#pwYrdMalzemeler){
        background:#f1f6f5!important;color:#17332e!important}
      ${general} :is(.controls-panel,.RadPicker,.RadInput,.rcTable,.rcInputCell,.riTextBox,input[id*=dateInput]){
        background:#fff!important;color:#143628!important;-webkit-text-fill-color:currentColor!important;
        border-color:#9fcdb6!important}
      html:not([data-job-native]) body #pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen>#tdk-saatgir{
        flex:0 0 100%!important;width:100%!important;max-width:none!important;box-sizing:border-box!important}
      html:not([data-job-native]) body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen>
        .controls-panel:has([id*=date_islemtarihi]):has(+ #tdk-saatgir){
        flex:0 0 calc(50% - 4px)!important;width:calc(50% - 4px)!important;min-width:0!important;box-sizing:border-box!important}
      html:not([data-job-native]) body #pwGenel#pwGenel#pwGenel #sapscreenpanel_container_RMPsapscreen>
        .controls-panel:has([id*=date_islemtarihi]) + #tdk-saatgir{
        flex:1 1 0!important;width:auto!important;min-width:0!important;align-self:flex-end!important;
        margin:0!important;padding:4px!important;white-space:normal!important}
      html[data-tdk-appointment] body #pwGenel #tdk-saatgir{order:3!important}
      html body #pwGenel#pwGenel#pwGenel#pwGenel#pwGenel#pwGenel input[id*=date_islemtarihi]{
        min-width:0!important;width:100%!important;box-sizing:border-box!important;padding-inline:2px!important;font-size:14px!important}
      ${compact}>[data-job-bank-pair]{order:1!important;flex:0 0 calc(50% - 4px)!important;width:calc(50% - 4px)!important;min-width:0!important}
      ${compact}{padding:4px 8px!important;gap:4px 8px!important}
      ${compact}>.controls-panel{padding:0!important;margin:0!important;box-sizing:border-box!important}
      ${compact}>.controls-panel>:first-child:not(:only-child):not(input,select,textarea){
        height:auto!important;min-height:18px!important;margin:0!important;padding:0!important;overflow:visible!important;font:650 12px/1.25 system-ui!important}
      ${compact} :is(input[type=text]:not(.rdfd_),select,.RadPicker,.riSingle,#tdk-saatgir){
        height:40px!important;min-height:40px!important;box-sizing:border-box!important}
      ${compact}>#divissahip[data-job-pair]>.controls-panel{
        display:block!important;flex:0 0 100%!important;width:100%!important;height:auto!important;min-width:0!important}
      ${compact}>[data-job-pair].controls-panel,${compact}>#divissahip[data-job-pair]>.controls-panel{
        align-self:flex-start!important;margin:0!important;padding:0!important;box-sizing:border-box!important}
      ${compact} [data-job-pair] .controls-items-panel{
        display:block!important;float:none!important;width:100%!important;height:auto!important;
        min-height:0!important;padding:0!important;margin:0!important;box-sizing:border-box!important}
      ${compact} [data-job-pair] .controls-items-panel:first-child:not(:only-child){
        min-height:18px!important;margin:0 0 5px!important;font:650 12px/1.25 system-ui!important}
      ${compact} #input_teknisyennotu{height:56px!important;min-height:56px!important;box-sizing:border-box!important}
      html[data-tdk-genel-v543]:has(#pwGenel [data-job-bank-pair]):not([data-job-native]) body ${quick}{
        padding:4px 10px!important}
      html[data-tdk-genel-v543]:has(#pwGenel [data-job-bank-pair]):not([data-job-native]) body ${quick} :is(#tdk-term,#tdk-geri,#tdk-ileri){
        height:42px!important;min-height:42px!important}
      html[data-ts-dock]{--ts-dock-bg:#0f2622;--ts-dock-line:#2f5c52}
      /* Koyu tema: üst çubuk bir ton açık, altındaki sabit sekme alanı bir ton koyu; ikisi belirgin ayrılır. */
      html:not([data-ts-theme=light]):not([data-job-native]) body ${'#tdk-topnav'.repeat(7)}{background:#24574a!important;border-bottom-color:transparent!important}
      html[data-ts-dock][data-ts-theme=light]{--ts-dock-bg:#c8e1d7;--ts-dock-line:#86b5a7}
      /* Açık tema: üst çubuk orta petrol yeşili, altındaki sabit sekme alanından belirgin ayrılır. */
      html[data-ts-theme=light]:not([data-job-native]) body ${'#tdk-topnav'.repeat(7)}{background:#2f6656!important;border-bottom-color:transparent!important}
      ${scope}${tabs} :is(.rtsLevel,.rtsLevel1,.rtsUL,.rtsLI){
        background:var(--ts-dock-bg)!important;border-color:transparent!important;box-shadow:none!important;filter:none!important}
      ${scope}${tabs} .rtsLevel .rtsUL{padding-block:0!important;margin-block:0!important}
      ${scope}${'#tdk-topnav'.repeat(6)}{
        background:var(--ts-dock-bg)!important;border-bottom-color:transparent!important;box-shadow:none!important;
        position:fixed!important;top:0!important;left:0!important;right:0!important;margin:0!important;
        width:100%!important;max-width:none!important;box-sizing:border-box!important;transition:none!important;
      }
      ${scope}:is(${tabs},${quick}){
        position:fixed!important;left:0!important;right:0!important;width:100%!important;max-width:none!important;
        box-sizing:border-box!important;margin:0!important;border:0!important;border-radius:0!important;
        background:var(--ts-dock-bg)!important;box-shadow:none!important;transform:none!important;
        transition:none!important;animation:none!important;overflow-anchor:none;
      }
      ${scope}${tabs}{top:var(--ts-nav-h)!important;z-index:97!important;padding:0 12px!important}
      @media(max-width:768px){
        html[data-ts-theme=light][data-ts-dock]:not([data-job-native]) body ${tabs}{
          padding-top:${/\/popupisemridetaypos\.aspx$/i.test(location.pathname)?3:0}px!important}
      }
      ${scope}${quick}{top:var(--ts-actions-y)!important;z-index:96!important;padding:5px 12px 8px!important;gap:0!important;box-shadow:inset 0 -1px var(--ts-dock-line)!important}
      ${scope}${quick}>div:has(>#tdk-term){display:grid!important;grid-template-columns:1.25fr 1fr 1fr!important;gap:clamp(5px,2vw,10px)!important}
      ${scope}${quick} :is(#tdk-term,#tdk-geri,#tdk-ileri){
        height:48px!important;min-height:48px!important;width:100%!important;box-sizing:border-box!important;
        padding:0 4px!important;transition:none!important;transform:none!important;animation:none!important}
      #ts-dock-space{display:none!important}
      ${scope}#ts-dock-space{display:block!important;height:var(--ts-dock-h)!important;flex:none!important;
        padding:0!important;margin:0!important;border:0!important;pointer-events:none;overflow-anchor:none}
    `;
    (document.head||document.documentElement).append(style);
    const root=document.documentElement;
    const space=document.createElement('div');
    space.id='ts-dock-space';space.setAttribute('aria-hidden','true');
    let watched=[];
    const resize=new ResizeObserver(measure);
    function measure(){
      const [nav,tab,bar]=watched;
      const active=!!(nav?.isConnected&&tab?.isConnected&&bar?.isConnected&&
        !root.hasAttribute('data-job-native')&&nav.getClientRects().length&&tab.getClientRects().length&&bar.getClientRects().length);
      root.toggleAttribute('data-ts-dock',active);
      if(!active)return;
      const px=(name,value)=>{
        const v=Math.ceil(value)+'px';
        if(root.style.getPropertyValue(name)!==v)root.style.setProperty(name,v);
      };
      const [h,t,b]=watched.map(el=>el.getBoundingClientRect().height);
      px('--ts-nav-h',h);px('--ts-actions-y',h+t);px('--ts-dock-h',h+t+b);
    }
    function bindDock(){
      const nodes=['tdk-topnav','ctl00_ContentPlaceHolder1_RadTabPos','tdk-quick'].map(id=>document.getElementById(id));
      const tab=nodes[1];
      if(nodes.every((el,i)=>el===watched[i])&&(!tab||space.nextElementSibling===tab))return;
      resize.disconnect();watched=nodes;
      if(tab)tab.before(space);else space.remove();
      nodes.forEach(el=>{if(el)resize.observe(el);});
      measure();
    }
    new MutationObserver(bindDock).observe(document.body,{subtree:true,childList:true});
    new MutationObserver(measure).observe(root,{attributes:true,attributeFilter:['data-job-native']});
    bindDock();

  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
// Üye işyeri / terminal no: dokununca kopyala ve görünür onay ver (tüm pin kutuları, yeniden çizilse de).
(function tdkPinCopy(){
  if(window.__tdkPinCopy)return;window.__tdkPinCopy=1;
  var SEL='#tdk-ids>button,#tdk-job-pins-v535>button';
  function copy(t){
    var ok=false,a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');
    a.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
    document.body.appendChild(a);a.focus({preventScroll:true});a.select();a.setSelectionRange(0,t.length);
    try{ok=document.execCommand('copy');}catch(x){}
    a.remove();
    try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).catch(function(){});}catch(x){}
    return ok||!!(navigator.clipboard&&navigator.clipboard.writeText);
  }
  document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest&&e.target.closest(SEL);if(!b)return;
    var n=b.querySelector('strong'),t=String(n?n.textContent:'').replace(/\s+/g,'').trim();if(!t)return;
    e.preventDefault();e.stopPropagation();
    var ok=copy(t);
    b.setAttribute('data-tdk-copied',ok?'ok':'no');clearTimeout(b.__cpT);
    b.__cpT=setTimeout(function(){b.removeAttribute('data-tdk-copied');},1600);
  },true);
  var st=document.createElement('style');
  st.textContent=':is(#tdk-ids,#tdk-job-pins-v535)>button{position:relative!important;-webkit-user-select:none;user-select:none}'+
    ':is(#tdk-ids,#tdk-job-pins-v535)>button[data-tdk-copied]::after{content:"Kopyalandı ✓";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:inherit;background:#16a34a;color:#fff;-webkit-text-fill-color:#fff;font:800 14px system-ui;pointer-events:none}'+
    ':is(#tdk-ids,#tdk-job-pins-v535)>button[data-tdk-copied=no]::after{content:"Kopyalanamadı";background:#b3261e}';
  (document.head||document.documentElement).appendChild(st);
})();
})();

/* Barkod okuyucu. Site seriyi yalnız F8 geldiği anda okur; Firefox'ta F8 numaradan önce gelebildiği için boş kutu gönderiliyor,
   sayfa yenileniyor ve numara kayboluyordu. F8, numara kutuya yerleşince siteye bir kez iletilir; numara hiç gelmezse istek gitmez.
   Elle yazmada bir şey değişmez. TEKNOSER kapalıyken sitenin kendi davranışı kalır. */
(function(){
  if(window.tsOkut)return;
  const NAMES=['DisplayKeyCodeVerilen','DisplayKeyCodeAlinan','DisplayKeyCodeEGABarkod','DisplayKeyCodeSubeGerialimAlinan','DisplayKeyCode_SAPStockReportList','DisplayKeyCode_StockDeponaCek','DisplayKeyCodeEquipmentSearch'];
  const on=()=>{try{let s=sessionStorage.getItem('tdk_tab_mode_557');const o=window.opener;if(s==null&&o&&!o.closed&&o.location.origin===location.origin)s=o.sessionStorage.getItem('tdk_tab_mode_557');return s!=='off'}catch(e){return true}};
  const sending=()=>{try{return !!window.Sys.WebForms.PageRequestManager.getInstance().get_isInAsyncPostBack()}catch(e){return false}};
  const live=el=>el.isConnected?el:el.id?document.getElementById(el.id):null;
  const typed=new WeakMap(),fields=new WeakSet();
  let job=null,left=null;
  function say(text){
    document.getElementById('ts-okut')?.remove();
    const d=document.createElement('div');d.id='ts-okut';d.setAttribute('role','status');d.textContent=text;
    d.style.cssText='position:fixed;left:12px;right:12px;bottom:84px;z-index:2147483600;padding:13px 16px;border-radius:14px;background:#1d2b26;border:1px solid #f2b84b;color:#fff;font:700 15px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 6px 20px #0006;pointer-events:none';
    (document.body||document.documentElement).append(d);setTimeout(()=>d.remove(),4000);
  }
  function hold(own,el,type,rest){
    if(job&&job.el===el)return;
    const j=job={el,since:0};
    const step=()=>{
      if(job!==j)return;
      const now=Date.now(),field=live(el);
      // Önceki istek sürerken yenisi gönderilirse site ilkini yarıda keser; bitmesi beklenir.
      if(sending()){if(now-(j.busy||=now)<15000)return void setTimeout(step,60);job=null;return say('Sayfa yanıt vermedi, tekrar okut.')}
      j.since||=now;
      // Kutu bu arada yenilendiyse okunan numara yeni kutuya taşınır.
      if(field&&field!==el&&!field.value&&el.value)field.value=el.value;
      const last=Math.max(typed.get(el)||0,field&&typed.get(field)||0),fresh=last>j.since-3000,wait=now-j.since;
      if(field&&field.value.trim()&&(fresh?now-last>=80:wait>=700)){
        job=null;try{window.__tsSeriBicim?.(field)}catch(e){}
        own.call(window,{type,which:119,keyCode:119,key:'F8',code:'F8',target:field,preventDefault(){},stopPropagation(){}},field,...rest);
        return;
      }
      if(!field||wait>2500){job=null;return say('Okunan numara kutuya gelmedi, tekrar okut.')}
      setTimeout(step,40);
    };
    step();
  }
  // "Seriyi depona çek"te site SIM'i yalnız "Sim Kart" tiki işaretliyken arar (kullanıcı, 2027-01-02). Tik aramadan hemen önce numaraya göre konur.
  // SAP'ta SIM numarası tam 12 rakamdır, cihazda böylesi yoktur; 89 ile başlayan uzun numara SIM'in kendi numarasıdır. Tanınmayan numarada ve
  // kullanıcı o numarada tike kendisi dokunduysa karışılmaz. Yalnız arama seçeneğidir, listelemez ve çekmez.
  const DEPONA='DisplayKeyCode_StockDeponaCek',depona=el=>['onkeydown','onkeyup','onkeypress'].some(a=>el?.getAttribute?.(a)?.includes(DEPONA));
  const simKutu=form=>[...form?.querySelectorAll('input[type=checkbox]')||[]].find(c=>/^\s*s[iıİ]m\s*kart\s*$/i.test(c.labels?.[0]?.textContent||c.nextSibling?.textContent||''));
  const simNo=k=>String(k?.value||'').replace(/\^/g,'').trim();
  let tikNo='';
  function simTik(k){
    const c=simKutu(k?.form),no=simNo(k);if(!c||c.disabled||!no||tikNo===no)return;
    if(/^\d{12}$|^89\d{16,18}$/.test(no))c.checked=true;
    else if(/[a-z]/i.test(no)||/^\d{3}([*-]?)\d{3}\1\d{3}$|^(?:\d{10}|\d{16}|\d{24})$/.test(no))c.checked=false;
  }
  document.addEventListener('change',e=>{if(on()&&depona(e.target))simTik(e.target)},true);
  document.addEventListener('click',e=>{const c=e.target;if(e.isTrusted&&c?.type==='checkbox'&&c===simKutu(c.form))tikNo=simNo([...c.form.querySelectorAll('input')].find(depona))},true);
  function wrap(){
    for(const name of NAMES){
      let own=window[name];if(typeof own!=='function'||own.tsOkut)continue;
      if(name===DEPONA){const site=own;own=function(evt,el){if(on()&&[13,94,119].includes(evt?.which||evt?.keyCode))simTik(el);return site.apply(this,arguments)}}
      const f=function(evt,el,...rest){
        const e=evt||window.event||{};if(el&&typeof el==='object')fields.add(el);
        const f8=e.type!=='keypress'&&(e.key==='F8'||e.code==='F8'||(e.which||e.keyCode)===119);
        if(!f8||typeof el?.value!=='string'||!on())return own.apply(this,arguments);
        e.preventDefault?.();hold(own,el,e.type||'keydown',rest);
      };
      f.tsOkut=true;window[name]=f;
    }
  }
  const scan=el=>!!el&&(fields.has(el)||['onkeydown','onkeyup','onkeypress'].some(a=>/DisplayKeyCode/.test(el.getAttribute?.(a)||'')));
  document.addEventListener('input',e=>{if(e.target&&typeof e.target==='object')typed.set(e.target,Date.now())},true);
  document.addEventListener('focusin',wrap,true);
  // Okuyucunun kamerası açılınca Firefox arkaya düşer. Dönüşte imleç kaybolduysa seri kutusuna geri konur.
  document.addEventListener('visibilitychange',()=>{
    const a=document.activeElement;
    if(document.hidden){left=scan(a)?a:null;return}
    const f=left&&live(left);left=null;
    if(f&&on()&&(!a||a===document.body))f.focus({preventScroll:true});
  });
  // Kamerayla okunan numara (01 tsKamera): klavyedeki okuyucu gibi kutunun kendi F8 yolundan bir kez verilir.
  // "Seriyi depona çek"te de verilir: sitede F8 orada yalnız aramayı (#btnSearchBarcode) başlatır ve cihaz başka yoldan listelenmez (kullanıcı, 2027-01-02).
  // Cihazı seçmek ve "Stok Depona Çek"e basmak kullanıcınındır. F8 tanımayan kutuya yalnız yazılır.
  const f8=el=>['onkeydown','onkeyup','onkeypress'].find(a=>/DisplayKeyCode/.test(el.getAttribute?.(a)||''));
  function ver(el){
    const olay=f8(el);if(!on()||!el.value||!olay)return false;
    wrap();typed.set(el,Date.now());fields.add(el);
    el[olay]?.call(el,{type:'keydown',which:119,keyCode:119,key:'F8',code:'F8',target:el,preventDefault(){},stopPropagation(){}});return true;
  }
  // Stoktan seçilen SIM okutulmuş gibi girilir (kullanıcı isteği, 2026-12-27: "barkod okutur gibi girmen lazım listeden seçince").
  // Önce kutunun F8 yolu; siteye hiç istek gitmediyse kullanıcının elle bastığı kaleme bir kez basılır. İstek gittiyse sonucu ne olursa olsun yinelenmez.
  function gir(el){
    if(!on()||!el?.value)return;
    const sade=t=>String(t||'').replace(/\W/g,''),no=sade(el.value),f8=ver(el),t0=Date.now();
    let gitti=false,t1=0;const iz=()=>{gitti=true};window.addEventListener('beforeunload',iz);
    const kalem=()=>{
      const k=live(el),tr=k?.closest?.('tr'),b=tr?.querySelector('[data-tdk-serial-slot=edit] :is(input[type=image],input[type=button],input[type=submit],button,a)');
      if(!k||sade(k.value)!==no||tr?.hasAttribute('data-ts-ok'))return;
      if(!b||b.disabled)return say('SIM girilemedi, satırın kalemine bas.');
      b.click();
    };
    const step=()=>{
      const simdi=Date.now(),yolda=sending()||window.jQuery?.active>0;
      if(!gitti){
        if(job||!f8&&yolda&&simdi-t0<15000)return void setTimeout(step,40);
        t1||=simdi;
        if(f8&&!yolda&&simdi-t1<1500)return void setTimeout(step,40);
        if(!yolda)kalem();
      }
      window.removeEventListener('beforeunload',iz);
    };
    step();
  }
  // Seri girilen her kutuda barkod düğmesi (kullanıcı isteği, 2026-12-27: "cihaz okutulan her yerde olmalı").
  const KUTU='input[onkeydown*="DisplayKeyCode"],input[onkeyup*="DisplayKeyCode"],input[onkeypress*="DisplayKeyCode"],#pwMalzemeler tr[data-tdk551-material-row] td:is([data-tdk-serial-slot=field],[data-tdk551-material-label*="Seri" i]) input[type=text]';
  // Satırın adı işaretlenmeden önce de tanınır. Adın önünde sitenin gizli bir hücresi olabilir; seçim kutulu hücreler sayılmaz, seçeneklerinde SIM adı geçer.
  const simMi=k=>[...k.closest('tr')?.cells||[]].some(c=>/^\s*s[iıİ]m/i.test(c.textContent)&&!c.querySelector('input,select'));
  // Sitede adı seri numarası ya da barkod olan öteki kutular (sayım, seri sorgu filtreleri…): yalnız yazılır. Kutunun adı yoksa önündeki yazıya bakılır.
  const ADI={test:t=>/ser[iı](?:al)?\s*(?:no|num)|barkod|barcode|[iı]me[iı]/.test(String(t||'').toLocaleLowerCase('tr'))},onYazi=k=>{
    let e=k;for(let n=0;n<4&&e&&e.tagName!=='FORM';n++){for(let y=e.previousSibling;y;y=y.previousSibling){if(y.nodeType===1&&/^(?:SCRIPT|STYLE|INPUT)$/.test(y.tagName))continue;const t=y.textContent.trim();if(t)return t.length<40?t:'';}e=e.parentElement;}
    return '';
  };
  const bakilan=new WeakSet();
  function genel(){
    if(/isemridetaypos/i.test(location.pathname))return;
    for(const k of document.querySelectorAll('form :is(input[type=text],input:not([type]),textarea)')){
      if(k.__tsBk){k.__tsBk.__yer();continue}
      if(bakilan.has(k)||k.disabled||k.readOnly||k.offsetWidth<=70||k.closest('.RadGrid,[data-tk-grid],.RadComboBox,.RadPicker,.modal')||k.parentElement.querySelector('.ts-bk-dis'))continue;
      bakilan.add(k);
      if(ADI.test([k.id,k.name,k.placeholder,k.getAttribute('aria-label'),k.labels?.[0]?.textContent].join(' ').replace(/_/g,' '))||ADI.test(onYazi(k)))window.tsKamera.kutu(k,{hep:true,verildi:ver});
    }
  }
  function dugme(){
    if(!on()||!window.tsKamera?.kutu)return;
    genel();
    for(const k of document.querySelectorAll(KUTU)){
      const sim=simMi(k);
      if(k.__tsBk?.isConnected){
        // Satır sonradan SIM çıktıysa düğmeler yeniden kurulur, yoksa "Stoktan SIM seç" hiç gelmezdi.
        if(!sim||k.__tsSim){k.__tsBk.__yer();continue}
        k.parentElement.querySelectorAll('.ts-bk-dis').forEach(b=>b.remove());
      }
      if(k.disabled||k.readOnly||k.parentElement?.querySelector('.ts-bk'))continue;
      k.__tsSim=sim;
      // Kurulan SIM kutusunda elindeki SIM'lerden de seçilir (01 tsSimSec), seçilen okutulmuş gibi girilir.
      const stok=sim&&window.tsSimSec&&!/_Alinan/i.test(k.id+k.name)&&!k.closest('[id$="_Alinan" i]')?{ad:'Stoktan SIM seç',sec:window.tsSimSec,verildi:gir}:null;
      window.tsKamera.kutu(k,{ad:sim?'SIM kartı okut':'Seri numarasını okut',verildi:ver,stok});
    }
  }
  let istek=null;
  const kur=()=>{
    wrap();dugme();
    try{const m=window.Sys?.WebForms?.PageRequestManager?.getInstance?.();if(m&&m!==istek&&m.add_endRequest){istek=m;m.add_endRequest(()=>setTimeout(dugme,60))}}catch(e){}
  };
  wrap();document.addEventListener('DOMContentLoaded',kur);window.addEventListener('load',kur);document.addEventListener('focusin',dugme);
  if(document.readyState&&document.readyState!=='loading')kur();
  window.tsOkut={busy:()=>!!job,ver,gir,dugme};
})();
