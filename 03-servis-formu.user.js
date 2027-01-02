// ==UserScript==
// @name         TeknoKokpit - Servis Formu
// @namespace    teknodesk-aktar
// @version      6.0.22
// @updateURL    https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/03-servis-formu.user.js
// @downloadURL  https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/03-servis-formu.user.js
// @description  Servis formu, dosya yükleme, fiş önizlemesi ve yazdırma.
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
if (window.top !== window) return;
if (!serviceFormPath(location.pathname) || !preferredModeOn()) return;
// Site yükleme cevabını iki yoldan verir: hata hep sayfa içi pencereyle (sweetalert_error); başarı, tarayıcıyı Chrome ya da Firefox
// diye tanımazsa düz alert ile (sweetalert_success). Düz uyarı da okunur, kendisi yine çıkar. Yoksa ilk yükleme görülmüyordu (2027-01-02).
var duzUyari=[],duzOku=null;
(function(){
  var asil=window.alert;if(typeof asil!=='function')return;
  window.alert=function(m){duzUyari.push(String(m==null?'':m));try{if(duzOku)duzOku();}catch(e){}return asil.apply(this,arguments);};
})();
// Yazdırma: ilk açılışta bir kez kendiliğinden; sayfa yenilenince (site yazdırmayı yeniden gönderse de) yazdırmaz.
// Kullanıcı Yazdır'a bastıysa (20 sn içinde) yazdırma serbest.
(function tsPrintOnce(){
  if(!/\/popupPrintServiceForm\.aspx$/i.test(location.pathname))return;
  var no=(new URLSearchParams(location.search).get('bildirimno')||'').replace(/^0+/,'');
  var K='tdk-sf-printed:'+no,U='tdk-sf-userprint',A='tdk-sf-autoprint';
  var nav=null;try{nav=performance.getEntriesByType('navigation')[0];}catch(e){}
  var type=nav?nav.type:'navigate';
  var get=function(k){try{return +(sessionStorage.getItem(k)||0);}catch(e){return 0;}};
  var put=function(k){try{sessionStorage.setItem(k,String(Date.now()));}catch(e){}};
  var userRecent=function(){return Date.now()-get(U)<20000;};
  var autoRecent=function(){return Date.now()-get(A)<20000;};
  // Yenilemede yalnız elle basılan Yazdır geçerli; geri gönderimde (navigate) otomatik basış da geçerli.
  var allowed=(type==='reload'||type==='back_forward')?userRecent:function(){return userRecent()||autoRecent();};
  var done=Date.now()-get(K)<2*3600000;
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#btnformprint'))put(e.isTrusted?U:A);},true);
  if((type==='reload'||type==='back_forward'||done)&&!allowed()){
    var nativePrint=window.print;
    window.print=function(){if(userRecent())return nativePrint.apply(this,arguments);};
    document.documentElement.dataset.tdkPrintRequested='1';
    return;
  }
  if(type!=='navigate'||done)return;
  var deadline=Date.now()+15000;
  var ready=function(){
    var b=document.querySelector('#divServisForm input#btnformprint,#divServisForm #btnformprint');
    if(!b||b.disabled||!b.getClientRects().length||document.readyState!=='complete')return null;
    var g=[].slice.call(document.querySelectorAll('#divServisForm #printerGenerator :is(img,canvas)'));
    if(!g.some(function(el){return el.tagName==='CANVAS'?el.width>0:(el.complete&&el.naturalWidth>0);}))return null;
    return b;
  };
  (function wait(){
    if(Date.now()>deadline)return;
    var b=ready();if(!b){setTimeout(wait,200);return;}
    put(K);
    if(document.documentElement.dataset.tdkPrintRequested)return; // 02 zaten bastı
    document.documentElement.dataset.tdkPrintRequested='1';
    setTimeout(function(){b.click();},300);
  })();
})();
const serviceListUrl='/TEKNODESK/SAPCONTENT/Forms/SapIsEmriDownloadAndList.aspx?operationtype=POS';
function returnFromServiceForm(){
  let parent;
  try{parent=window.opener;
    // Yeni sekmede açıldıysa (açan TeknoDesk sayfası duruyorsa) sekme kapanır, açan sekmeye dönülür.
    if(parent && !parent.closed && parent.location.origin===location.origin){
      parent.focus();window.close();if(window.closed)return;
    }
  }catch{}
  try{if(window.opener||history.length<=1){window.close();if(window.closed)return;}}catch{}
  location.assign(serviceListUrl);
}
// Bir detay penceresi formu açtıysa, yalnız o belge hâlâ açıkken kapanışı izle.
try{
  const parent=window.opener;
  if(parent && parent.location.origin===location.origin &&
     /\/(?:popup)?isemridetaypos\.aspx$/i.test(parent.location.pathname)){
    const owner=parent.document, child=window;
    const timer=parent.setInterval(()=>{
      if(parent.document!==owner){parent.clearInterval(timer);return;}
      if(child.closed){parent.clearInterval(timer);parent.location.assign(serviceListUrl);}
    },400);
  }
}catch{}
function stylePortalNotices(){
  var style=document.createElement('style');
  style.textContent=`
  html body :is(.sweet-alert,.swal2-popup,.modal.show .modal-content,dialog[open]:has(button):not([id^="tdk-"]),[role="alertdialog"]:not([id^="tdk-"])){
    box-sizing:border-box;background:#f3f8f5!important;color:#20362e!important;
    border:1px solid #a8c7ba!important;border-radius:16px!important;box-shadow:0 14px 40px #10291f50!important;
  }
  html body :is(.sweet-alert,.swal2-popup,.modal.show .modal-content,[role="alertdialog"]) :is(h2,p,.swal2-html-container){color:#20362e!important}
  html body :is(.sweet-alert,.swal2-popup,.modal.show .modal-content,[role="alertdialog"]) button:not(.swal2-close){
    min-height:46px!important;min-width:82px!important;border-radius:9px!important;font-weight:700!important;
  }`;
  (document.head||document.documentElement).appendChild(style);
}
stylePortalNotices();
function serviceFormPath(path) {
  return /\/popup(?:Print|POS)ServiceForm\.aspx$/i.test(path);
}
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
function setupServiceForm() {
  var doc=document, success='Servis Formu Başarılı Şekilde Yüklenmiştir.';
  var formQuery=new URLSearchParams(location.search),urlNumber=formQuery.get('bildirimno')||formQuery.get('BildirimNo')||'';
  function serviceKeys(number=serviceNumber(doc)){
    var n=(number||urlNumber).replace(/^0+/,'');
    if(!/^\d+$/.test(n)||urlNumber&&urlNumber.replace(/^0+/,'')!==n)return [];
    // 01 sıfırsız numarayı da okur. Eski veya eşitlenen kayıtlarda SAP numarası 12 haneli olabilir.
    return [...new Set([n,number,urlNumber,n.padStart(12,'0')])].filter(Boolean).map(no=>'tdk_service_form_added_559_'+no);
  }
  function rememberServiceAdded(){var k=serviceKeys()[0];if(k)try{localStorage.setItem(k,'1');}catch(e){}}
  function serviceIsRemembered(number){
    try{return serviceKeys(number).some(k=>localStorage.getItem(k)==='1');}catch(e){return false}
  }
  // Dosya gönderilip sayfa cevapsız dönerse kutu boş kalmaz, gönderildiği saat yazar. Sonuç gelince silinir.
  const GIDEN='ts-form-giden';
  function gidenYaz(t){try{var k=serviceKeys()[0];if(t&&k)sessionStorage.setItem(GIDEN,k+'|'+t);else if(!t)sessionStorage.removeItem(GIDEN);}catch(e){}}
  function gidenOku(){
    try{var g=(sessionStorage.getItem(GIDEN)||'').split('|'),d=new Date(+g[1]);
      return serviceKeys().includes(g[0])&&Date.now()-d<432e5?'Form gönderildi · '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+'. Sonucu görmek için Dosyayı yükle’ye bas.':'';
    }catch(e){return '';}
  }
  var sheet=doc.createElement('style');
  sheet.textContent=`
@media screen {
html.tdk-service,html.tdk-service body{background:#17191d!important;color:#e9f1ef!important;margin:0}
#divServisForm{box-sizing:border-box;width:min(100%,52rem)!important;max-width:100vw!important;min-width:0!important;margin:0 auto!important;padding:clamp(12px,4vw,28px)!important;background:#17191d;color:#e9f1ef;font:15px/1.45 system-ui,sans-serif}
html.tdk-service :is(.page-bar,.page-breadcrumb,.breadcrumb):not(:has(button,input,select,[role=alert])){display:none!important}
html.tdk-service #tdk-service-head{padding:14px;background:#1e2b32;border:1px solid #394e59;border-radius:14px}
html.tdk-service #tdk-service-head h1{color:#a8eed2;font-size:21px}
html.tdk-service #divServisForm #fileUploader{border:1px dashed #55716c!important;background:#202c34!important;border-radius:14px!important;padding:12px!important}
html.tdk-service #divServisForm :focus-visible{outline:2px solid #98e4c5;outline-offset:2px}
#tdk-service-head{padding:8px 0 18px;border-bottom:1px solid #48625d;margin-bottom:16px}
#tdk-service-menu{float:left;display:grid;place-items:center;box-sizing:border-box;width:44px;height:44px;margin:0 12px 0 0;padding:0;background:#203d35;color:#e6f6ef;border:1px solid #39574e;border-radius:10px;cursor:pointer}
#tdk-service-head small{display:block;color:#b4cbc4;font:650 12px system-ui}
#tdk-service-head h1{font:700 clamp(24px,5vw,32px)/1.15 system-ui;margin:4px 0 8px;color:#fff}
#tdk-service-meta{font:750 clamp(16px,4vw,19px)/1.4 system-ui;color:#dbebe5;overflow-wrap:anywhere}
#divServisForm>br{display:none}
#divServisForm #fileUploader{display:block!important;position:relative!important;float:none!important;clear:both!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;margin:10px 0 14px!important}
#divServisForm .tdk-service-action:has(#btnfileupload){display:flex!important;position:relative!important;float:none!important;clear:both!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;min-height:60px!important;margin:12px 0 16px!important;overflow:hidden!important}
#divServisForm .tdk-service-action:has(#btnformprint){display:flex!important;position:relative!important;float:none!important;clear:both!important;align-items:center!important;justify-content:center!important;gap:12px!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;min-height:64px!important;margin:12px 0 16px!important;padding:0 18px!important;border-radius:13px!important;background:linear-gradient(100deg,#375d55,#527e6d)!important;color:#f3fff7!important;font:800 19px/1.2 system-ui,sans-serif!important}
#divServisForm .tdk-service-action:has(#btnformprint)::before{content:"";width:26px;height:26px;flex:none;background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23f3fff7' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2'/%3E%3Cpath d='M6 14h12v8H6zM18 12h.01'/%3E%3C/svg%3E")}
#divServisForm #fileUploader .ruInputs{list-style:none!important;margin:0!important;padding:0!important}
#divServisForm #fileUploader :is(.ruInputs,.ruFileWrap){display:flex!important;position:relative!important;flex-direction:column!important;align-items:stretch!important;gap:9px;width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important}
#divServisForm #fileUploader .ruInputs>li{display:block!important;position:relative!important;float:none!important;clear:both!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;margin:0!important;padding:0!important}
#divServisForm #fileUploader .ruButton,#divServisForm #fileUploader input.ruButton,#divServisForm #fileUploader .ruBrowse{display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;min-height:60px!important;padding:0 18px!important;border:0!important;border-radius:12px!important;background:#b9e3d2!important;color:#13291f!important;-webkit-text-fill-color:#13291f!important;font:800 18px/1.2 system-ui,sans-serif!important;cursor:pointer!important}
#divServisForm :is([data-tdk-uploader-branch],#fileUploader .ruInputs>li,#fileUploader .ruFileWrap){height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;transform:none!important}
#divServisForm [data-tdk-uploader-branch]{margin-left:0!important;margin-right:0!important;display:flow-root!important;position:relative!important;float:none!important;clear:both!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important}
#divServisForm #fileUploader .ruFileWrap:has(.ruFileInput){min-height:60px!important}
#divServisForm #fileUploader .ruFileInput{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;opacity:0!important;cursor:pointer!important}
#divServisForm #fileUploader :is([data-tdk-service-remove],.ruFileName,.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure){position:static!important;float:none!important;transform:none!important;line-height:1.35!important}
#divServisForm #fileUploader [data-tdk-service-remove]{display:block!important;width:max-content!important;max-width:100%!important;margin:8px 0!important}
#divServisForm #fileUploader :is(.ruFileName,.ruFileWrap input[type=text],.ruFakeInput){display:block!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-height:42px!important;padding:9px 12px!important;border-radius:9px!important;background:#263833!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:600 15px/1.35 system-ui,sans-serif!important;white-space:normal!important;overflow-wrap:anywhere!important}
#divServisForm #fileUploader :is(.ruRemove,.ruRemoveItem,[title="Remove"],[aria-label="Remove"]){display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;min-width:160px!important;min-height:48px!important;padding:0 16px!important;border:1px solid #d17a5c!important;border-radius:10px!important;background:#4a2e29!important;color:#ffe0d5!important;-webkit-text-fill-color:#ffe0d5!important;font:750 16px/1.2 system-ui,sans-serif!important;cursor:pointer!important}
#divServisForm #fileUploader :is(.ruUploadSuccess,.ruUploadFailure,.ruUploadProgress,.ruFileProgress){display:block!important;width:auto!important;height:auto!important;min-height:24px!important;color:#e9f1ef!important;white-space:normal!important;overflow-wrap:anywhere!important}
#divServisForm #fileUploader :is(.ruUploadSuccess,.ruUploadFailure,.ruUploadProgress){background-image:none!important;padding-left:0!important}
#divServisForm #fileUploader :is(.ruUploadSuccess,.ruUploadFailure,.ruUploadProgress)::before{content:"";display:inline-block;width:14px;height:14px;margin-right:9px;border-radius:50%;background:#eca54f}
#divServisForm #fileUploader .ruUploadSuccess::before{background:#65ce87}
#divServisForm #fileUploader .ruUploadFailure::before{background:#ef8269}
#divServisForm .tdk-service-action{position:relative;display:inline-flex!important;vertical-align:middle;align-items:center;justify-content:center;min-height:44px;min-width:108px;box-sizing:border-box;margin:7px 8px 7px 0;padding:0 16px;border-radius:8px;background:#334942;color:white;font:650 15px system-ui}
#divServisForm .tdk-service-action:has(#btnfileupload){background:linear-gradient(110deg,#77c8b2,#acdcae);color:#112f29}
#divServisForm .tdk-service-action:has(#btnfileupload)::before{content:"";width:23px;height:23px;flex:none;background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23112f29' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 15V3m0 0L7 8m5-5 5 5'/%3E%3Cpath d='M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6'/%3E%3C/svg%3E")}
#divServisForm #fileUploader .ruButton::before,#divServisForm #fileUploader .ruBrowse::before{content:"";width:23px;height:23px;flex:none;margin-right:10px;background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231b3b40' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m21 11.5-8.5 8.5a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.9-2.9l8.5-8.5'/%3E%3C/svg%3E")}
#divServisForm #fileUploader .ruButton,#divServisForm #fileUploader .ruBrowse{background:linear-gradient(110deg,#96cfd1,#bdddae)!important;color:#15383a!important;-webkit-text-fill-color:#15383a!important}
#divServisForm .tdk-service-action:focus-within{outline:3px solid #ffc775;outline-offset:2px}
#divServisForm .tdk-service-action input[type=image]{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;opacity:0;cursor:pointer}
#tdk-service-status{display:flex;align-items:center;gap:11px;box-sizing:border-box;width:100%;min-height:48px;margin:8px 0;padding:10px 13px;border:1px solid #49645a;border-radius:11px;background:#20332e;color:#f3fbf6;font:700 15px/1.35 system-ui,sans-serif}
#tdk-service-status:before{content:"";display:block;flex:none;width:18px;height:18px;border-radius:50%;background:#e5a14d;box-shadow:0 0 0 4px #e5a14d2b}
#tdk-service-status:empty{display:none}#tdk-service-status progress{flex:none;width:min(100%,260px);height:16px;accent-color:#70d395}
#tdk-service-status[data-result=success]{color:#bbffd0;border-color:#368655;background:#183b2a}
#tdk-service-status[data-result=success]:before{background:#43d17d;box-shadow:0 0 0 4px #43d17d30}
#tdk-service-status[data-result=error]{color:#ffd3c8;border-color:#a65343;background:#40251f}
#tdk-service-status[data-result=error]:before{background:#f0805c;box-shadow:0 0 0 4px #f0805c30}
body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show){background:#20332e!important;color:#edf6f0!important;border:1px solid #56766a!important;border-radius:16px!important;box-shadow:0 14px 42px #0008!important}
body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show) :is(h1,h2,h3,.swal2-title,.modal-title,.rwTitle,.rwTitlebar){color:#e6f5ed!important;border-color:#49645a!important}
body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show) :is(p,.swal2-html-container,.rwAlertMessage,.rwAlertText){color:#e1eee7!important}
body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show) :is(button,.rwPopupButton,.swal2-confirm,.swal2-cancel){min-height:46px!important;min-width:90px!important;border-radius:10px!important;font:750 15px system-ui!important}
body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show) :is(.swal2-confirm,.rwPopupButton){background:#d97757!important;color:#fff!important;border:0!important}
body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show) :is(.swal2-cancel){background:#555a57!important;color:#fff!important;border:0!important}
body:has(#divServisForm) :is(.sweet-overlay,.swal2-backdrop-show,.rwOverlay,.rwModalBackground){background:#08110fbb!important}

#tdk-service-caption{font:750 18px system-ui;color:#edf6f0;margin:20px auto 10px;max-width:none;width:100%;text-align:center}
#divServisForm .tdk-preview-toggle{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:42px;margin:-18px auto 20px;padding:8px 12px;border:1px solid #49645a;border-top:0;border-radius:0 0 12px 12px;background:#263e37;color:#b4efd6;font:750 13px system-ui;cursor:pointer}
#divServisForm .tdk-preview-toggle[hidden]{display:none!important}
#divServisForm #printerGenerator[data-tdk-preview-collapsed]{display:block!important;position:relative!important;max-height:33vh!important;min-height:150px!important;overflow:hidden!important;cursor:pointer!important}
#divServisForm #printerGenerator[data-tdk-preview-collapsed]::after{content:"⌄   Fişin tamamını görmek için herhangi bir yere dokunun";position:absolute;z-index:2;left:0;right:0;bottom:0;min-height:66px;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:center;padding:10px 12px 14px;background:linear-gradient(transparent,#263b36 58%);color:#b4efd6;font:750 13px system-ui;text-align:center;pointer-events:none}

#divServisForm #printerGenerator{display:block!important;visibility:visible!important;position:static!important;box-sizing:border-box;width:100%!important;max-width:100%!important;height:auto!important;margin:0 auto 28px!important;padding:18px clamp(12px,3vw,24px) 24px!important;overflow:visible!important;background:#263b36!important;color:#e8f1eb!important;border:1px solid #49645a!important;border-radius:12px!important;box-shadow:0 8px 26px #0005;font:15px/1.5 ui-monospace,monospace}
#printerGenerator [id=main]{width:auto!important;max-width:100%;height:auto!important;min-height:0;overflow:visible!important;display:flow-root;padding-block:3px;color:inherit!important}
#printerGenerator [id=main]>div{box-sizing:border-box;max-width:100%;height:auto!important;overflow-wrap:anywhere;white-space:normal}
#printerGenerator :is(img,canvas,svg){display:block;max-width:100%!important;max-height:none!important;height:auto!important;object-fit:contain;image-rendering:pixelated}
#printerGenerator :is(img,canvas,svg)[id*="qr" i],#printerGenerator [class*="qr" i] :is(img,canvas,svg){width:min(64mm,100%)!important;max-width:100%!important;margin:10px auto!important}
}
@media screen{
/* Adım renkleri: Seç (nötr) → Yükle (mavi) → Yazdır (yeşil, birincil) */
#divServisForm #fileUploader .ruButton,#divServisForm #fileUploader input.ruButton,#divServisForm #fileUploader .ruBrowse{background:#2b3645!important;color:#d6e2f0!important;-webkit-text-fill-color:#d6e2f0!important;border:1px solid #4a5b70!important;border-radius:12px!important;box-shadow:none!important;font:750 16px system-ui!important}
#divServisForm #fileUploader .ruButton::before,#divServisForm #fileUploader .ruBrowse::before{background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23c9d8ea' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/%3E%3Cpath d='M14 2v6h6'/%3E%3C/svg%3E")!important}
#divServisForm .tdk-service-action.tdk-service-action:has(#btnfileupload){background:#2563eb!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:12px!important;font:800 16px system-ui!important;box-shadow:0 3px 10px #2563eb40!important}
#divServisForm .tdk-service-action.tdk-service-action:has(#btnfileupload)::before{background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 17V4M6 10l6-6 6 6M5 21h14'/%3E%3C/svg%3E")!important}
#divServisForm .tdk-service-action.tdk-service-action:has(#btnformprint){background:#16a34a!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:14px!important;min-height:64px!important;font:850 18px system-ui!important;box-shadow:0 6px 18px #16a34a55!important}
#divServisForm .tdk-service-action.tdk-service-action:is(:has(#btnfileupload),:has(#btnformprint)):active{filter:brightness(.92)}
#divServisForm #fileUploader input.ruButton.ruButton{background:#2b3645 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23c9d8ea' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/%3E%3Cpath d='M14 2v6h6'/%3E%3C/svg%3E") no-repeat calc(50% - 30px) center/22px!important;padding-left:30px!important}
html[data-ts-theme=light] #divServisForm #fileUploader input.ruButton.ruButton{background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233d5675' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/%3E%3Cpath d='M14 2v6h6'/%3E%3C/svg%3E") no-repeat calc(50% - 30px) center/22px!important}
/* Açık tema */
html[data-ts-theme=light].tdk-service,html[data-ts-theme=light].tdk-service body,html[data-ts-theme=light] #divServisForm{background:#edf3f0!important;color:#17332b!important}
html[data-ts-theme=light].tdk-service #tdk-service-head{background:#fff!important;border-color:#c9dcd3!important}
html[data-ts-theme=light].tdk-service #tdk-service-head h1{color:#1f6b50!important}
html[data-ts-theme=light] #tdk-service-menu{background:#fff!important;color:#17332b!important;border-color:#c9dcd3!important}
html[data-ts-theme=light] #tdk-service-head small{color:#4d6a61!important}
html[data-ts-theme=light] #tdk-service-meta{color:#26473c!important}
html[data-ts-theme=light].tdk-service #divServisForm #fileUploader{background:#fff!important;border-color:#9fcdb6!important}
html[data-ts-theme=light] #divServisForm #fileUploader .ruButton,html[data-ts-theme=light] #divServisForm #fileUploader input.ruButton,html[data-ts-theme=light] #divServisForm #fileUploader .ruBrowse{background:#fff!important;color:#2c3e55!important;-webkit-text-fill-color:#2c3e55!important;border:1.5px solid #b7c6d8!important}
html[data-ts-theme=light] #divServisForm #fileUploader .ruButton::before,html[data-ts-theme=light] #divServisForm #fileUploader .ruBrowse::before{background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233d5675' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/%3E%3Cpath d='M14 2v6h6'/%3E%3C/svg%3E")!important}
html[data-ts-theme=light] #divServisForm #fileUploader :is(.ruFileName,.ruFileWrap input[type=text],.ruFakeInput){background:#f3f7f5!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important;border:1px solid #c9dcd3!important}
html[data-ts-theme=light] #divServisForm #fileUploader :is(.ruUploadSuccess,.ruUploadFailure,.ruUploadProgress,.ruFileProgress){color:#17332b!important}
html[data-ts-theme=light] #tdk-service-status{background:#fff7ed!important;color:#9a3412!important;border-color:#fdba74!important}
#tdk-service-close{display:flex!important;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;width:100%;min-height:44px;margin:26px 0 6px;padding:0 16px;background:transparent;color:#f08b7f;border:1.5px solid #a65343;border-radius:12px;font:700 15px system-ui;cursor:pointer}
#tdk-service-close::before{content:"✕";font-weight:900}
html[data-ts-theme=light] #tdk-service-close{background:#fff!important;color:#b42318!important;border-color:#f1a59b!important}
html[data-ts-theme=light] #tdk-service-status[data-result=success]{background:#e6f6ec!important;color:#14532d!important;border-color:#86d0a4!important}
html[data-ts-theme=light] #tdk-service-status[data-result=error]{background:#fdecea!important;color:#8a1c12!important;border-color:#eba79c!important}
html[data-ts-theme=light] #tdk-service-caption{color:#17332b!important}
html[data-ts-theme=light] #divServisForm .tdk-preview-toggle{background:#fff!important;color:#17332b!important;border-color:#c9dcd3!important}
html[data-ts-theme=light] body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show){background:#f7fffb!important;color:#17332b!important;border-color:#9fcdb6!important;box-shadow:0 14px 34px #1a3a2a2e!important}
html[data-ts-theme=light] body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show) :is(h1,h2,h3,.swal2-title,.modal-title,.rwTitle,.rwTitlebar){color:#1f6b50!important;border-color:#c9dcd3!important}
html[data-ts-theme=light] body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show) :is(p,.swal2-html-container,.rwAlertMessage,.rwAlertText){color:#26473c!important}
html[data-ts-theme=light] body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show) :is(.swal2-confirm,.rwPopupButton){background:#2f8f6a!important;color:#fff!important}
html[data-ts-theme=light] body:has(#divServisForm) :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show) .swal2-cancel{background:#fff!important;color:#17332b!important;border:1px solid #b9d3c7!important}
html[data-ts-theme=light] body:has(#divServisForm) :is(.sweet-overlay,.swal2-backdrop-show,.rwOverlay,.rwModalBackground){background:rgba(20,40,30,.14)!important}
}
@media print{
[data-tdk-service-ui]{display:none!important}
#divServisForm #printerGenerator[data-tdk-preview-collapsed]{display:block!important;position:static!important;max-height:none!important;min-height:0!important;overflow:visible!important;cursor:auto!important}
#divServisForm #printerGenerator[data-tdk-preview-collapsed]::after{display:none!important}
#divServisForm .tdk-preview-toggle{display:none!important}
#divServisForm #printerGenerator{background:#fff!important;color:#181c19!important;border:0!important;border-radius:0!important;box-shadow:none!important;width:auto!important;max-width:none!important}
}
/* Sabit yerleşim: yükleme durumu için önceden ayrılmış sabit yükseklikte alan; Yükle/Yazdır kaymaz. */
@media screen{
#tdk-service-status,#tdk-service-status:empty{display:flex!important;box-sizing:border-box!important;height:60px!important;min-height:60px!important;max-height:60px!important;overflow:hidden!important;padding-top:0!important;padding-bottom:0!important}
#tdk-service-status:empty{background:transparent!important;border-style:dashed!important;border-color:#3d544c!important;color:#9fb8ae!important;font-weight:600!important;font-size:14px!important}
#tdk-service-status:empty::after{content:"Yükleme durumu burada görünür"}
#tdk-service-status:empty:before{background:#5d7a70!important;box-shadow:none!important}
#tdk-service-status>span{flex:1 1 auto;min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
#tdk-service-status progress{flex:0 0 88px!important;width:88px!important}
#tdk-service-status[data-busy]:before{animation:tdkSvcPulse 1s ease-in-out infinite}
@keyframes tdkSvcPulse{50%{opacity:.35;transform:scale(.75)}}
@media (prefers-reduced-motion:reduce){#tdk-service-status[data-busy]:before{animation:none}}
html[data-ts-theme=light] #tdk-service-status:empty{background:transparent!important;border-color:#b9d3c8!important;color:#4d6a61!important}
/* Dosya satırı tek satır, sabit yükseklik; dosya varken seçim satırı gizlenir (yükseklik değişmez). */
#divServisForm #fileUploader .ruInputs:has(>li :is(.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure,.ruFileName,[data-tdk-service-remove],.ruRemove,.ruCancel))>li:has(.ruFileInput){display:none!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)){display:flex!important;align-items:center!important;gap:8px!important;height:60px!important;min-height:60px!important;max-height:60px!important;overflow:hidden!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) .ruFileWrap{flex:1 1 auto!important;min-width:0!important;flex-direction:row!important;align-items:center!important;gap:8px!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) :is(.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure,.ruFileName){flex:1 1 auto!important;min-width:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) :is([data-tdk-service-remove],.ruRemove,.ruCancel){flex:none!important;margin:0!important;min-width:0!important;min-height:44px!important;width:auto!important;max-width:46%!important;padding:0 14px!important;font-size:14px!important;background-image:none!important;text-indent:0!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) :is([data-tdk-service-remove],.ruRemove,.ruCancel)::before{display:none!important}
/* Dosya satırında tek durum noktası: sitenin ilerleme çubuğu, sprite simgeleri ve boş işaret öğeleri gizlenir. */
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) :is(.ruFileProgressWrap,.ruFileProgress,.ruProgress,.ruBar,.ruIcon,.ruFileLI,img){display:none!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) .ruFileWrap>span:empty,#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput))>span:empty{display:none!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)),#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) :not(button):not(input){background-image:none!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)),#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) .ruFileWrap{list-style:none!important;background-color:transparent!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput))::before,#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput))::marker,#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) .ruFileWrap::before{content:none!important;display:none!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) :is(.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure)~:is(.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure)::before{display:none!important}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) :is(.ruUploadSuccess,.ruUploadFailure,.ruUploadProgress)::before{flex:none;vertical-align:-2px}
#divServisForm #fileUploader .ruInputs>li:not(:has(.ruFileInput)) .ruUploadFailure::before{background:#ef4444}
#divServisForm #fileUploader [data-tdk-dot-hide]{display:none!important}
}
`;
  doc.head.appendChild(sheet);doc.documentElement.classList.add('tdk-service');
  // Cam görünüm: iPhone'daki uygulamayla aynı zemin, kart ve renkler (kullanıcı isteği, 2026-12-26). Renkler 01 TS_RENK_CSS'ten gelir;
  // alttaki :where satırı yalnız 01 yüklü değilse geçerlidir. Yazdırılan fişe dokunmaz, her şey @media screen içindedir.
  var cam=doc.createElement('style');cam.id='ts-cam3';
  cam.textContent=(function(){
    const H='html.tdk-service:not(#_):not(#_)',F=H+' #divServisForm',U=F+' #fileUploader',K='html.tdk-service:not([data-ts-theme=light]):not(#_):not(#_)';
    const D='body :is(.sweet-alert,.swal2-popup,.rwWindow,.rwDialog,.rwPopup,.modal.show)';
    return `@media screen{
:where(html){--c-bg:#0f1619;--c-t:#eaf5f1;--c-s:#b3c8c3;--c-m:#98e4c5;--c-md:#112b24;--c-k:#ffffff14;--c-k2:#ffffff1c;--c-c:#ffffff24;--c-in:#131d21;--c-ac:#1b292f;--c-g1:#98e4c566;--c-g2:#2f8fa055;--c-g3:#3b5fa84d;--c-tu:#4a3719;--c-tut:#ffd49a;--c-ki:#54272b;--c-kit:#ffc9c3;--c-ma:#1f3f55;--c-mat:#c5e4fc;--c-ye:#1d4637;--c-yet:#b8efd5;
  --ts-cam:radial-gradient(110% 52% at 92% -6%,var(--c-g1),transparent 72%),radial-gradient(95% 46% at -12% 44%,var(--c-g2),transparent 74%),radial-gradient(90% 40% at 110% 92%,var(--c-g3),transparent 74%),var(--c-bg)}
${H}{background:var(--c-bg)!important}
${H}::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:var(--ts-cam)}
${H} body,${F}{background:none!important;color:var(--c-t)!important}
${F}{padding:12px 12px 28px!important}
${H} #tdk-service-head{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:2px 12px;margin:0 0 12px!important;padding:14px!important;background:var(--c-k)!important;border:1px solid var(--c-c)!important;border-radius:20px!important}
${H} #tdk-service-head small{grid-column:2;color:var(--c-m)!important;font:700 12px/1.2 system-ui!important}
${H} #tdk-service-head h1{grid-column:2;margin:0!important;color:var(--c-t)!important;font:750 22px/1.2 system-ui!important}
${H} #tdk-service-meta{grid-column:1/-1;margin-top:6px;color:var(--c-s)!important;font:600 15px/1.4 system-ui!important}
${H} #tdk-service-menu{grid-column:1;grid-row:1/span 2;float:none!important;width:48px!important;height:48px!important;margin:0!important;background:var(--c-k2)!important;color:var(--c-t)!important;border:1px solid var(--c-c)!important;border-radius:15px!important}
${H} #tdk-service-status:not(#_){border-radius:16px!important;margin:0 0 12px!important;background:var(--c-tu)!important;color:var(--c-tut)!important;border:1px solid transparent!important}
${H} #tdk-service-status:not(#_):empty{background:none!important;border:1px dashed var(--c-c)!important;color:var(--c-s)!important}
${H} #tdk-service-status:not(#_)[data-result=success]{background:var(--c-ye)!important;color:var(--c-yet)!important}
${H} #tdk-service-status:not(#_)[data-result=error]{background:var(--c-ki)!important;color:var(--c-kit)!important}
${H} #tdk-service-status:not(#_)::before{background:currentColor!important;box-shadow:none!important;width:12px!important;height:12px!important}
${F} #ts-foto{display:flex;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;width:100%;min-height:60px;margin:0 0 10px;border:0;border-radius:20px;background:var(--c-m);color:var(--c-md);font:750 17px/1.2 system-ui;cursor:pointer}
${F} #ts-foto[hidden]{display:none}
${F} #ts-foto svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
${U}{margin:0 0 10px!important;padding:10px!important;background:var(--c-k)!important;border:1px solid var(--c-c)!important;border-radius:20px!important}
${U} :is(.ruButton,.ruBrowse):not(.ruRemove):not([data-tdk-service-remove]){min-height:56px!important;border:1px solid var(--c-c)!important;border-radius:16px!important;background-color:var(--c-k2)!important;color:var(--c-t)!important;-webkit-text-fill-color:var(--c-t)!important;font:700 16px/1.2 system-ui!important}
${U} input.ruButton.ruBrowse.ruBrowse{padding-left:46px!important;background-position:calc(50% - 40px) 50%!important}
${U} :is(.ruFileName,.ruFileWrap input[type=text],.ruFakeInput){background:var(--c-in)!important;color:var(--c-t)!important;-webkit-text-fill-color:var(--c-t)!important;border:1px solid var(--c-c)!important;border-radius:14px!important}
${U} :is(.ruUploadSuccess,.ruUploadFailure,.ruUploadProgress,.ruFileProgress){color:var(--c-t)!important}
${U} :is(.ruRemove,.ruRemoveItem,[data-tdk-service-remove]):not(#_){background:var(--c-ki)!important;color:var(--c-kit)!important;-webkit-text-fill-color:var(--c-kit)!important;border:0!important;border-radius:14px!important}
${F} .tdk-service-action.tdk-service-action{border-radius:20px!important;box-shadow:none!important;margin:0 0 12px!important}
${F} .tdk-service-action.tdk-service-action:has(#btnfileupload){background:var(--c-ma)!important;color:var(--c-mat)!important;-webkit-text-fill-color:currentColor!important;min-height:58px!important;font:750 16px/1.2 system-ui!important}
${F} .tdk-service-action.tdk-service-action:has(#btnformprint){background:var(--c-m)!important;color:var(--c-md)!important;-webkit-text-fill-color:currentColor!important;min-height:64px!important;font:800 18px/1.2 system-ui!important}
${F} .tdk-service-action.tdk-service-action:is(:has(#btnfileupload),:has(#btnformprint))::before{background:currentColor!important;-webkit-mask:var(--ik) center/contain no-repeat;mask:var(--ik) center/contain no-repeat}
${F} .tdk-service-action:has(#btnfileupload){--ik:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 17V4M6 10l6-6 6 6M4 20h16'/%3E%3C/svg%3E")}
${F} .tdk-service-action:has(#btnformprint){--ik:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z'/%3E%3C/svg%3E")}
${F} #tdk-service-caption{color:var(--c-t)!important}
${F} .tdk-preview-toggle{margin:-12px auto 16px!important;background:var(--c-k2)!important;color:var(--c-m)!important;border:1px solid var(--c-c)!important;border-top:0!important;border-radius:0 0 20px 20px!important}
${H} #tdk-service-close{grid-column:3;grid-row:1/span 2;justify-self:end;width:auto!important;min-height:45px!important;margin:0!important;padding:0 11px!important;gap:5px;background:var(--c-ki)!important;color:var(--c-kit)!important;border:1px solid var(--c-c)!important;border-radius:15px!important;font:700 14px system-ui!important}
@media(max-width:390px){${H} #tdk-service-head{padding:10px!important;column-gap:7px}${H} #tdk-service-head h1{font-size:clamp(15px,4.9vw,19px)!important}${H} #tdk-service-close{padding:0 8px!important}}
${H} ${D}{background:var(--c-ac)!important;color:var(--c-t)!important;border:1px solid var(--c-c)!important;border-radius:22px!important}
${H} ${D} :is(h1,h2,h3,p,.swal2-title,.modal-title,.rwTitle,.rwTitlebar,.swal2-html-container,.rwAlertMessage,.rwAlertText){color:var(--c-t)!important}
${H} ${D} :is(button,.rwPopupButton,.swal2-confirm):not(.swal2-close):not(.swal2-cancel){background:var(--c-m)!important;color:var(--c-md)!important;border:0!important;border-radius:16px!important;min-height:50px!important}
${H} ${D} .swal2-cancel{background:var(--c-k2)!important;color:var(--c-t)!important;border:1px solid var(--c-c)!important;border-radius:16px!important;min-height:50px!important}
${F} #printerGenerator{background:var(--c-ac)!important;color:var(--c-t)!important;border:1px solid var(--c-c)!important;border-radius:20px!important;box-shadow:none!important}
${F} #printerGenerator[data-tdk-preview-collapsed]::after{background:linear-gradient(transparent,var(--c-ac) 62%)!important;color:var(--c-m)!important;font-size:13px!important}
${H} :focus-visible{outline-color:var(--c-m)!important}
}`;})();
  doc.head.appendChild(cam);
  var state='',result='',giden,progress,locked=false,transferring=false,manager=null,control=null,hooks=[],lastNotice=null,lastText='';
  function ui(tag,id){var n=doc.createElement(tag);n.setAttribute('data-tdk-service-ui','');if(id)n.id=id;return n;}
  function paint(){
    var out=doc.getElementById('tdk-service-status');if(!out)return;
    var key=JSON.stringify([state,result,progress]);if(out.dataset.state===key)return;
    out.dataset.state=key;out.dataset.result=result;out.replaceChildren();
    if(progress!==undefined){
      var bar=doc.createElement('progress');bar.max=100;if(progress!==null)bar.value=progress;
      bar.setAttribute('aria-label','Dosya aktarımı');out.appendChild(bar);
    }
    out.toggleAttribute('data-busy',progress!==undefined&&!result);
    if(state){var msg=doc.createElement('span');msg.textContent=state;out.appendChild(msg);}
  }
  function report(text,kind,value){if(kind)gidenYaz(0);state=text;result=kind||'';progress=value;paint();}
  function action(form,id,label){
    var button=form.querySelector('input[type=image]#'+id);if(!button)return;
    var parent=button.parentElement;
    // Style only the native single-control container. Leave other layouts intact.
    if(parent.children.length===1 && parent.firstElementChild===button && parent!==form){
      parent.classList.add('tdk-service-action');var text=ui('span');text.textContent=label;parent.appendChild(text);
    }
    if(!button.alt)button.alt=label;
  }
  function labelControl(el,label){
    if(!el)return;
    el.setAttribute('aria-label',label);el.setAttribute('title',label);
    if(el.tagName==='INPUT'){
      if(/^(button|submit)$/i.test(el.type))el.value=label;
      return;
    }
    var labelNode=el.querySelector('[data-tdk-service-label]');
    if(!labelNode){
      var walker=doc.createTreeWalker(el,NodeFilter.SHOW_TEXT),texts=[];
      while(walker.nextNode())if(walker.currentNode.textContent.trim())texts.push(walker.currentNode);
      if(texts.length){labelNode=texts[0];for(var i=1;i<texts.length;i++)texts[i].textContent='';}
      else{labelNode=doc.createElement('span');labelNode.setAttribute('data-tdk-service-label','');el.appendChild(labelNode);}
    }
    if(labelNode.textContent.trim()!==label)labelNode.textContent=label;
  }
  function localizeUploader(form){
    var uploader=form.querySelector('#fileUploader');if(!uploader)return;
    for(var part=uploader;part&&part!==form;part=part.parentElement){
      if(part.querySelector('#btnfileupload,#btnformprint,#printerGenerator'))break;
      if(!part.hasAttribute('data-tdk-uploader-branch'))part.setAttribute('data-tdk-uploader-branch','');
    }
    var picker=uploader.querySelector('.ruBrowse,.ruButton:not(.ruRemove):not([class*="ruRemove"]),input[type=button]:not([class*="ruRemove"])');
    if(picker)labelControl(picker,'Dosya seç');
    Array.from(uploader.querySelectorAll('.ruRemove,.ruRemoveItem,[class*="ruRemove"],[title="Remove"],[aria-label="Remove"]')).forEach(function(el){
      if(!el.hasAttribute('data-tdk-service-remove'))el.setAttribute('data-tdk-service-remove','');
      labelControl(el,'Bunu kaldır');
    });
    // Seçilen dosya satırında yalnız tek durum noktası: yazısız işaret/ilerleme öğeleri gizlenir.
    Array.from(uploader.querySelectorAll('.ruInputs>li')).forEach(function(li){
      if(li.querySelector('.ruFileInput'))return;
      var st=li.querySelector('.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure,.ruFileName');
      Array.from(li.querySelectorAll('*')).forEach(function(el){
        if(el===st||el.contains(st)||st&&st.contains(el)||el.closest('button,[data-tdk-service-remove],.ruRemove,.ruCancel')||/^(BUTTON|INPUT)$/.test(el.tagName))return;
        if(!el.textContent.trim())el.setAttribute('data-tdk-dot-hide','');
      });
    });
    Array.from(uploader.querySelectorAll('.ruFileName,.ruFileWrap input[type=text]')).forEach(function(el){
      if(!el.getAttribute('aria-label'))el.setAttribute('aria-label','Seçilen dosya adı');
      var name=el.textContent||el.value||'';
      if(name.trim())el.setAttribute('title',name.trim());
    });
  }
  let returnButton=null, nativeButton=null;
  function clearReturnButton(){
    if(nativeButton)nativeButton.hidden=false;
    returnButton?.remove();returnButton=null;nativeButton=null;
  }
  function serviceError(text){
    // Site, zaten ekli yanıtını da "HATA!" başlığıyla gösterir. Ek açıklama varsa başlığı yok sayma.
    if(/^(?:teknoser\s*)?hata\s*!\s*yüklemek istediğiniz servis formu eklidir\.?\s*(?:tamam|ok|iş emrine dön)?$/.test(text.replace(/\s+/g,' ').trim().toLocaleLowerCase('tr')))return false;
    return /hata(?!sız|siz|\s+yok)|başarısız|geçersiz|okunamadı|doğrulanamadı|uyuşmuyor|eşleşmiyor|error/i.test(text.toLocaleLowerCase('tr'));
  }
  function offerReturn(box){
    if(returnButton?.parentNode && box.contains(returnButton))return;
    const buttons=[...box.querySelectorAll('button,input[type=button],input[type=submit],a')].filter(b=>b.getClientRects().length && /^(tamam|ok)$/i.test((b.value||b.textContent).trim()));
    if(buttons.length!==1)return;
    clearReturnButton();nativeButton=buttons[0];
    returnButton=doc.createElement('button');returnButton.type='button';returnButton.textContent='İş Emrine Dön';
    nativeButton.after(returnButton);nativeButton.hidden=true;
    // "İş Emrine Dön" = "Servis Formunu Kapat": yeni sekmede açıldıysa sekme kapanır. Sitenin Tamam düğmesine basılmaz:
    // o, formu yeniden gönderip bu sayfayı baştan yüklüyor, dönüş yarıda kalıyordu (test/don.test.cjs).
    returnButton.onclick=e=>{e.preventDefault();e.stopPropagation();if(serviceError(box.innerText))return;returnFromServiceForm();};
    returnButton.focus();
  }
  function notice(){
    var visible=n=>n.getClientRects().length && getComputedStyle(n).visibility!=='hidden';
    var boxes=Array.from(doc.querySelectorAll('.sweet-alert,.swal2-popup,.rwDialog,.modal.show .modal-content,dialog[open],[role=alertdialog],[role=dialog],[role=alert]')).filter(visible);
    var box=boxes.find(n=>!boxes.some(other=>other!==n&&other.contains(n)));
    if(!box)box=Array.from(doc.querySelectorAll('#divServisForm .alert,#divServisForm [role=status]:not(#tdk-service-status)'))
      .find(n=>visible(n)&&/yüklemek istediğiniz servis formu eklidir/i.test(n.innerText.replace(/\s+/g,' ')));
    if(!box){clearReturnButton();lastNotice=null;lastText='';return;}
    var text=box.innerText.replace(/\s+/g,' ').trim();if(!text||box===lastNotice&&text===lastText)return;
    lastNotice=box;lastText=text;locked=false;transferring=false;
    var walker=doc.createTreeWalker(box,NodeFilter.SHOW_TEXT),found=false;
    while(walker.nextNode()){if(walker.currentNode.textContent.trim()===success && visible(walker.currentNode.parentElement))found=true;}
    if(serviceError(text)){clearTimeout(autoSend);clearReturnButton();report('Yükleme tamamlanmadı.','error');return;}
    var added=/yüklemek istediğiniz servis formu eklidir(?=$|[.!\s])/.test(text.toLocaleLowerCase('tr'));
    if(added||found){
      if(added){
        for(const title of box.querySelectorAll('h1,h2,h3,.swal2-title,.modal-title,.rwTitle')){
          if(!title.children.length&&/^(?:teknoser\s*)?hata\s*!$/i.test(title.textContent.trim()))title.textContent='Form zaten ekli';
        }
      }
      clearTimeout(autoSend);rememberServiceAdded();report(added?'Servis Formu zaten ekli.':success,'success');offerReturn(box);
      lastText=box.innerText.replace(/\s+/g,' ').trim();
    }else{clearReturnButton();report('Sunucu yanıtı doğrulanmadı.');}
  }
  // Düz alert ile gelen yükleme cevabı. Yüklemeyle ilgisi olmayan uyarıya dokunulmaz.
  function duz(){
    for(const ham of duzUyari.splice(0)){
      const yazi=ham.replace(/\s+/g,' ').trim(),ekli=/yüklemek istediğiniz servis formu eklidir(?=$|[.!\s])/.test(yazi.toLocaleLowerCase('tr'));
      if(!ekli&&!/servis formu/i.test(yazi))continue;
      if(serviceError(yazi)){clearTimeout(autoSend);locked=false;transferring=false;report('Yükleme tamamlanmadı.','error');}
      else if(ekli||ham.split('\n').some(s=>s.trim()===success)){clearTimeout(autoSend);locked=false;transferring=false;rememberServiceAdded();report(ekli?'Servis Formu zaten ekli.':success,'success');}
    }
  }
  var autoSend=0;
  function bind(controlNow){
    if(controlNow===control)return;
    hooks.forEach(h=>control['remove_'+h[0]](h[1]));hooks=[];control=controlNow;
    if(!control)return;
    function on(key,fn){if(typeof control['add_'+key]==='function' && typeof control['remove_'+key]==='function'){control['add_'+key](fn);hooks.push([key,fn]);}}
    on('fileUploading',()=>{transferring=true;report('Dosya aktarılıyor…','',null);});
    on('progressUpdating',(_,a)=>{
      var d=a&&(a.get_data?a.get_data():a.get_progressData?a.get_progressData():null),v=d&&d.Percent;
      var measured=(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(+v)&&+v>=0&&+v<=100;
      transferring=true;report(measured?'Dosya aktarılıyor · %'+Math.round(+v):'Dosya aktarılıyor…','',measured?+v:null);
    });
    // Aktarım bitince "Dosyayı yükle" bir kez kendiliğinden basılır (unutulmasın). Hata/kilit varsa basılmaz.
    on('fileUploaded',()=>{transferring=false;if(locked)return;
      report('Dosya aktarıldı. Yükleme otomatik başlatılıyor…','',null);
      clearTimeout(autoSend);autoSend=setTimeout(()=>{
        var b=doc.querySelector('#divServisForm #btnfileupload');
        if(!b||locked||transferring||!b.getClientRects().length&&!b.closest('.tdk-service-action')){report('Dosya aktarıldı. Dosyayı yükle düğmesine basın.');return;}
        b.click();
      },700);});
    on('fileUploadFailed',()=>{clearTimeout(autoSend);transferring=false;locked=false;report('Dosya aktarımı başarısız.','error');});
    on('fileUploadRemoved',()=>{clearTimeout(autoSend);transferring=false;if(!locked)report('');});
  }
  function isSend(el){return !!el && el.matches('input[type=image]#btnfileupload') && !!el.closest('#divServisForm');}
  function pending(){
    if(doc.querySelector('#divServisForm #fileUploader :is(.ruUploadSuccess,.ruFileName,[data-tdk-service-remove])'))gidenYaz(Date.now());
    locked=true;report('Sunucu yanıtı bekleniyor…','',null);}
  doc.addEventListener('click',e=>{
    if(e.target.closest('#divServisForm #btnformprint'))doc.documentElement.dataset.tdkPrintRequested='1';
    if(isSend(e.target) && (locked||transferring)){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  doc.addEventListener('submit',e=>{if(isSend(e.submitter)){
    if(locked||transferring){e.preventDefault();return;}
    queueMicrotask(()=>{if(!e.defaultPrevented)pending();});
  }});
  function sync(){
    var form=doc.getElementById('divServisForm');if(!form)return;
    var head=form.querySelector('#tdk-service-head');
    if(!head){
      head=ui('header','tdk-service-head');var brand=doc.createElement('small'),title=doc.createElement('h1'),meta=doc.createElement('div');
      brand.textContent='TEKNOSER';title.textContent='Servis Formu';meta.id='tdk-service-meta';
      const menuButton=ui('button','tdk-service-menu');menuButton.type='button';menuButton.title='Menü';
      menuButton.setAttribute('aria-label','Menü');menuButton.setAttribute('aria-haspopup','dialog');
      menuButton.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
      // Menü 01'de tek yerde durur (tsMenu). Aktarım sürerken sayfadan çıkılmasın.
      menuButton.onclick=()=>{
        if(locked||transferring){report('Aktarım sürüyor. Tamamlandığında menüyü açabilirsiniz.');return;}
        if(doc.dispatchEvent(new CustomEvent('ts-menu',{cancelable:true})))alert('Menü için 01 İş Emri Listesi modülünü güncelle.');
      };
      const back=ui('button','tdk-service-close');back.type='button';back.textContent='Kapat';back.setAttribute('aria-label','Servis Formunu Kapat');
      back.onclick=()=>{if(locked||transferring){report('Aktarım sürüyor. Tamamlandığında formu kapatabilirsiniz.');return;}returnFromServiceForm();};
      head.append(menuButton,brand,title,back,meta);form.prepend(head);
    }
    var name=serviceValue(doc,/^Üye İş\s*yeri Adı\s*:$/i),number=serviceNumber(doc);
    var line=[name,number?'Bildirim No '+number:''].filter(Boolean).join(' · '),meta=head.querySelector('#tdk-service-meta');
    if(meta.textContent!==line)meta.textContent=line;
    localizeUploader(form);
    // Form fotoğrafı site içinde çekilir (01 tsKamera). Yalnız dosya kutusunu doldurur; aktarım bitince elle seçilen dosyadaki akış işler.
    var kap=form.querySelector('#fileUploader'),foto=form.querySelector('#ts-foto'),uygun=kap&&window.tsKamera&&Array.from(kap.querySelectorAll('input[type=file]')).some(function(i){return !i.disabled;})&&!kap.querySelector('.ruUploadProgress,.ruUploadSuccess,.ruUploadFailure,[data-tdk-service-remove]');
    if(uygun&&!foto){
      foto=ui('button','ts-foto');foto.type='button';
      foto.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/></svg><span>Fotoğraf çek</span>';
      foto.addEventListener('click',function(e){
        e.preventDefault();e.stopPropagation();if(locked||transferring)return;
        var t=new Date(),iki=function(n){return String(n).padStart(2,'0');};
        window.tsKamera.yukle({ad:'Servis formu',dosya:'servis-formu-'+iki(t.getHours())+iki(t.getMinutes())+iki(t.getSeconds())+'.jpg',kap:doc.getElementById('fileUploader')}).then(function(r){if(r==='olmadi')report('Fotoğraf eklenemedi. "Dosya seç" ile yükle.','error');});
      });
      kap.before(foto);
    }
    if(foto&&foto.hidden!==!uygun)foto.hidden=!uygun;
    action(form,'btnfileupload','Dosyayı yükle');action(form,'btnformprint','Yazdır');
    var receipt=form.querySelector('#printerGenerator');
    if(receipt){
      var toggle=form.querySelector('#tdk-preview-toggle');
      if(!toggle){
        toggle=ui('div','tdk-preview-toggle');toggle.setAttribute('role','button');toggle.tabIndex=0;
        var openPreview=function(open){
          receipt.toggleAttribute('data-tdk-preview-collapsed',!open);
          receipt.setAttribute('aria-expanded',String(open));
          receipt.setAttribute('tabindex','0');
          toggle.textContent=open?'⌃  Önizlemeyi daralt':'⌄  Fişin tamamını görmek için dokunun';
          toggle.setAttribute('aria-expanded',String(open));
          toggle.hidden=!open;
        };
        receipt.addEventListener('click',function(){if(receipt.hasAttribute('data-tdk-preview-collapsed'))openPreview(true);});
        receipt.addEventListener('keydown',function(e){if(receipt.hasAttribute('data-tdk-preview-collapsed')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPreview(true);}});
        toggle.addEventListener('click',function(){openPreview(false);});
        toggle.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openPreview(false);}});
        receipt.after(toggle);
        openPreview(false);
      }
    }
    if(!form.querySelector('#tdk-service-status')){
      var out=ui('div','tdk-service-status');out.setAttribute('role','status');head.after(out);paint();
    }
    if((!state||state===giden)&&serviceIsRemembered(number))report('Servis Formu bu iş emrine ekli.','success');
    else if(!state&&(giden=gidenOku()))report(giden);
    var prm=window.Sys&&Sys.WebForms&&Sys.WebForms.PageRequestManager&&Sys.WebForms.PageRequestManager.getInstance();
    if(prm&&!manager){
      manager=prm;
      prm.add_beginRequest((_,a)=>{if(isSend(a.get_postBackElement()))pending();});
      prm.add_endRequest((_,a)=>{if(locked){locked=false;if(a.get_error())report('Sunucu isteği başarısız.','error');else report('Sunucu yanıtı doğrulanmadı.');}sync();});
    }
    var uploader=form.querySelector('#fileUploader');bind(uploader&&window.$find?window.$find(uploader.id):null);
    notice();
  }
  var queued=false;
  new MutationObserver(()=>{if(!queued){queued=true;setTimeout(()=>{queued=false;sync();},0);}}).observe(doc.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden','open']});
  if(window.Sys&&Sys.Application&&Sys.Application.add_load)Sys.Application.add_load(sync);
  window.addEventListener('pageshow',e=>{if(e.persisted){locked=false;transferring=false;report('');sync();}});
  // Form başka sekmeden yüklendiyse ya da kayıt eşitlemeyle geldiyse açık duran sayfa da yazısını değiştirir.
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('tdk_service_form_added_559_'))sync();});
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)sync();});
  duzOku=duz;duz();
  sync();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupServiceForm, {once:true});
else setupServiceForm();
})();
